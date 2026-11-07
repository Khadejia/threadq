import { useEffect, useState } from "react";
import { users } from "../data.js";
import { Avatar } from "./ui.jsx";

const convos = [
  {
    asker: "lena.fischer",
    replier: "ravi.nair",
    q: "Why is my basil wilting even though I water it daily?",
    a: "Check drainage first. Soggy roots wilt just like dry ones.",
  },
  {
    asker: "tomas.reyes",
    replier: "carlos.mendez",
    q: "How long can cooked rice sit out on the counter?",
    a: "Cool it fast and get it into the fridge within an hour.",
  },
  {
    asker: "jonah.pike",
    replier: "aisha.karim",
    q: "Do I really need a VPN on hotel Wi-Fi?",
    a: "It helps on open networks. Skip it if the Wi-Fi needs a room password.",
  },
];

// Plays once, slowly, then stays still. Nothing loops by itself.
export default function HeroChat() {
  const reduce =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [i, setI] = useState(0);
  const [stage, setStage] = useState(reduce ? 2 : 0);

  useEffect(() => {
    if (reduce) {
      setStage(2);
      return undefined;
    }
    setStage(0);
    const t = [setTimeout(() => setStage(1), 1800), setTimeout(() => setStage(2), 4600)];
    return () => t.forEach(clearTimeout);
  }, [i, reduce]);

  const c = convos[i];
  const asker = users[c.asker];
  const replier = users[c.replier];
  return (
    <div className="chatwrap">
      <div className="chat" aria-hidden="true" key={i}>
        <div className="msg">
          <Avatar user={asker} />
          <div className="bubble bubble--q">{c.q}</div>
        </div>
        {stage === 1 && (
          <div className="msg msg--a">
            <Avatar user={replier} size={32} />
            <div className="bubble bubble--a typing">
              <i />
              <i />
              <i />
            </div>
          </div>
        )}
        {stage >= 2 && (
          <div className="msg msg--a fade">
            <Avatar user={replier} size={32} />
            <div className="bubble bubble--solid">{c.a}</div>
          </div>
        )}
      </div>
      <p className="chat__note">
        <span>Example only. Real answers come from people, so they take a while.</span>
        <button className="linkbtn" onClick={() => setI((n) => (n + 1) % convos.length)}>
          See another example
        </button>
      </p>
    </div>
  );
}
