import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { API_BASE_URL } from "../api";
import { GoogleLogin } from "@react-oauth/google";

export default function Login({ setAuth }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Authentication | TaskFlow Pro";
  }, []);

  async function login() {
    setError(""); // Clear previous errors
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Login failed");
        return;
      }

      localStorage.setItem("token", data.token);
      setAuth(true);
    } catch (err) {
      console.error("Login attempt failed:", err);
      if (err instanceof TypeError) {
        setError("Unable to connect to server. Please check if the backend is running.");
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    }
  }

  async function handleGoogleSuccess(credentialResponse) {
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: credentialResponse.credential }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Google Login failed");
        return;
      }

      localStorage.setItem("token", data.token);
      setAuth(true);
    } catch (err) {
      console.error("Google Login Error:", err);
      setError("An error occurred during Google Login.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-900 mb-4 shadow-lg shadow-blue-900/20">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Welcome back</h1>
          <p className="text-slate-500 mt-2 font-medium">Log in to your TaskFlow Pro account</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-xl shadow-slate-200/50 p-8">
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-6 px-4 py-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm font-semibold flex items-center gap-3"
            >
              <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </motion.div>
          )}

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                placeholder="name@company.com"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/5 transition-all outline-none text-slate-900 text-sm font-medium"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-bold text-slate-700 uppercase tracking-wider">Password</label>
                <button type="button" className="text-xs font-bold text-blue-600 hover:text-blue-700">Forgot?</button>
              </div>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/5 transition-all outline-none text-slate-900 text-sm font-medium"
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              onClick={login}
              className="w-full py-3.5 rounded-xl bg-blue-900 border-b-4 border-blue-950 text-white font-bold text-sm hover:translate-y-[-1px] active:translate-y-[2px] active:border-b-0 transition-all shadow-lg shadow-blue-900/20"
            >
              Sign In
            </button>
          </div>

          <div className="relative my-8 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100"></div>
            </div>
            <span className="relative px-4 text-xs font-black text-slate-400 uppercase tracking-[0.2em] bg-white">or continue with</span>
          </div>

          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={(credentialResponse) => handleGoogleSuccess(credentialResponse)}
              onError={() => setError("Google Authentication Failed")}
              useOneTap
              theme="outline"
              shape="pill"
            />
          </div>
        </div>

        <p className="text-center mt-8 text-sm font-bold text-slate-500">
          Don't have an account?{" "}
          <Link to="/register" className="text-blue-600 hover:text-blue-700 decoration-2 underline-offset-4 hover:underline">
            Create professional account
          </Link>
        </p>

        <div className="mt-12 flex justify-center gap-6 opacity-40 grayscale pointer-events-none">
          {/* Trust badges placeholders */}
          <div className="w-8 h-8 rounded-full bg-slate-300" />
          <div className="w-8 h-8 rounded-lg bg-slate-300" />
          <div className="w-8 h-8 rounded-md bg-slate-300" />
        </div>
      </motion.div>
    </div>
  );
}
