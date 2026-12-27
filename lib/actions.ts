"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isJobCategory } from "@/lib/categories";
import { isJobCommune } from "@/lib/communes";
import {
  createSupabaseClient,
  getSupabaseConfigMessage,
  JOB_IMAGES_BUCKET,
} from "@/lib/supabase";

export type CreateJobState = {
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

  const { data, error } = await supabase
    .from("jobs")
    .insert({
      title,
      description,
      category,
      commune,
      location,
      price,
      contact,
      image_url: imageUrl,
      active: true,
    })
    .select("id")
    .single();

  if (error || !data?.id) {
    return {
      error:
        "Nie udało się dodać ogłoszenia. Sprawdź, czy tabela jobs istnieje i czy włączone są publiczne uprawnienia INSERT.",
    };
  }

  revalidatePath("/");
  redirect(`/ogloszenie/${data.id}`);
}
