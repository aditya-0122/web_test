import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../../services/authService";

export default function Login() {
  const nav = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      await login(username.trim(), password);
      nav("/"); // masuk dashboard
    } catch (e) {
      setErr(e.message || "Login gagal.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#0b1220",
        fontFamily: "system-ui",
      }}
    >
      <form
        onSubmit={onSubmit}
        style={{
          width: 360,
          background: "#fff",
          padding: 18,
          borderRadius: 16,
          border: "1px solid rgba(15,23,42,0.12)",
          boxShadow: "0 18px 40px rgba(0,0,0,0.25)",
        }}
      >
        <h2 style={{ margin: 0 }}>Login Admin</h2>
        <p style={{ marginTop: 6, color: "#666" }}>
          Login pakai akun admin yang ada di database.
        </p>

        <label style={{ display: "block", marginTop: 12 }}>
          Username
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{
              width: "100%",
              padding: 10,
              borderRadius: 10,
              border: "1px solid #ddd",
              marginTop: 6,
              outline: "none",
            }}
            disabled={loading}
            autoFocus
          />
        </label>

        <label style={{ display: "block", marginTop: 12 }}>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: "100%",
              padding: 10,
              borderRadius: 10,
              border: "1px solid #ddd",
              marginTop: 6,
              outline: "none",
            }}
            disabled={loading}
          />
        </label>

        {err && <div style={{ marginTop: 10, color: "#b00020", fontWeight: 700 }}>{err}</div>}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            marginTop: 14,
            padding: 10,
            borderRadius: 10,
            border: "none",
            background: loading ? "#64748b" : "#111",
            color: "#fff",
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: 900,
          }}
        >
          {loading ? "Masuk..." : "Masuk"}
        </button>
      </form>
    </div>
  );
}
