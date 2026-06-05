"use client";

import { useState } from "react";

// Profile page. Users can set an avatar by URL; we proxy it server-side.
export default function ProfilePage() {
  const [avatarUrl, setAvatarUrl] = useState(
    "https://www.gravatar.com/avatar/0?d=mp"
  );

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold">Your profile</h1>

      <label className="mt-6 block text-sm text-neutral-400">Avatar URL</label>
      <input
        className="mt-1 w-full rounded border border-neutral-700 bg-neutral-900 p-2"
        value={avatarUrl}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setAvatarUrl(e.target.value)
        }
      />

      <div className="mt-6">
        {/* Server-side proxy so the browser doesn't hit CORS. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt="avatar preview"
          src={`/api/avatar?url=${encodeURIComponent(avatarUrl)}`}
          className="h-24 w-24 rounded-full bg-neutral-800"
        />
      </div>
    </main>
  );
}
