"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isJobCategory } from "@/lib/categories";
import { createSupabaseClient, getSupabaseConfigMessage } from "@/lib/supabase";

export type CreateJobState = {
  error: string | null;
};

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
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
  const location = readField(formData, "location");
  const price = readField(formData, "price");
  const contact = readField(formData, "contact");

  if (title.length < 3 || title.length > 80) {
    return { error: "Tytuł powinien mieć od 3 do 80 znaków." };
  }

  if (description.length < 10 || description.length > 2000) {
    return { error: "Opis powinien mieć od 10 do 2000 znaków." };
  }

  if (!isJobCategory(category)) {
    return { error: "Wybierz kategorię ogłoszenia." };
  }

  if (location.length < 2 || location.length > 80) {
    return { error: "Podaj lokalizację (od 2 do 80 znaków)." };
  }

  if (price.length < 1 || price.length > 40) {
    return { error: "Podaj cenę lub stawkę (do 40 znaków)." };
  }

  if (contact.length < 3 || contact.length > 80) {
    return { error: "Podaj telefon lub inny kontakt (od 3 do 80 znaków)." };
  }

  const { data, error } = await supabase
    .from("jobs")
    .insert({
      title,
      description,
      category,
      location,
      price,
      contact,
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
