<div align="center">

# ThreadQ

**A community Q&A platform for everyday topics—from sourdough baking to auto financing—where discussions flow naturally and clear answers rank to the top.**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)

[**Live demo**](#) · [Report a bug](../../issues)

![ThreadQ Overview](docs/screenshot-homepage.png)

</div>

## Table of Contents

* [Why I Built This](#why-i-built-this)
* [Features](#features)
* [Screenshots](#screenshots)
* [Tech Stack](#tech-stack)
* [Getting Started](#getting-started)
* [Repository Structure](#repository-structure)
* [How It Works](#how-it-works)
* [Accessibility Decisions](#accessibility-decisions)
* [Future Improvements](#future-improvements)
* [Limitations](#limitations)
* [Author](#author)

## Why I Built This

Many online forums suffer from cluttered topic categorization and unhelpful answer hierarchy. Unmoderated tagging creates fragmented lists (e.g., *Cooking*, *cooking*, and *Cooooking* treated as separate tags), while key solutions often get buried beneath sub-threads.

**ThreadQ** addresses these problems by providing:

1. **Conversational Interface:** Presenting questions and answers through tailored visual chat threads.
2. **Clear Ranking Signals:** Combining community likes with an author-selected **Best Answer** pin to surface quality content.
3. **Curated Tagging:** Utilizing a client-side fuzzy matching system that guides user tag inputs into normalized categories.

## Features

* **Interactive Question Feeds:** Filter discussions by category, search queries, or community popularity.
* **Answer Ranking:** Questions surface the author-verified **Best Answer** first, followed by answer vote counts and post timestamps.
* **Controlled Category System:** Pre-defined taxonomy with integrated fuzzy string matching suggesting canonical tags during submission.
* **Local User Accounts:** Simulates authentication, profile updates, custom avatar selections, and activity management using client storage.
* **Thread Saved Lists:** Bookmark key questions and view saved threads inside a unified user dashboard.
* **Responsive Layout:** Tailored design system with desktop layouts and mobile bottom navigation options.

## Screenshots

### Discussion Thread
![Discussion Preview](docs/screenshot-discussion.png)

### Question Thread
![Question Preview](docs/screenshot-question.png)

### Search & Filters
![Search Preview](docs/screenshot-search.png)

### Profile
![Profile Preview](docs/screenshot-profile.png)

## Tech Stack

| Layer | Technology | Usage |
| --- | --- | --- |
| **UI Library** | React 18 | Component structure, context state management, forms |
| **Language** | TypeScript | Typed data contracts for users, questions, and responses |
| **Router** | React Router 6 | Dynamic parameter routing, URL query synchronization |
| **Build Tool** | Vite 5 | Fast development compilation and output optimization |
| **Styling** | Vanilla CSS3 | Custom property design system, chat bubble components |

## Getting Started

### Prerequisites

* Node.js version 18 or newer.

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/khadejia/threadq.git
cd threadq

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev
```

Open your browser to `http://localhost:5173`.

### Demo User Access

* **Preset Account:** `elena@example.com` / `demo1234`
* Alternatively, select **Use the demo account** on the login screen.

## Repository Structure

```text
threadq/
├── index.html              # HTML entry point and font configurations
├── package.json            # Module declarations and project scripts
├── vite.config.ts          # Vite build settings
├── README.md
├── docs/                   # Application screenshots and media assets
│   ├── screenshot-thread.png
│   ├── screenshot-search.png
│   └── screenshot-profile.png
└── src/
    ├── main.tsx            # React application entry
    ├── App.tsx             # Route structure configuration
    ├── store.tsx           # Global state provider & user session store
    ├── data.ts             # Initial fallback dataset (questions, answers)
    ├── lib.ts              # Utility library (fuzzy matching algorithms, dates)
    ├── styles.css          # Design system variables, global CSS layout
    ├── components/
    │   ├── Layout.tsx      # Main wrapper with navigation header & mobile bar
    │   ├── QuestionCard.tsx# Summary card with top answer previews
    │   └── ui.tsx          # Reusable interface primitives (Avatar, Tags, Badges)
    └── pages/
        ├── Home.tsx        # Trending feeds and tag filters
        ├── Question.tsx    # Complete question thread & reply interface
        ├── Ask.tsx         # New question submission form
        ├── Search.tsx      # Query results view
        ├── Saved.tsx       # User bookmarked threads
        └── Profile.tsx     # User profile management & submission history
```

## How It Works

### Pure Client State Store

Application state manages accounts, session keys, questions, and replies using React Context paired with `useReducer`. Changes write to browser `localStorage` to preserve state edits, user profiles, and upvotes across sessions.

### Fuzzy Topic Resolver

When users input tags, the string matcher in `src/lib.ts` normalizes inputs by removing special characters, evaluating letter distances, and matching against established category sets:

$$
\text{Input: "cookking"} \longrightarrow \text{Suggested Match: "Cooking"}
$$

If no match exists, requests file under *Other*, preserving clean category structures.

## Accessibility Decisions

* **Focus Management:** Visible focus rings built explicitly for input controls, tags, and action buttons.
* **Form Design:** Explicit form label associations paired with `role="alert"` regions for input errors.
* **State Indicators:** Dynamic buttons pass clear `aria-pressed` and `aria-expanded` attributes.
* **Motion Controls:** Hero elements respect OS level `prefers-reduced-motion` rules by disabling animations.

## Future Improvements

* [ ] Migrate local storage architecture to a backend service (e.g., Supabase / PostgreSQL).
* [ ] Add rich text formatting support for detailed question descriptions.
* [ ] Build administrative review panels to approve requested tag suggestions.
* [ ] Add unit test coverage (Vitest) for answer ordering algorithms.

## Limitations

* Authentication runs in the client browser using `localStorage`; it serves UI flow demonstration purposes and does not replace server security.
* Data edits remain local to the individual browser instance.

## Author

**Khadejia Viveros** · [Portfolio](#) · [LinkedIn](https://www.linkedin.com/in/khadejiaviveros/)