import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Question from "./pages/Question.jsx";
import Ask from "./pages/Ask.jsx";
import Search from "./pages/Search.jsx";
import Saved from "./pages/Saved.jsx";
import Profile from "./pages/Profile.jsx";
import EditProfile from "./pages/EditProfile.jsx";
import Auth from "./pages/Auth.jsx";
import NotFound from "./pages/NotFound.jsx";
import { useStore } from "./store.jsx";

// Pages that need an account send visitors to /login and bring them back afterwards.
function RequireAuth({ children }) {
  const { session } = useStore();
  const loc = useLocation();
  return session ? (
    children
  ) : (
    <Navigate to="/login" state={{ from: loc.pathname + loc.search }} replace />
  );
}

function MyProfile() {
  const { session } = useStore();
  return <Navigate to={session ? `/u/${session}` : "/login"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="question/:id" element={<Question />} />
        <Route
          path="question/:id/edit"
          element={
            <RequireAuth>
              <Ask />
            </RequireAuth>
          }
        />
        <Route
          path="ask"
          element={
            <RequireAuth>
              <Ask />
            </RequireAuth>
          }
        />
        <Route path="search" element={<Search />} />
        <Route
          path="saved"
          element={
            <RequireAuth>
              <Saved />
            </RequireAuth>
          }
        />
        <Route path="u/:handle" element={<Profile />} />
        <Route path="profile" element={<MyProfile />} />
        <Route
          path="profile/edit"
          element={
            <RequireAuth>
              <EditProfile />
            </RequireAuth>
          }
        />
        <Route path="login" element={<Auth mode="login" />} />
        <Route path="signup" element={<Auth mode="signup" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
