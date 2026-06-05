"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) {
      setMsg("Supabase not configured (set .env.local).");
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setMsg(error ? error.message : "Signed in.");
  }

  return (
    <main className="mx-auto max-w-sm px-6 py-16">
      <h1 className="text-3xl font-bold">Sign in</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        <input
          className="w-full rounded border border-neutral-700 bg-neutral-900 p-2"
          placeholder="email"
          value={email}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
        />
        <input
          className="w-full rounded border border-neutral-700 bg-neutral-900 p-2"
          placeholder="password"
          type="password"
          value={password}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
        />
        <button className="w-full rounded bg-brand py-2 font-semibold text-black">
          Sign in
        </button>
      </form>
      {msg && <p className="mt-4 text-sm text-neutral-400">{msg}</p>}
    </main>
  );
}
