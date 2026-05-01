import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { login } from "../services/auth";
import { setToken, setUser } from "../lib/authStore";
import { useState } from "react";

export function LoginPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const m = useMutation({
    mutationFn: () => login(email, password),
    onSuccess: (data) => {
      setToken(data.token);
      setUser(data.user);
      nav("/dashboard");
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-700/70 bg-slate-900/70 p-6 shadow-xl shadow-slate-950/60">
        <h1 className="text-xl font-semibold">Login</h1>
        <p className="text-sm text-slate-400 mt-1">Welcome back. Sign in to continue.</p>

        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            m.mutate();
          }}
        >
          <div>
            <label className="text-sm text-slate-300">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2 outline-none focus:ring-2 focus:ring-teal-500"
              placeholder="you@example.com"
              type="email"
              required
            />
          </div>
          <div>
            <label className="text-sm text-slate-300">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg bg-slate-950/80 border border-slate-700 px-3 py-2 outline-none focus:ring-2 focus:ring-teal-500"
              placeholder="********"
              type="password"
              required
              minLength={8}
            />
          </div>

          {m.isError && (
            <div className="rounded-lg border border-rose-900/60 bg-rose-950/40 px-3 py-2 text-sm text-rose-200">
              {(m.error as any)?.response?.data?.message || "Login failed"}
            </div>
          )}

          <button
            disabled={m.isPending}
            className="w-full rounded-lg bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 disabled:opacity-60 px-3 py-2 font-medium text-slate-950"
          >
            {m.isPending ? "Signing in..." : "Sign in"}
          </button>

          <button
            type="button"
            onClick={() => nav("/signup")}
            className="w-full rounded-lg bg-violet-600/90 hover:bg-violet-500 px-3 py-2 font-medium"
          >
            Create an account
          </button>
        </form>
      </div>
    </div>
  );
}

