import { cleanupSecretMatches, getCleanupSecret } from "@/lib/admin-auth";
import { listingCutoffIso } from "@/lib/expiry";
import { deleteJobImage } from "@/lib/storage-admin";
import {
  createSupabaseAdminClient,
  getServiceRoleConfigMessage,
  isServiceRoleConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase";

function readSecret(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (header?.toLowerCase().startsWith("bearer ")) {
    return header.slice(7).trim();
  }

  return request.headers.get("x-cleanup-secret")?.trim() || null;
}

async function cleanupExpired(request: Request): Promise<Response> {
  if (!getCleanupSecret()) {
    return Response.json(
      { error: "Brak CLEANUP_SECRET w konfiguracji serwera." },
      { status: 503 },
    );
  }

  if (!cleanupSecretMatches(readSecret(request))) {
    return Response.json({ error: "Brak uprawnień." }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return Response.json({ error: "Brak konfiguracji Supabase." }, { status: 503 });
  }

  if (!isServiceRoleConfigured()) {
    return Response.json({ error: getServiceRoleConfigMessage() }, { status: 503 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return Response.json({ error: getServiceRoleConfigMessage() }, { status: 503 });
  }

  const cutoff = new Date(listingCutoffIso()).getTime();
  const { data, error } = await supabase
    .from("jobs")
    .select("id, image_url, refreshed_at, active")
    .not("image_url", "is", null);

  if (error) {
    return Response.json({ error: "Nie udało się pobrać wygasłych ogłoszeń." }, { status: 500 });
  }

  const expired = (data ?? []).filter((job) => {
    if (!job.image_url) {
      return false;
    }

    if (job.active === false) {
      return true;
    }

    return new Date(job.refreshed_at).getTime() < cutoff;
  });

  let removed = 0;
  for (const job of expired) {
    const deleted = await deleteJobImage(job.image_url);
    if (deleted) {
      await supabase.from("jobs").update({ image_url: null }).eq("id", job.id);
      removed += 1;
    }
  }

  return Response.json({
    ok: true,
    checked: expired.length,
    removed,
  });
}

export async function GET(request: Request) {
  return cleanupExpired(request);
}

export async function POST(request: Request) {
  return cleanupExpired(request);
}
