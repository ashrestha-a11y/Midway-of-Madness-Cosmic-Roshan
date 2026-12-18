import React, { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import { heroes, data } from "./catalog.json";
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
let db;
try {
  if (url && key) db = createClient(url, key);
} catch {}
const authStyles = `
.gate{min-height:100dvh;display:grid;place-items:center;padding:24px 14px;background:radial-gradient(ellipse at top,#20464a,transparent 65%)}
.gate article{width:min(100%,430px);padding:clamp(20px,5vw,36px);box-shadow:0 20px 70px #0006;border-top:2px solid #e2bf80}
.gate h1{margin:6px 0 22px}
.gate h2{margin-top:16px}
.gate label{display:block;margin:16px 0 0;color:#cce0df}
.gate input{cursor:text;margin:6px 0 0}
.gate .add{margin-top:20px}
.gate button:disabled{opacity:.6}
.gate .link{color:#97dfcf;margin:8px auto 0;justify-content:center}
.gate [role=status]{color:#ffda9b;overflow-wrap:anywhere}
.gate .tabs{background:#0b151a;padding:4px;border-radius:11px}
.gate .tabs button{font-size:14px}
`;
export function Account({ children }) {
  const [user, set] = useState(db ? undefined : null);
  const [mode, page] = useState(db ? "login" : "guest");
  const [msg, say] = useState("");
  const [busy, wait] = useState(false);
  const [email, address] = useState("");
  const [visible, reveal] = useState(false);
  function move(to, message = "") {
    page(to);
    say(message);
    reveal(false);
  }
  useEffect(() => {
    if (!db) return;
    const { data } = db.auth.onAuthStateChange((event, session) => {
      set(session?.user || null);
      if (event === "PASSWORD_RECOVERY") move("set");
      if (event === "SIGNED_OUT") {
        address("");
        move("login");
      }
      if (event === "SIGNED_IN" && session)
        page((old) => (old === "set" ? "set" : "login"));
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function submit(e) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const password = fields.get("password");
    if (fields.has("repeat") && password !== fields.get("repeat"))
      return say("Passwords do not match.");
    const credentials = { email: email.trim(), password };
    wait(true);
    say("");
    try {
      const redirectTo = location.origin + "/";
      if (mode === "reset") {
        const { error } = await db.auth.resetPasswordForEmail(email.trim(), {
          redirectTo,
        });
        if (error) throw error;
        say(
          "If this account exists, check your email for a link to set your password.",
        );
      } else if (mode === "set") {
        const { error } = await db.auth.updateUser({ password });
        if (error) throw error;
        move("login", "Password saved. Use it next time you sign in.");
      } else if (mode === "signup") {
        const { data, error } = await db.auth.signUp({
          ...credentials,
          options: { emailRedirectTo: redirectTo },
        });
        if (error) throw error;
        if (!data.session)
          move(
            "login",
            "No session was created. If you already have an account, sign in. Otherwise check the Supabase Confirm email setting.",
          );
      } else {
        const { error } = await db.auth.signInWithPassword(credentials);
        if (error) throw error;
      }
    } catch (err) {
      say(err.code === "over_email_send_rate_limit" ? "Email limit reached. For password-only signup, turn off Confirm email in Supabase. Existing users can sign in." : err.message);
    } finally {
      wait(false);
    }
  }
  async function logout() {
    wait(true);
    try {
      const { error } = await db.auth.signOut({ scope: "local" });
      if (error) throw error;
    } catch (err) {
      say(err.code === "over_email_send_rate_limit" ? "Email limit reached. For password-only signup, turn off Confirm email in Supabase. Existing users can sign in." : err.message);
    } finally {
      wait(false);
    }
  }
  if (user === undefined) return <p>Checking sign-in…</p>;
  const setting = user && mode === "set";
  if (setting || (!user && mode !== "guest")) {
    const reset = mode === "reset",
      signup = mode === "signup",
      login = mode === "login";
    return (
      <div className="gate">
        <style>{authStyles}</style>
        <article>
          <small>✧　DOTA 2　 /　 BUILD PLANNER</small>
          <h1>Midway of Madness</h1>
          {setting ? (
            <h2>Set your password</h2>
          ) : reset ? (
            <h2>Get a password link</h2>
          ) : (
            <div className="tabs">
              <button
                disabled={busy}
                aria-pressed={login}
                onClick={() => move("login")}
              >
                Sign in
              </button>
              <button
                disabled={busy}
                aria-pressed={signup}
                onClick={() => move("signup")}
              >
                Sign up
              </button>
            </div>
          )}
          <p>
            {setting
              ? user.email
              : reset
                ? "First time using a password? Enter your existing account email to keep your builds and clears."
                : signup
                  ? "Use your email as your username and choose a password."
                  : "Enter your email and password to sync your progress."}
          </p>
          <form key={mode} onSubmit={submit}>
            {!setting && (
              <label>
                Email
                <input
                  required
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => address(e.target.value)}
                  name="email"
                  placeholder="you@example.com"
                />
              </label>
            )}
            {!reset && (
              <>
                <label>
                  {setting ? "New password" : "Password"}
                  <input
                    type={visible ? "text" : "password"}
                    name="password"
                    required
                    minLength={login ? 1 : 8}
                    placeholder={
                      login ? "Enter your password" : "At least 8 characters"
                    }
                    autoComplete={login ? "current-password" : "new-password"}
                  />
                </label>
                {!login && (
                  <label>
                    Confirm password
                    <input
                      type={visible ? "text" : "password"}
                      required
                      name="repeat"
                      autoComplete="new-password"
                    />
                  </label>
                )}
                <button type="button" onClick={() => reveal(!visible)}>
                  {visible ? "Hide password" : "Show password"}
                </button>
              </>
            )}
            {msg && <p role="status">{msg}</p>}
            <button className="add" type="submit" disabled={busy}>
              {busy
                ? "Please wait…"
                : setting
                  ? "Save password"
                  : reset
                    ? "Send password link"
                    : signup
                      ? "Create account"
                      : "Sign in"}
            </button>
          </form>
          {login && (
            <button
              className="link"
              disabled={busy}
              onClick={() => move("reset")}
            >
              Forgot password?
            </button>
          )}
          <button
            disabled={busy}
            className="link"
            onClick={() => move(setting || reset ? "login" : "guest")}
          >
            {setting
              ? "Back to planner"
              : reset
                ? "Back to sign in"
                : "Continue as guest"}
          </button>
        </article>
      </div>
    );
  }
  return (
    <>
      <div className="account">
        {!db ? (
          "Local mode · Configure Supabase to enable sync"
        ) : user ? (
          <>
            <span>{user.email}</span>
            <button disabled={busy} onClick={() => move("set")}>
              Set password
            </button>
            <button disabled={busy} onClick={logout}>
              Sign out
            </button>
          </>
        ) : (
          <>
            <span>Local mode</span>
            <button onClick={() => move("login")}>Sign in</button>
          </>
        )}
        {msg && <span role="status">{msg}</span>}
      </div>
      <React.Fragment key={user?.id || "guest"}>
        {children(user)}
      </React.Fragment>
    </>
  );
}
const known = new Set(data.map((x) => x.name));
function clean(list) {
  return Array.isArray(list)
    ? list.filter((n) => known.has(n)).slice(0, 6)
    : [];
}
export function useProgress(user) {
  const [wins, setWins] = useState([]);
  const [plans, save] = useState({});
  const [ready, loaded] = useState(!user);
  const [status, say] = useState("Loading cloud data…");
  const [busy, wait] = useState(false);
  const [warning, warn] = useState(false);
  const version = useRef(0),
    writing = useRef(false);
  function local() {
    const list = JSON.parse(localStorage.roshan31 || "[]"),
      builds = JSON.parse(localStorage.midway742 || "{}");
    return [
      heroes.filter((a) => list.includes(a)),
      Object.fromEntries(heroes.map((h) => [h, clean(builds[h])])),
    ];
  }
  async function refresh() {
    if (writing.current) return;
    const id = ++version.current;
    try {
      const { data, error } = await db
        .from("midway_progress")
        .select("hero,kind,value")
        .eq("user_id", user.id);
      if (id !== version.current) return;
      if (error) throw error;
      const list = [],
        builds = {};
      for (const row of data) {
        if (!heroes.includes(row.hero)) continue;
        if (row.kind === "clear" && row.value === true) list.push(row.hero);
        if (row.kind === "build") builds[row.hero] = clean(row.value);
      }
      setWins(list);
      save(builds);
      loaded(true);
      say("Cloud synced");
    } catch {
      if (id === version.current) {
        loaded(false);
        say("Sync unavailable. Check your connection and database setup.");
      }
    }
  }
  useEffect(() => {
    if (!user) {
      try {
        const [list, builds] = local();
        setWins(list);
        save(builds);
      } catch {
        warn(true);
      }
      return;
    }
    refresh();
    const focus = () => {
      if (!document.hidden) refresh();
    };
    const timer = setInterval(focus, 15000);
    window.addEventListener("focus", focus);
    return () => {
      version.current++;
      clearInterval(timer);
      window.removeEventListener("focus", focus);
    };
  }, []);
  async function change(list, builds) {
    if (!user) {
      setWins(list);
      save(builds);
      try {
        localStorage.roshan31 = JSON.stringify(list);
        localStorage.midway742 = JSON.stringify(builds);
        warn(false);
      } catch {
        warn(true);
      }
      return;
    }
    if (!ready || writing.current) return;
    const rows = [];
    for (const hero of heroes) {
      if (list.includes(hero) !== wins.includes(hero))
        rows.push({
          user_id: user.id,
          hero,
          kind: "clear",
          value: list.includes(hero),
        });
      if (
        JSON.stringify(builds[hero] || []) !== JSON.stringify(plans[hero] || [])
      )
        rows.push({
          user_id: user.id,
          hero,
          kind: "build",
          value: builds[hero] || [],
        });
    }
    if (!rows.length) return;
    version.current++;
    writing.current = true;
    wait(true);
    say("Saving…");
    try {
      const { error } = await db.from("midway_progress").upsert(rows);
      if (error) throw error;
      setWins(list);
      save(builds);
      say("Cloud synced");
    } catch {
      alert(
        "Cloud save could not be confirmed. Check your connection and refresh before retrying.",
      );
      say("Save unconfirmed");
    } finally {
      writing.current = false;
      wait(false);
    }
  }
  function importGuest() {
    if (
      !confirm(
        "Add this browser’s local clears and fill empty cloud builds? Existing cloud builds will be kept.",
      )
    )
      return;
    try {
      const [list, builds] = local();
      change([...new Set([...wins, ...list])], {
        ...builds,
        ...Object.fromEntries(
          Object.entries(plans).filter(([, v]) => v.length),
        ),
      });
    } catch {
      alert("Could not read browser saves.");
    }
  }
  const bar = user && (
    <div className="account">
      <span role="status">{status}</span>
      <button disabled={busy} onClick={refresh}>
        Refresh
      </button>
      <button disabled={!ready || busy} onClick={importGuest}>
        Import local progress
      </button>
    </div>
  );
  return { wins, plans, warning, bar, ready, busy, change };
}
