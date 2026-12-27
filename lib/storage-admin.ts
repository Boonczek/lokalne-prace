import { storagePathFromImageUrl } from "@/lib/job-images";
import {
  createSupabaseAdminClient,
  JOB_IMAGES_BUCKET,
} from "@/lib/supabase";

export async function deleteJobImage(imageUrl: string | null | undefined): Promise<boolean> {
  const path = storagePathFromImageUrl(imageUrl);
  if (!path) {
    return false;
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return false;
  }

  const { error } = await supabase.storage.from(JOB_IMAGES_BUCKET).remove([path]);
  return !error;
}
