import { Loader2, Lock } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase/client";

export const ALLOWED_ADMIN_EMAILS = new Set([
  "ricksnap@localhoststudio.app",
  "victorbravo9er@localhoststudio.app",
]);

export function resolveDevDisplayName(
  email?: string | null,
  metadataName?: unknown,
): string {
  const lower = (email || "").toLowerCase();
  if (lower === "ricksnap@localhoststudio.app") return "RickSnap";
  if (lower === "victorbravo9er@localhoststudio.app") return "VictorBravo9er";
  if (typeof metadataName === "string" && metadataName.trim()) {
    return metadataName.trim();
  }
  return lower || "Developer";
}

interface AdminLoginGateProps {
  initialError?: string;
}

export default function AdminLoginGate({
  initialError = "",
}: AdminLoginGateProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(initialError);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!ALLOWED_ADMIN_EMAILS.has(normalizedEmail)) {
      setErrorMsg(
        "Access is restricted to authorized LocalHost Studio developer accounts.",
      );
      return;
    }

    setLoading(true);
    setErrorMsg("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    const signedInEmail = data.user?.email?.toLowerCase() || "";
    if (!ALLOWED_ADMIN_EMAILS.has(signedInEmail)) {
      await supabase.auth.signOut();
      setErrorMsg("Unauthorized account.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-(--bg-canvas) p-6">
      <div className="w-full max-w-md rounded-xl border border-(--border-line) bg-(--bg-card) p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-3 border-b border-(--border-subtle) pb-4">
          <div className="flex size-10 items-center justify-center rounded-lg border border-(--border-line) bg-(--bg-surface)">
            <Lock className="size-4 text-(--text-primary)" />
          </div>
          <div>
            <h1 className="font-serif text-xl font-bold text-(--text-primary)">
              LocalHost Studio
            </h1>
            <p className="font-mono text-xs text-(--text-secondary)">
              Dev Control Room &bull; 2-User Auth
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-md border border-red-300 bg-red-50/70 p-3 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1 block text-xs font-semibold tracking-wider text-(--text-secondary) uppercase"
            >
              Developer Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              placeholder="ricksnap@localhoststudio.app"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3.5 py-2.5 text-sm text-(--text-primary) outline-none focus:ring-1 focus:ring-(--text-primary)"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1 block text-xs font-semibold tracking-wider text-(--text-secondary) uppercase"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-(--border-line) bg-(--bg-canvas) px-3.5 py-2.5 text-sm text-(--text-primary) outline-none focus:ring-1 focus:ring-(--text-primary)"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-(--text-primary) px-4 py-2.5 text-xs font-semibold tracking-wider text-(--bg-canvas) uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading && <Loader2 className="size-3.5 animate-spin" />}
            {loading ? "Signing In..." : "Sign In to Control Room"}
          </button>
        </form>

        <div className="mt-6 border-t border-(--border-subtle) pt-4 text-center">
          <Link
            to="/"
            className="text-xs font-medium text-(--text-secondary) hover:text-(--text-primary)"
          >
            &larr; Return to Public Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
