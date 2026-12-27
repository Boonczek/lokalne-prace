"use client";

import { useState } from "react";

type CopyManageLinkProps = {
  path: string;
};

export function CopyManageLink({ path }: CopyManageLinkProps) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="space-y-3">
      <p className="break-all rounded-2xl bg-stone-50 px-4 py-3 text-sm text-stone-800 ring-1 ring-stone-200">
        {path}
      </p>
      <button
        type="button"
        onClick={async () => {
          const href = `${window.location.origin}${path}`;
          try {
            await navigator.clipboard.writeText(href);
            setCopied(true);
          } catch {
            setCopied(false);
          }
        }}
        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-emerald-800 px-5 text-sm font-semibold text-white transition hover:bg-emerald-900"
      >
        {copied ? "Skopiowano link" : "Kopiuj link zarządzania"}
      </button>
    </div>
  );
}
