import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../store.jsx";
import { DEMO } from "../data.js";
import { useTitle } from "../lib.js";
import { Avatar } from "../components/ui.jsx";

const HUES = [28, 165, 255, 330, 205, 45, 300, 140];

export default function EditProfile() {
  useTitle("Edit profile");
  const navigate = useNavigate();
  const { getUser, updateProfile, session, currentEmail, deleteAccount } = useStore();
  const current = getUser(session);
  const [password, setPassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [form, setForm] = useState({
    name: current.name,
    role: current.role,
    bio: current.bio,
    hue: current.hue,
    avatar: current.avatar || "",
  });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/"))
      return setErrors({ ...errors, avatar: "Choose an image file." });
    if (file.size > 5 * 1024 * 1024)
      return setErrors({ ...errors, avatar: "Choose an image under 5 MB." });
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 192;
        canvas
          .getContext("2d")
          .drawImage(
            img,
            (img.width - side) / 2,
            (img.height - side) / 2,
            side,
            side,
            0,
            0,
            192,
            192,
          );
        setForm((f) => ({ ...f, avatar: canvas.toDataURL("image/jpeg", 0.82) }));
        setErrors((er) => ({ ...er, avatar: "" }));
      };
      img.onerror = () => setErrors({ ...errors, avatar: "That image could not be read." });
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = "Enter your name (at least 2 characters).";
    if (form.bio.length > 200) next.bio = "Keep your bio under 200 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;
    updateProfile({
      name: form.name.trim(),
      role: form.role.trim(),
      bio: form.bio.trim(),
      hue: form.hue,
      avatar: form.avatar,
    });
    navigate("/profile");
  };

  const remove = async () => {
    if (!password) return setDeleteError("Enter your password to confirm.");
    if (!window.confirm("Permanently delete your account, questions and answers?")) return;
    const result = await deleteAccount(password);
    if (!result.ok) return setDeleteError(result.error);
    navigate("/");
  };

  return (
    <>
      <section className="pagehead dotted">
        <div className="container">
          <h1>Edit profile</h1>
          <p className="lead">
            Signed in as {currentEmail}. Changes show up on all your questions and answers.
          </p>
        </div>
      </section>
      <div className="container narrow">
        <form className="panel form" onSubmit={submit} noValidate>
          <div className="avatar-edit">
            <Avatar user={form} size={96} />
            <div>
              <label className="btn btn--ghost btn--sm" htmlFor="photo">
                Upload photo
              </label>
              <input id="photo" className="sr" type="file" accept="image/*" onChange={onFile} />
              {form.avatar && (
                <button
                  type="button"
                  className="linkbtn"
                  onClick={() => setForm({ ...form, avatar: "" })}
                >
                  Remove photo
                </button>
              )}
              {errors.avatar && (
                <p className="error" role="alert">
                  {errors.avatar}
                </p>
              )}
            </div>
          </div>
          {!form.avatar && (
            <fieldset className="topics">
              <legend>Avatar color</legend>
              <div className="swatches">
                {HUES.map((h) => (
                  <button
                    type="button"
                    key={h}
                    className={form.hue === h ? "on" : ""}
                    aria-pressed={form.hue === h}
                    aria-label={`Color ${h}`}
                    style={{ background: `hsl(${h} 70% 86%)` }}
                    onClick={() => setForm({ ...form, hue: h })}
                  />
                ))}
              </div>
            </fieldset>
          )}
          <div className="field">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              value={form.name}
              onChange={set("name")}
              maxLength={40}
              aria-invalid={!!errors.name}
              aria-describedby="name-err"
            />
            {errors.name && (
              <p id="name-err" className="error" role="alert">
                {errors.name}
              </p>
            )}
          </div>
          <div className="field">
            <label htmlFor="role">Title</label>
            <input
              id="role"
              value={form.role}
              onChange={set("role")}
              maxLength={60}
              placeholder="What do you do?"
            />
          </div>
          <div className="field">
            <label htmlFor="bio">Bio</label>
            <textarea
              id="bio"
              rows={4}
              value={form.bio}
              onChange={set("bio")}
              aria-invalid={!!errors.bio}
              aria-describedby="bio-err"
            />
            <small>{form.bio.length}/200</small>
            {errors.bio && (
              <p id="bio-err" className="error" role="alert">
                {errors.bio}
              </p>
            )}
          </div>
          <div className="row">
            <button className="btn btn--primary" type="submit">
              Save profile
            </button>
            <Link to="/profile" className="btn btn--ghost">
              Cancel
            </Link>
          </div>
        </form>

        <section className="panel danger-zone" aria-labelledby="delete-title">
          <h2 id="delete-title">Delete account</h2>
          <p>
            This permanently deletes your profile, your questions and your answers. It cannot be
            undone.
          </p>
          <div className="field">
            <label htmlFor="delete-password">Confirm your password</label>
            <input
              id="delete-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setDeleteError("");
              }}
              autoComplete="current-password"
              aria-invalid={!!deleteError}
              aria-describedby={deleteError ? "delete-err" : undefined}
            />
            {session === DEMO.handle && <small>Demo account password: {DEMO.password}</small>}
            {deleteError && (
              <p id="delete-err" className="error" role="alert">
                {deleteError}
              </p>
            )}
          </div>
          <button type="button" className="btn btn--danger" onClick={remove}>
            Delete my account
          </button>
        </section>
      </div>
    </>
  );
}
