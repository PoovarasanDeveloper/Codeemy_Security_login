// src/App.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

/* ---------- LOGIN FORM ---------- */

function LoginForm({ onLoginSuccess, switchToRegister }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { username, password });
      onLoginSuccess(res.data);
    } catch (err) {
      setError(
        err.response?.data?.error || "Login failed. Please check credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Welcome back</h2>
        <p className="card-subtitle">
          Sign in with your username and password.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="form">
        <div className="field">
          <label className="field-label">Username</label>
          <input
            className="input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="admin or user"
          />
        </div>
        <div className="field">
          <label className="field-label">Password</label>
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <button type="submit" className="button-primary" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p className="badge-line">
        Demo users: <code>admin / admin123</code> (admin) &nbsp;{" "}
        <code>user / user123</code> (user)
      </p>

      <p className="badge-line" style={{ marginTop: 10 }}>
        Don&apos;t have an account?{" "}
        <button
          type="button"
          className="button-link"
          onClick={switchToRegister}
        >
          Register
        </button>
      </p>
    </div>
  );
}

/* ---------- REGISTER FORM ---------- */

function RegisterForm({ switchToLogin }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("user");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const res = await api.post("/auth/register", {
        username,
        email,
        password,
        role,
      });
      setMessage(res.data.message || "Registered successfully!");
    } catch (err) {
      setError(
        err.response?.data?.error || "Registration failed. Try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Create account</h2>
        <p className="card-subtitle">Register a new user (role optional).</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <form onSubmit={handleSubmit} className="form">
        <div className="field">
          <label className="field-label">Username</label>
          <input
            className="input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="jane_doe"
          />
        </div>
        <div className="field">
          <label className="field-label">Email</label>
          <input
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>
        <div className="field">
          <label className="field-label">Password</label>
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="min 6 characters"
          />
        </div>
        <div className="field">
          <label className="field-label">Role</label>
          <select
            className="select"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <button type="submit" className="button-primary" disabled={loading}>
          {loading ? "Creating account..." : "Register"}
        </button>
      </form>

      <p className="badge-line" style={{ marginTop: 10 }}>
        Already have an account?{" "}
        <button type="button" className="button-link" onClick={switchToLogin}>
          Login
        </button>
      </p>
    </div>
  );
}

/* ---------- DASHBOARD ---------- */

function Dashboard({ auth, onLogout }) {
  const [me, setMe] = useState(null);
  const [users, setUsers] = useState([]);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [error, setError] = useState("");

  const isAdmin = auth?.user?.role === "admin";

  const fetchProfile = async () => {
    setError("");
    setLoadingProfile(true);
    try {
      const res = await api.get("/auth/me", {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      setMe(res.data.user);
    } catch (err) {
      setError(
        err.response?.data?.error || "Failed to load profile. Try again."
      );
    } finally {
      setLoadingProfile(false);
    }
  };

  const fetchUsers = async () => {
    setError("");
    setLoadingUsers(true);
    try {
      const res = await api.get("/users", {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      setUsers(res.data.users || []);
    } catch (err) {
      setError(
        err.response?.data?.error || "Failed to load users (admin only)."
      );
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="card card-wide">
      <div className="dashboard-header">
        <div>
          <h2 className="card-title">Hello, {auth.user.username}</h2>
          <div className="role-pill">
            <span>ROLE</span>
            <strong>{auth.user.role}</strong>
          </div>
        </div>

        <button className="button-ghost" onClick={onLogout}>
          Logout
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="dashboard-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="panel-title">Profile</div>
              <div className="panel-subtitle">
                Basic details of your account.
              </div>
            </div>
            <button
              className="button-mini"
              onClick={fetchProfile}
              disabled={loadingProfile}
            >
              {loadingProfile ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {me ? (
            <ul style={{ fontSize: 12, color: "#e5e7eb", marginTop: 4 }}>
              <li>
                <strong>Username:</strong> {me.username}
              </li>
              <li>
                <strong>Email:</strong> {me.email}
              </li>
              <li>
                <strong>Role:</strong> {me.role}
              </li>
              <li>
                <strong>Created:</strong>{" "}
                {new Date(me.createdAt).toLocaleString()}
              </li>
              {me.lastLogin && (
                <li>
                  <strong>Last login:</strong>{" "}
                  {new Date(me.lastLogin).toLocaleString()}
                </li>
              )}
            </ul>
          ) : (
            <p className="panel-subtitle">No profile loaded yet.</p>
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="panel-title">Users</div>
              <div className="panel-subtitle">
                {isAdmin
                  ? "Admin can view all registered users."
                  : "Only admins can view users list."}
              </div>
            </div>
            {isAdmin && (
              <button
                className="button-mini"
                onClick={fetchUsers}
                disabled={loadingUsers}
              >
                {loadingUsers ? "Loading..." : "Load users"}
              </button>
            )}
          </div>

          {!isAdmin && (
            <p className="panel-subtitle">
              Login as <code>admin / admin123</code> to see this section.
            </p>
          )}

          {isAdmin && users.length > 0 && (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>{u.username}</td>
                      <td>{u.email}</td>
                      <td>{u.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {isAdmin && !loadingUsers && users.length === 0 && (
            <p className="panel-subtitle" style={{ marginTop: 6 }}>
              Click &quot;Load users&quot; to fetch all users.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- ROOT APP ---------- */

export default function SecureLoginApp() {
  const [auth, setAuth] = useState(null);
  const [view, setView] = useState("login"); // login | register | dashboard

  useEffect(() => {
    const stored = sessionStorage.getItem("authData");
    if (stored) {
      const parsed = JSON.parse(stored);
      setAuth(parsed);
      setView("dashboard");
    }
  }, []);

  const handleLoginSuccess = (data) => {
    const authData = { token: data.token, user: data.user };
    setAuth(authData);
    sessionStorage.setItem("authData", JSON.stringify(authData));
    setView("dashboard");
  };

  const handleLogout = async () => {
    try {
      if (auth?.token) {
        await api.post(
          "/auth/logout",
          {},
          { headers: { Authorization: `Bearer ${auth.token}` } }
        );
      }
    } catch {
      // ignore logout errors
    }
    setAuth(null);
    sessionStorage.removeItem("authData");
    setView("login");
  };

  return (
    <div className="app-root">
      <div className="app-shell">
        <header className="app-header">
          <h1 className="app-title">Secure Login</h1>
        </header>

        <div style={{ display: "flex", justifyContent: "center" }}>
          {!auth && view === "login" && (
            <LoginForm
              onLoginSuccess={handleLoginSuccess}
              switchToRegister={() => setView("register")}
            />
          )}

          {!auth && view === "register" && (
            <RegisterForm switchToLogin={() => setView("login")} />
          )}

          {auth && view === "dashboard" && (
            <Dashboard auth={auth} onLogout={handleLogout} />
          )}
        </div>
      </div>
    </div>
  );
}
