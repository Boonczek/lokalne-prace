import { isEmailAddress, isPhoneNumber, toTelHref } from "@/lib/contact";

type ContactBlockProps = {
  contact: string;
};

export function ContactBlock({ contact }: ContactBlockProps) {
  const phone = isPhoneNumber(contact);
  const email = isEmailAddress(contact);

  return (
    <section className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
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
          ? "Dotknij numeru, aby zadzwonić."
          : "Skontaktuj się bezpośrednio z ogłoszeniodawcą."}
      </p>
    </section>
  );
}
