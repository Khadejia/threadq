import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Avatar } from "./ui.jsx";
import { Grid, NavBookmark, Plus, Search, User } from "./Icons.jsx";
import { useStore } from "../store.jsx";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}

const Logo = () => (
  <span className="logo">
    Thread<span>Q</span>
  </span>
);

export default function Layout() {
  const { session, getUser, logout } = useStore();
  const navigate = useNavigate();
  const me = session ? getUser(session) : null;
  const link = ({ isActive }) => (isActive ? "on" : undefined);
  return (
    <>
      <ScrollToTop />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" aria-label="ThreadQ home">
            <Logo />
          </Link>
          <nav className="links" aria-label="Main">
            <NavLink to="/" end className={link}>
              Trending
            </NavLink>
            <NavLink to="/search" className={link}>
              Search
            </NavLink>
            {me && (
              <NavLink to="/saved" className={link}>
                Saved
              </NavLink>
            )}
          </nav>
          <div className="site-header__right">
            {me ? (
              <>
                <Link to="/ask" className="btn btn--primary hide-sm">
                  Ask a question
                </Link>
                <NavLink to="/profile" className="me" aria-label="Your profile" title={me.name}>
                  <Avatar user={me} size={40} />
                </NavLink>
                <button
                  className="linkbtn"
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn--ghost">
                  Log in
                </Link>
                <Link to="/signup" className="btn btn--primary">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container">
          <Logo />
          <p>A portfolio project. Accounts and posts stay in this browser.</p>
        </div>
      </footer>

      <nav className="bottom-nav" aria-label="Mobile">
        <NavLink to="/" end className={link}>
          <Grid />
          <span>Trending</span>
        </NavLink>
        <NavLink to="/search" className={link}>
          <Search />
          <span>Search</span>
        </NavLink>
        <NavLink to="/ask" className={link}>
          <Plus />
          <span>Ask</span>
        </NavLink>
        <NavLink to="/saved" className={link}>
          <NavBookmark />
          <span>Saved</span>
        </NavLink>
        <NavLink to={me ? "/profile" : "/login"} className={link}>
          <User />
          <span>{me ? "You" : "Log in"}</span>
        </NavLink>
      </nav>
    </>
  );
}
