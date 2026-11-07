import { useEffect } from "react";

export const formatCount = (n) =>
  n >= 1000 ? `${(n / 1000).toFixed(1).replace(".0", "")}k` : String(n);

export function timeAgo(ts) {
  const mins = Math.floor((Date.now() - ts) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export const snippet = (text, max = 150) =>
  text.length > max ? `${text.slice(0, max).trimEnd()}...` : text;

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ThreadQ` : "ThreadQ";
  }, [title]);
}

// Curated topics. Users pick from this list, so "Cooking", "cooking" and "Cooooking" can never become three topics.
export const TOPICS = [
  {
    id: "cooking",
    label: "Cooking",
    keywords: [
      "cook",
      "cooks",
      "cooked",
      "recipe",
      "recipes",
      "baking",
      "bake",
      "food",
      "kitchen",
      "meal",
    ],
  },
  {
    id: "money",
    label: "Money",
    keywords: [
      "finance",
      "finances",
      "budget",
      "loan",
      "loans",
      "savings",
      "rent",
      "tax",
      "taxes",
      "invest",
      "investing",
      "debt",
    ],
  },
  {
    id: "travel",
    label: "Travel",
    keywords: ["trip", "trips", "flight", "flights", "vacation", "holiday", "packing", "hotel"],
  },
  {
    id: "health",
    label: "Health",
    keywords: ["sleep", "doctor", "medical", "wellness", "diet", "mental"],
  },
  {
    id: "tech",
    label: "Tech",
    keywords: [
      "technology",
      "laptop",
      "laptops",
      "computer",
      "phone",
      "software",
      "wifi",
      "gadget",
    ],
  },
  {
    id: "home",
    label: "Home & DIY",
    keywords: [
      "diy",
      "house",
      "repair",
      "renovation",
      "furniture",
      "apartment",
      "housing",
      "plumbing",
    ],
  },
  {
    id: "gardening",
    label: "Gardening",
    keywords: ["garden", "plants", "plant", "tomato", "lawn", "flowers"],
  },
  { id: "pets", label: "Pets", keywords: ["pet", "cat", "cats", "dog", "dogs", "puppy", "kitten"] },
  { id: "cars", label: "Cars", keywords: ["car", "vehicle", "driving", "auto", "mechanic"] },
  { id: "fitness", label: "Fitness", keywords: ["exercise", "workout", "gym", "running", "yoga"] },
  {
    id: "careers",
    label: "Careers",
    keywords: ["career", "job", "jobs", "work", "resume", "interview", "salary"],
  },
  { id: "other", label: "Other", keywords: [] },
];

export const topicLabel = (id) => TOPICS.find((t) => t.id === id)?.label ?? id;

// lowercase, letters only, and squash runs like "cooooking" down so typos normalise
export const cleanTopic = (raw) =>
  raw
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .replace(/(.)\1{2,}/g, "$1$1")
    .replace(/(.)\1+/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);

function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

// Suggest existing topics for whatever the person typed: exact, synonym, prefix, then near-spelling.
export function matchTopics(raw) {
  const n = cleanTopic(raw);
  if (n.length < 2) return [];
  const squash = (s) => s.replace(/(.)\1+/g, "$1");
  return TOPICS.filter((t) => t.id !== "other")
    .map((t) => {
      const words = [t.id, ...t.keywords].map(squash);
      let score = Infinity;
      for (const w of words) {
        if (w === n) score = Math.min(score, 0);
        else if (w.startsWith(n) && n.length >= 3) score = Math.min(score, 1);
        else if (n.length >= 4 && distance(w, n) <= 2) score = Math.min(score, 2);
      }
      return { t, score };
    })
    .filter((x) => x.score < Infinity)
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map((x) => x.t);
}

// ---- Auth helpers (front-end demo only: accounts live in this browser) ----
export function randomSalt() {
  const bytes = new Uint8Array(8);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else
    bytes.forEach((_, i) => {
      bytes[i] = Math.floor(Math.random() * 256);
    });
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function hashPassword(password, salt) {
  const text = `${salt}:${password}`;
  if (globalThis.crypto?.subtle) {
    const buf = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  // very small fallback for non-secure contexts (plain http on a LAN address)
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = (h * 33) ^ text.charCodeAt(i);
  return `f${(h >>> 0).toString(16)}`;
}

export function makeHandle(name, taken) {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .join(".") || "user";
  let handle = base;
  for (let n = 2; taken.includes(handle); n++) handle = `${base}${n}`;
  return handle;
}
