import { CopyPhoneButton } from "@/components/copy-phone-button";
import {
  isEmailAddress,
  isPhoneNumber,
  listingContactMessage,
  toCopyablePhoneNumber,
  toSmsHref,
  toTelHref,
  toWhatsAppHref,
} from "@/lib/contact";

type ContactBlockProps = {
  contact: string;
  title: string;
};

export function ContactBlock({ contact, title }: ContactBlockProps) {
  const phone = isPhoneNumber(contact);
  const email = isEmailAddress(contact);
  const message = listingContactMessage(title);

  return (
    <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
        Kontakt
      </p>
      {phone ? (
        <a
          href={toTelHref(contact)}
          className="mt-2 block break-all text-2xl font-semibold text-emerald-950 underline decoration-emerald-300 underline-offset-4"
        >
          {contact}
        </a>
      ) : email ? (
        <a
          href={`mailto:${contact.trim()}`}
          className="mt-2 block break-all text-2xl font-semibold text-emerald-950 underline decoration-emerald-300 underline-offset-4"
        >
          {contact}
        </a>
      ) : (
        <p className="mt-2 break-all text-2xl font-semibold text-emerald-950">{contact}</p>
      )}
      <p className="mt-2 text-sm text-emerald-900/80">
        {phone
          ? "Dotknij numeru, aby zadzwonić, albo wyślij szybką wiadomość."
          : "Skontaktuj się bezpośrednio z ogłoszeniodawcą."}
      </p>
      {phone ? (
        <div className="mt-4 grid gap-2">
          <a
            href={toSmsHref(contact, message)}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-emerald-800 px-4 text-sm font-semibold text-white transition hover:bg-emerald-900"
          >
            Wyślij SMS
          </a>
          <a
            href={toWhatsAppHref(contact, message)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Napisz na WhatsApp
          </a>
          <CopyPhoneButton phone={toCopyablePhoneNumber(contact)} />
        </div>
      ) : null}
    </section>
  );
}
