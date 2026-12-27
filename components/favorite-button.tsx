"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { FAVORITES_EVENT, isFavoriteId, toggleFavoriteId } from "@/lib/favorites";

type FavoriteButtonProps = {
  listingId: string;
  className?: string;
};

export function FavoriteButton({ listingId, className = "" }: FavoriteButtonProps) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(isFavoriteId(listingId));
    sync();
    window.addEventListener(FAVORITES_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(FAVORITES_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [listingId]);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? "Usuń z zapisanych" : "Zapisz ogłoszenie"}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setSaved(toggleFavoriteId(listingId));
      }}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-stone-700 shadow-sm ring-1 ring-stone-200 transition hover:bg-white ${className}`}
    >
      <Heart
        className={`h-5 w-5 ${saved ? "fill-rose-600 text-rose-600" : "text-stone-600"}`}
        aria-hidden="true"
      />
    </button>
  );
}
