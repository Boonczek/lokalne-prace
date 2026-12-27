import { JOB_IMAGES_BUCKET } from "@/lib/supabase";

export function storagePathFromImageUrl(imageUrl: string | null | undefined): string | null {
  if (!imageUrl) {
    return null;
  }

  const marker = `/object/public/${JOB_IMAGES_BUCKET}/`;
  const index = imageUrl.indexOf(marker);
  if (index === -1) {
    return null;
  }

  const path = decodeURIComponent(imageUrl.slice(index + marker.length).split("?")[0] ?? "");
  return path || null;
}
