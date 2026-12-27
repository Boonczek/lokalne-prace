"use client";

import { useState } from "react";

type CopyPhoneButtonProps = {
  phone: string;
};

export function CopyPhoneButton({ phone }: CopyPhoneButtonProps) {
  const [copied, setCopied] = useState(false);

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copyNumber}
      className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-emerald-950 ring-1 ring-emerald-200 transition hover:bg-emerald-100"
    >
      {copied ? "Skopiowano numer" : "Kopiuj numer"}
    </button>
  );
}
