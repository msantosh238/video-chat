import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../lib/auth";

const LoginPage = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login"); // 'login' | 'register'
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Username and password required");
      return;
    }
    setLoading(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      auth.setToken(data.token);
      auth.setUser(data.user);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen overflow-hidden">
      <div className="relative z-10 w-full max-w-md p-8 mx-4 text-white bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl">
        <h2 className="text-3xl font-bold text-center mb-2">
          {mode === "login" ? "Welcome Back 👋" : "Create Account"}
        </h2>
        <p className="text-center text-white/80 mb-8">
          {mode === "login" ? "Sign in to continue" : "Join QuickChat"}
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block mb-1 text-sm text-white/90">Username</label>
            <input
              type="text"
              placeholder="e.g. pavithra"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
            />
          </div>
          <div>
            <label className="block mb-1 text-sm text-white/90">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
            />
          </div>

          {error && <p className="text-red-300 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-2 text-lg font-semibold text-white rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 transition-all shadow-lg disabled:opacity-50">
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign In"
                : "Sign Up"}
          </button>
        </form>

        <p className="mt-6 text-sm text-center text-white/80">
          {mode === "login"
            ? "Don't have an account? "
            : "Already have an account? "}
          <span
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
            className="text-blue-300 hover:underline cursor-pointer">
            {mode === "login" ? "Sign up" : "Sign in"}
          </span>
        </p>
      </div>

      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute w-96 h-96 bg-green-300/30 rounded-full blur-3xl top-20 left-10" />
        <div className="absolute w-72 h-72 bg-purple-400/30 rounded-full blur-3xl bottom-20 right-10" />
      </div>
    </div>
  );
};

export default LoginPage;
