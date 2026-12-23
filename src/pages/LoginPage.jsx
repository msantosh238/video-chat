import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Login Data:", form);
    navigate("/profile"); // Example redirect
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen overflow-hidden animate-gradientMove">
      {/* Glass Card */}
      <div className="relative z-10 w-full max-w-md p-8 mx-4 text-white bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl">
        <h2 className="text-3xl font-bold text-center mb-2">Welcome Back 👋</h2>
        <p className="text-center text-white/80 mb-8">Sign in to continue</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block mb-1 text-sm text-white/90">Email</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm text-white/90">Password</label>
            <input
              type="password"
              name="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 mt-2 text-lg font-semibold text-white rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 transition-all shadow-lg"
          >
            Sign In
          </button>
        </form>

        <p className="mt-6 text-sm text-center text-white/80">
          Don’t have an account?{" "}
          <span
            onClick={() => navigate("/")}
            className="text-blue-300 hover:underline cursor-pointer"
          >
            Sign up
          </span>
        </p>
      </div>

      {/* Optional floating glow orbs */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute w-96 h-96 bg-green-300/30 rounded-full blur-3xl top-20 left-10 animate-float-slow"></div>
        <div className="absolute w-72 h-72 bg-purple-400/30 rounded-full blur-3xl bottom-20 right-10 animate-float-slower"></div>
      </div>
    </div>
  );
};

export default LoginPage;
