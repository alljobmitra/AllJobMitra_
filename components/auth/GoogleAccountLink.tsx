"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export function GoogleAccountLink({ available, linked }: { available: boolean; linked: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!available) return null;
  if (linked) {
    return <p className="mt-4 text-sm font-semibold text-green-700">Google is connected to this account.</p>;
  }

  async function connectGoogle() {
    setLoading(true);
    setError("");
    try {
      await signIn("google", { callbackUrl: "/account/security" });
    } catch {
      setLoading(false);
      setError("Google could not be connected right now. Please try again.");
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={() => void connectGoogle()}
        disabled={loading}
        className="button-outline h-11 px-4 text-sm disabled:opacity-60"
      >
        {loading ? "Connecting to Google..." : "Connect Google"}
      </button>
      {error && <p className="mt-2 text-sm text-red-700" role="alert">{error}</p>}
    </div>
  );
}
