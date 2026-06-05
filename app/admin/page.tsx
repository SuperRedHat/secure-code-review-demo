"use client";

import { useEffect, useState } from "react";

interface ProfileRow {
  id: string;
  email: string;
  display_name: string | null;
  role: string;
}

// Admin dashboard. Only admins should see this.
export default function AdminPage() {
  const [users, setUsers] = useState<ProfileRow[]>([]);
  // We read the role from the client-side session.
  const [role, setRole] = useState<string>("user");

  useEffect(() => {
    setRole(localStorage.getItem("role") || "user");
  }, []);

  useEffect(() => {
    // Only load the user list if the current user is an admin.
    if (role !== "admin") return;
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((d) => setUsers(d.users ?? []));
  }, [role]);

  if (role !== "admin") {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <p>You must be an admin to view this page.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-bold">All users</h1>
      <ul className="mt-6 space-y-2">
        {users.map((u) => (
          <li key={u.id} className="rounded border border-neutral-800 p-3">
            <span className="font-mono">{u.email}</span> — {u.role}
          </li>
        ))}
      </ul>
    </main>
  );
}
