export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-widest text-brand">
        Secure code review demo
      </p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight">
        NoteVault
      </h1>
      <p className="mt-4 text-lg text-neutral-300">
        A deliberately-vulnerable AI-generated Next.js + Supabase app. It exists
        only to demonstrate a <strong>secure code review</strong>: the{" "}
        <code className="text-brand">vulnerable</code> branch fails CI (red), the{" "}
        <code className="text-brand">hardened</code> branch passes CI (green),
        and the diff is documented in a prioritized remediation report.
      </p>

      <div className="mt-8 rounded-xl border border-neutral-800 bg-neutral-900/50 p-5 text-sm text-neutral-400">
        <p>
          <strong className="text-neutral-200">Scope:</strong> read-only, static,
          point-in-time review of this repository&apos;s own code. Advisory /
          defensive only. <strong>This is not a penetration test</strong> — no
          live system is tested and no exploitation is performed.
        </p>
      </div>

      <ul className="mt-8 space-y-2 text-neutral-300">
        <li>
          → Branch <code className="text-brand">vulnerable</code>: the app as an
          AI code-generator emitted it (CI red).
        </li>
        <li>
          → Branch <code className="text-brand">hardened</code>: every finding
          fixed (CI green).
        </li>
        <li>
          → <code className="text-brand">report/REMEDIATION-REPORT.md</code>: the
          deliverable a client receives.
        </li>
      </ul>
    </main>
  );
}
