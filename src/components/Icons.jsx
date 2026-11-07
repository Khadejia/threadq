const base = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export const Grid = () => (
  <svg {...base} fill="currentColor" stroke="none">
    <rect x="3" y="3" width="7" height="7" rx="2" />
    <rect x="14" y="3" width="7" height="7" rx="2" />
    <rect x="3" y="14" width="7" height="7" rx="2" />
    <rect x="14" y="14" width="7" height="7" rx="2" />
  </svg>
);
export const Search = () => (
  <svg {...base}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);
export const Plus = () => (
  <svg {...base} strokeWidth={2.5}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const Heart = ({ filled }) => (
  <svg {...base} width={18} height={18} fill={filled ? "currentColor" : "none"}>
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
  </svg>
);
export const User = () => (
  <svg {...base} fill="currentColor" stroke="none">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6z" />
  </svg>
);
export const Back = () => (
  <svg {...base} strokeWidth={2.5}>
    <path d="M19 12H5m6-6-6 6 6 6" />
  </svg>
);
export const Bookmark = ({ filled }) => (
  <svg {...base} width={18} height={18} fill={filled ? "currentColor" : "none"}>
    <path d="M6 3h12v18l-6-4-6 4z" />
  </svg>
);
export const NavBookmark = () => (
  <svg {...base}>
    <path d="M6 3h12v18l-6-4-6 4z" />
  </svg>
);
