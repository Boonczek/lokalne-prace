"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import imageCompression from "browser-image-compression";
import { JOB_CATEGORIES } from "@/lib/categories";
import { JOB_COMMUNES } from "@/lib/communes";
import { LISTING_TYPES } from "@/lib/listing-types";
import { createJob, type CreateJobState } from "@/lib/actions";

const initialState: CreateJobState = { error: null };

const MAX_ORIGINAL_IMAGE_BYTES = 15 * 1024 * 1024;
const IMAGE_EXTENSION_PATTERN = /\.(avif|bmp|gif|heic|heif|jpe?g|png|webp)$/i;

const fieldClassName =
  "mt-1.5 w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20";

type AddJobFormProps = {
  configured: boolean;
};

type SubmitPhase = "idle" | "optimizing" | "publishing";

function isImageFile(file: File): boolean {
  if (file.type) {
    return file.type.startsWith("image/");
  }

  return IMAGE_EXTENSION_PATTERN.test(file.name);
}

function webpFileName(originalName: string): string {
  const baseName = originalName.replace(/\.[^.]+$/, "").trim() || "zdjecie";
  return `${baseName}.webp`;
}

async function convertToWebpFile(file: File, fileName: string): Promise<File> {
  const [, canvas] = await imageCompression.drawFileInCanvas(file, {
    maxWidthOrHeight: 1280,
    fileType: "image/webp",
  });
  const converted = await imageCompression.canvasToFile(
    canvas,
    "image/webp",
    fileName,
    Date.now(),
    0.8,
  );

  if (converted.type !== "image/webp") {
    throw new Error("webp-conversion-failed");
  }

  return converted;
}

async function compressJobImage(file: File): Promise<File> {
  const compressed = await imageCompression(file, {
    maxSizeMB: 0.3,
    maxWidthOrHeight: 1280,
    useWebWorker: true,
    fileType: "image/webp",
  });

  const fileName = webpFileName(file.name);
  const webpSource =
    compressed.type === "image/webp"
      ? compressed
      : await convertToWebpFile(compressed, fileName);

  return new File([webpSource], fileName, {
    type: "image/webp",
    lastModified: Date.now(),
  });
}

export function AddJobForm({ configured }: AddJobFormProps) {
  const submittingRef = useRef(false);
  const sawPendingRef = useRef(false);
  const [phase, setPhase] = useState<SubmitPhase>("idle");
  const [optimizingPhoto, setOptimizingPhoto] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const [state, formAction, pending] = useActionState(createJob, initialState);
  const busy = pending || phase !== "idle";
  const error = clientError ?? state.error;

  useEffect(() => {
    if (pending) {
      sawPendingRef.current = true;
      return;
    }

    if (sawPendingRef.current && phase === "publishing") {
      sawPendingRef.current = false;
      submittingRef.current = false;
      setOptimizingPhoto(false);
      setPhase("idle");
    }
  }, [pending, phase]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!configured || submittingRef.current || busy) {
      return;
    }

    const form = event.currentTarget;
    if (!form.reportValidity()) {
      return;
    }

    submittingRef.current = true;
    setOptimizingPhoto(false);
    setClientError(null);

    const formData = new FormData(form);
    const value = formData.get("image");
    const image = value instanceof File && value.size > 0 ? value : null;

    if (image) {
      if (!isImageFile(image)) {
        submittingRef.current = false;
        setClientError("Wybierz plik graficzny. Inne typy plików nie są obsługiwane.");
        return;
      }

      if (image.size > MAX_ORIGINAL_IMAGE_BYTES) {
        submittingRef.current = false;
        setClientError("Zdjęcie może mieć maksymalnie 15 MB.");
        return;
      }

      setOptimizingPhoto(true);
      setPhase("optimizing");
      try {
        formData.set("image", await compressJobImage(image));
      } catch {
        submittingRef.current = false;
        setOptimizingPhoto(false);
        setPhase("idle");
        setClientError("Nie udało się zoptymalizować zdjęcia. Wybierz inny plik graficzny.");
        return;
      }
    }

    setPhase("publishing");
    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <label className="block text-sm font-medium text-stone-800">
        Tytuł
        <input
          name="title"
          required
          minLength={3}
          maxLength={80}
          placeholder="Np. Przycinanie żywopłotu"
          className={fieldClassName}
          disabled={!configured || busy}
        />
      </label>

      <label className="block text-sm font-medium text-stone-800">
        Opis
        <textarea
          name="description"
          required
          minLength={10}
          maxLength={2000}
          rows={5}
          placeholder="Opisz zakres pracy, termin i ważne szczegóły."
          className={`${fieldClassName} resize-y`}
          disabled={!configured || busy}
        />
      </label>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-stone-800">Typ ogłoszenia</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {LISTING_TYPES.map((listingType) => (
            <label
              key={listingType}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm font-medium text-stone-800"
            >
              <input
                type="radio"
                name="listing_type"
                value={listingType}
                required
                disabled={!configured || busy}
                className="h-4 w-4 accent-emerald-800"
              />
              {listingType}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block text-sm font-medium text-stone-800">
        Kategoria
        <select
          name="category"
          required
          defaultValue=""
          className={fieldClassName}
          disabled={!configured || busy}
        >
          <option value="" disabled>
            Wybierz kategorię
          </option>
          {JOB_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium text-stone-800">
        Gmina
        <select
          name="commune"
          required
          defaultValue=""
          className={fieldClassName}
          disabled={!configured || busy}
        >
          <option value="" disabled>
            Wybierz gminę
          </option>
          {JOB_COMMUNES.map((commune) => (
            <option key={commune} value={commune}>
              {commune}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium text-stone-800">
        Miejscowość
        <input
          name="location"
          required
          minLength={2}
          maxLength={80}
          placeholder="np. Wolsztyn, Tuchorza, Kębłowo..."
          className={fieldClassName}
          disabled={!configured || busy}
        />
      </label>

      <label className="block text-sm font-medium text-stone-800">
        Cena
        <span className="relative mt-1.5 block">
          <input
            name="price"
            required
            maxLength={40}
            placeholder="Np. 80 albo do uzgodnienia"
            className={`${fieldClassName} mt-0 pr-12`}
            disabled={!configured || busy}
          />
          <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-semibold text-stone-500">
            zł
          </span>
        </span>
      </label>

      <label className="block text-sm font-medium text-stone-800">
        Kontakt
        <input
          name="contact"
          required
          minLength={3}
          maxLength={80}
          placeholder="Telefon lub e-mail"
          className={fieldClassName}
          disabled={!configured || busy}
        />
      </label>

      <label className="block text-sm font-medium text-stone-800">
        Zdjęcie (opcjonalnie)
        <input
          name="image"
          type="file"
          accept="image/*"
          className={`${fieldClassName} file:mr-3 file:rounded-full file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-emerald-900`}
          disabled={!configured || busy}
        />
        <span className="mt-1.5 block text-xs font-normal leading-5 text-stone-500">
          {configured
            ? "Jedno zdjęcie, maksymalnie 15 MB. Możesz pominąć to pole."
            : "Wysyłka zdjęcia wymaga konfiguracji Supabase. Formularz nadal możesz obejrzeć."}
        </span>
      </label>

      {error ? (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-900" role="alert">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={!configured || busy}
        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-emerald-800 px-5 text-base font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-stone-400"
      >
        {busy && optimizingPhoto
          ? "Optymalizowanie zdjęcia..."
          : busy
            ? "Publikowanie…"
            : "Opublikuj ogłoszenie"}
      </button>
    </form>
  );
}
