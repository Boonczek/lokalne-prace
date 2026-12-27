"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdminAuthenticated, passwordMatches, setAdminSession, clearAdminSession } from "@/lib/admin-auth";
import { isJobCategory } from "@/lib/categories";
import { isJobCommune } from "@/lib/communes";
import { isListingType } from "@/lib/listing-types";
import { createManageToken, hashManageToken, isManageToken } from "@/lib/manage-token";
import { deleteJobImage } from "@/lib/storage-admin";
import {
  createSupabaseAdminClient,
  createSupabaseClient,
  getSupabaseConfigMessage,
  JOB_IMAGES_BUCKET,
} from "@/lib/supabase";

export type CreateJobState = {
  error: string | null;
};

export type ReportJobState = {
  error: string | null;
  success: boolean;
};

export type ManageJobState = {
  error: string | null;
  success: string | null;
};

export type AdminLoginState = {
  error: string | null;
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
]);

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function readImage(formData: FormData): File | null {
  const value = formData.get("image");
  if (!(value instanceof File) || value.size === 0) {
    return null;
  }

  return value;
}

function imageExtension(file: File): string {
  if (file.type === "image/webp" || file.name.toLowerCase().endsWith(".webp")) {
    return "webp";
  }

  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && /^[a-z0-9]{2,5}$/.test(fromName)) {
    return fromName === "jpeg" ? "jpg" : fromName;
  }

  if (file.type === "image/png") return "png";
  if (file.type === "image/gif") return "gif";
  if (file.type === "image/heic" || file.type === "image/heif") return "heic";
  return "jpg";
}

function revalidateListingPaths(id?: string) {
  revalidatePath("/");
  revalidatePath("/zapisane");
  revalidatePath("/admin");
  if (id) {
    revalidatePath(`/ogloszenie/${id}`);
  }
}

export async function createJob(
  _prevState: CreateJobState,
  formData: FormData,
): Promise<CreateJobState> {
  const supabase = createSupabaseClient();
  if (!supabase) {
    return { error: getSupabaseConfigMessage() };
  }

  const title = readField(formData, "title");
  const description = readField(formData, "description");
  const category = readField(formData, "category");
  const listingType = readField(formData, "listing_type");
  const commune = readField(formData, "commune");
  const location = readField(formData, "location");
  const price = readField(formData, "price");
  const contact = readField(formData, "contact");
  const image = readImage(formData);

  if (title.length < 3 || title.length > 80) {
    return { error: "Tytuł powinien mieć od 3 do 80 znaków." };
  }

  if (description.length < 10 || description.length > 2000) {
    return { error: "Opis powinien mieć od 10 do 2000 znaków." };
  }

  if (!isListingType(listingType)) {
    return { error: "Wybierz, czy szukasz pomocy, czy ją oferujesz." };
  }

  if (!isJobCategory(category)) {
    return { error: "Wybierz kategorię ogłoszenia." };
  }

  if (!isJobCommune(commune)) {
    return { error: "Wybierz gminę ogłoszenia." };
  }

  if (location.length < 2 || location.length > 80) {
    return { error: "Podaj miejscowość (od 2 do 80 znaków)." };
  }

  if (price.length < 1 || price.length > 40) {
    return { error: "Podaj cenę lub stawkę (do 40 znaków)." };
  }

  if (contact.length < 3 || contact.length > 80) {
    return { error: "Podaj telefon lub inny kontakt (od 3 do 80 znaków)." };
  }

  if (image) {
    if (image.size > MAX_IMAGE_BYTES) {
      return { error: "Zdjęcie może mieć maksymalnie 5 MB." };
    }

    if (image.type && !image.type.startsWith("image/")) {
      return { error: "Dodaj plik graficzny, na przykład JPG albo PNG." };
    }

    if (image.type && !ALLOWED_IMAGE_TYPES.has(image.type) && image.type !== "image/jpg") {
      return { error: "Obsługiwane formaty zdjęcia: JPG, PNG, WEBP, GIF i HEIC." };
    }
  }

  let imageUrl: string | null = null;

  if (image) {
    const path = `${crypto.randomUUID()}.${imageExtension(image)}`;
    const bytes = Buffer.from(await image.arrayBuffer());
    const { error: uploadError } = await supabase.storage
      .from(JOB_IMAGES_BUCKET)
      .upload(path, bytes, {
        contentType: image.type || (imageExtension(image) === "webp" ? "image/webp" : "image/jpeg"),
        upsert: false,
      });

    if (uploadError) {
      return {
        error:
          "Nie udało się wysłać zdjęcia. Sprawdź, czy bucket job-images istnieje i czy włączone są publiczne uprawnienia uploadu.",
      };
    }

    const { data: publicUrlData } = supabase.storage
      .from(JOB_IMAGES_BUCKET)
      .getPublicUrl(path);
    imageUrl = publicUrlData.publicUrl;
  }

  const manageToken = createManageToken();
  const { data, error } = await supabase
    .from("jobs")
    .insert({
      title,
      description,
      category,
      listing_type: listingType,
      commune,
      location,
      price,
      contact,
      image_url: imageUrl,
      manage_token_hash: hashManageToken(manageToken),
      active: true,
    })
    .select("id")
    .single();

  if (error || !data?.id) {
    if (imageUrl) {
      await deleteJobImage(imageUrl);
    }

    return {
      error:
        "Nie udało się dodać ogłoszenia. Sprawdź, czy tabela jobs istnieje, czy uruchomiono migrację zarządzania i czy włączone są publiczne uprawnienia INSERT.",
    };
  }

  revalidateListingPaths(data.id);
  redirect(`/zarzadzaj/${manageToken}?nowe=1`);
}

export async function finishManagedJob(
  _prevState: ManageJobState,
  formData: FormData,
): Promise<ManageJobState> {
  const supabase = createSupabaseClient();
  if (!supabase) {
    return { error: getSupabaseConfigMessage(), success: null };
  }

  const token = readField(formData, "token");
  if (!isManageToken(token)) {
    return { error: "Nieprawidłowy link zarządzania.", success: null };
  }

  const { data, error } = await supabase.rpc("finish_managed_job", { p_token: token });
  if (error) {
    return {
      error: "Nie udało się zakończyć ogłoszenia. Uruchom migrację zarządzania w Supabase.",
      success: null,
    };
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.id) {
    return { error: "To ogłoszenie jest już zakończone albo link jest nieprawidłowy.", success: null };
  }

  await deleteJobImage(row.image_url);
  if (row.image_url) {
    const admin = createSupabaseAdminClient();
    if (admin) {
      await admin.from("jobs").update({ image_url: null }).eq("id", row.id);
    }
  }

  revalidateListingPaths(row.id);
  revalidatePath(`/zarzadzaj/${token}`);
  return { error: null, success: "Ogłoszenie zostało zakończone i zniknęło z tablicy." };
}

export async function refreshManagedJob(
  _prevState: ManageJobState,
  formData: FormData,
): Promise<ManageJobState> {
  const supabase = createSupabaseClient();
  if (!supabase) {
    return { error: getSupabaseConfigMessage(), success: null };
  }

  const token = readField(formData, "token");
  if (!isManageToken(token)) {
    return { error: "Nieprawidłowy link zarządzania.", success: null };
  }

  const { data, error } = await supabase.rpc("refresh_managed_job", { p_token: token });
  if (error) {
    return {
      error: "Nie udało się odświeżyć ogłoszenia. Uruchom migrację zarządzania w Supabase.",
      success: null,
    };
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.id) {
    return {
      error: "Nie można odświeżyć zakończonego ogłoszenia albo link jest nieprawidłowy.",
      success: null,
    };
  }

  revalidateListingPaths(row.id);
  revalidatePath(`/zarzadzaj/${token}`);
  return { error: null, success: "Ogłoszenie zostało odświeżone na kolejne 14 dni." };
}

export async function reportJob(
  _prevState: ReportJobState,
  formData: FormData,
): Promise<ReportJobState> {
  const supabase = createSupabaseClient();
  if (!supabase) {
    return { error: getSupabaseConfigMessage(), success: false };
  }

  const listingId = readField(formData, "listing_id");
  const reason = readField(formData, "reason");

  if (!listingId) {
    return { error: "Brak ogłoszenia do zgłoszenia.", success: false };
  }

  if (reason.length < 5 || reason.length > 500) {
    return { error: "Opisz powód zgłoszenia (od 5 do 500 znaków).", success: false };
  }

  const { error } = await supabase.from("reports").insert({
    listing_id: listingId,
    reason,
  });

  if (error) {
    return {
      error: "Nie udało się zapisać zgłoszenia. Sprawdź, czy tabela reports istnieje w Supabase.",
      success: false,
    };
  }

  revalidatePath("/admin");
  return { error: null, success: true };
}

export async function loginAdmin(
  _prevState: AdminLoginState,
  formData: FormData,
): Promise<AdminLoginState> {
  const password = readField(formData, "password");
  if (!passwordMatches(password)) {
    return { error: "Nieprawidłowe hasło albo brak ADMIN_PASSWORD w konfiguracji." };
  }

  await setAdminSession();
  redirect("/admin");
}

export async function logoutAdmin(): Promise<void> {
  await clearAdminSession();
  redirect("/admin");
}

export async function deleteAdminJob(formData: FormData): Promise<void> {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin");
  }

  const admin = createSupabaseAdminClient();
  const id = readField(formData, "id");
  if (!admin || !id) {
    redirect("/admin");
  }

  const { data } = await admin.from("jobs").select("id, image_url").eq("id", id).maybeSingle();
  if (data?.image_url) {
    await deleteJobImage(data.image_url);
  }

  await admin.from("jobs").delete().eq("id", id);
  revalidateListingPaths(id);
  redirect("/admin");
}
