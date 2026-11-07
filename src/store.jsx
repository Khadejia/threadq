import { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { DEMO, seedAnswers, seedQuestions, users as seedUsers } from "./data.js";
import { hashPassword, makeHandle, randomSalt } from "./lib.js";

const KEY = "threadq:v1";
const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

const HUES = [28, 165, 255, 330, 205, 45, 300, 140];
const blank = { liked: [], saved: [], likedAnswers: [] };

const fresh = () => ({
  questions: seedQuestions,
  answers: seedAnswers,
  users: seedUsers,
  accounts: [{ handle: DEMO.handle, email: DEMO.email, demo: true }],
  session: null,
  activity: {},
  topicRequests: [],
});

function init() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...fresh(), ...JSON.parse(raw) };
  } catch {
    /* ignore corrupt storage */
  }
  return fresh();
}

const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
const omit = (obj, key) => Object.fromEntries(Object.entries(obj).filter(([k]) => k !== key));
const act = (s, h) => s.activity[h] ?? blank;
const flip = (s, h, key, id) => ({
  ...s,
  activity: { ...s.activity, [h]: { ...act(s, h), [key]: toggle(act(s, h)[key], id) } },
});

export function reducer(s, a) {
  switch (a.type) {
    case "like":
      return flip(s, a.handle, "liked", a.id);
    case "save":
      return flip(s, a.handle, "saved", a.id);
    case "likeAnswer":
      return flip(s, a.handle, "likedAnswers", a.id);
    case "signup":
      return {
        ...s,
        users: { ...s.users, [a.user.handle]: a.user },
        accounts: [...s.accounts, a.account],
        session: a.user.handle,
      };
    case "login":
      return { ...s, session: a.handle };
    case "logout":
      return { ...s, session: null };
    case "deleteAccount": {
      const h = a.handle;
      const goneQ = new Set(s.questions.filter((q) => q.author === h).map((q) => q.id));
      const goneA = new Set(
        s.answers.filter((x) => x.author === h || goneQ.has(x.questionId)).map((x) => x.id),
      );
      const users = omit(s.users, h);
      const activity = omit(s.activity, h);
      return {
        ...s,
        users,
        activity,
        session: null,
        accounts: s.accounts.filter((c) => c.handle !== h),
        questions: s.questions
          .filter((q) => !goneQ.has(q.id))
          .map((q) => (goneA.has(q.acceptedAnswerId) ? { ...q, acceptedAnswerId: undefined } : q)),
        answers: s.answers.filter((x) => !goneA.has(x.id)),
      };
    }
    case "ask":
      return { ...s, questions: [a.question, ...s.questions] };
    case "updateQuestion":
      return {
        ...s,
        questions: s.questions.map((q) => (q.id === a.id ? { ...q, ...a.patch } : q)),
      };
    case "deleteQuestion": {
      return {
        ...s,
        questions: s.questions.filter((q) => q.id !== a.id),
        answers: s.answers.filter((x) => x.questionId !== a.id),
        activity: Object.fromEntries(
          Object.entries(s.activity).map(([h, v]) => [
            h,
            {
              ...v,
              liked: v.liked.filter((x) => x !== a.id),
              saved: v.saved.filter((x) => x !== a.id),
            },
          ]),
        ),
      };
    }
    case "answer":
      return { ...s, answers: [...s.answers, a.answer] };
    case "updateAnswer":
      return {
        ...s,
        answers: s.answers.map((x) =>
          x.id === a.id ? { ...x, body: a.body, editedAt: Date.now() } : x,
        ),
      };
    case "deleteAnswer":
      return {
        ...s,
        answers: s.answers.filter((x) => x.id !== a.id),
        questions: s.questions.map((q) =>
          q.acceptedAnswerId === a.id ? { ...q, acceptedAnswerId: undefined } : q,
        ),
      };
    case "accept":
      return {
        ...s,
        questions: s.questions.map((q) =>
          q.id === a.questionId
            ? { ...q, acceptedAnswerId: q.acceptedAnswerId === a.answerId ? undefined : a.answerId }
            : q,
        ),
      };
    case "request":
      return s.topicRequests.includes(a.topic)
        ? s
        : { ...s, topicRequests: [...s.topicRequests, a.topic] };
    case "profile":
      return { ...s, users: { ...s.users, [a.handle]: { ...s.users[a.handle], ...a.patch } } };
    case "reset":
      return fresh();
    default:
      return s;
  }
}

async function verify(account, password) {
  if (account.demo) return password === DEMO.password;
  return (await hashPassword(password, account.salt)) === account.hash;
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, init);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage blocked or full */
    }
  }, [state]);

  const api = useMemo(() => {
    const me = state.session;
    const mine = act(state, me);
    const countAll = (key, id) =>
      Object.values(state.activity).filter((v) => v[key].includes(id)).length;
    const answerLikes = (a) => a.likes + countAll("likedAnswers", a.id);
    return {
      ...state,
      session: me,
      currentEmail: state.accounts.find((c) => c.handle === me)?.email ?? "",
      getUser: (handle) => state.users[handle],
      liked: mine.liked,
      saved: mine.saved,
      likedAnswers: mine.likedAnswers,
      answerLikes,
      likeCount: (q) => q.likes + countAll("liked", q.id),
      // best answer (chosen by the asker) first, then most liked, then oldest
      rankedAnswers: (q) =>
        state.answers
          .filter((a) => a.questionId === q.id)
          .sort(
            (a, b) =>
              (b.id === q.acceptedAnswerId) - (a.id === q.acceptedAnswerId) ||
              answerLikes(b) - answerLikes(a) ||
              a.createdAt - b.createdAt,
          ),

      signup: async ({ name, email, password }) => {
        const e = email.trim().toLowerCase();
        if (state.accounts.some((c) => c.email === e))
          return { ok: false, error: "An account with that email already exists. Try logging in." };
        const handle = makeHandle(name, Object.keys(state.users));
        const salt = randomSalt();
        const hash = await hashPassword(password, salt);
        const user = {
          handle,
          name: name.trim(),
          role: "",
          bio: "",
          hue: HUES[Math.floor(Math.random() * HUES.length)],
          avatar: "",
        };
        dispatch({ type: "signup", user, account: { handle, email: e, salt, hash } });
        return { ok: true };
      },
      login: async ({ email, password }) => {
        const account = state.accounts.find((c) => c.email === email.trim().toLowerCase());
        if (!account || !(await verify(account, password)))
          return { ok: false, error: "That email and password do not match an account." };
        dispatch({ type: "login", handle: account.handle });
        return { ok: true };
      },
      loginDemo: () => dispatch({ type: "login", handle: DEMO.handle }),
      logout: () => dispatch({ type: "logout" }),
      deleteAccount: async (password) => {
        const account = state.accounts.find((c) => c.handle === me);
        if (!account || !(await verify(account, password)))
          return { ok: false, error: "That password is not correct." };
        dispatch({ type: "deleteAccount", handle: me });
        return { ok: true };
      },

      toggleLike: (id) => dispatch({ type: "like", id, handle: me }),
      toggleSave: (id) => dispatch({ type: "save", id, handle: me }),
      toggleAnswerLike: (id) => dispatch({ type: "likeAnswer", id, handle: me }),
      acceptAnswer: (questionId, answerId) => dispatch({ type: "accept", questionId, answerId }),
      requestTopic: (topic) => dispatch({ type: "request", topic }),
      updateProfile: (patch) => dispatch({ type: "profile", handle: me, patch }),
      resetDemo: () => dispatch({ type: "reset" }),
      addQuestion: (data) => {
        const id = Date.now();
        dispatch({
          type: "ask",
          question: { id, ...data, author: me, views: 1, likes: 0, createdAt: Date.now() },
        });
        return id;
      },
      updateQuestion: (id, patch) =>
        dispatch({ type: "updateQuestion", id, patch: { ...patch, editedAt: Date.now() } }),
      deleteQuestion: (id) => dispatch({ type: "deleteQuestion", id }),
      addAnswer: (questionId, body) =>
        dispatch({
          type: "answer",
          answer: { id: Date.now(), questionId, author: me, likes: 0, body, createdAt: Date.now() },
        }),
      updateAnswer: (id, body) => dispatch({ type: "updateAnswer", id, body }),
      deleteAnswer: (id) => dispatch({ type: "deleteAnswer", id }),
    };
  }, [state]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

// Wrap an action so logged-out visitors are sent to the login page and brought back afterwards.
export function useGuard() {
  const { session } = useStore();
  const navigate = useNavigate();
  const loc = useLocation();
  return (fn) =>
    (...args) =>
      session ? fn(...args) : navigate("/login", { state: { from: loc.pathname + loc.search } });
}
