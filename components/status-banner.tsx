type StatusBannerProps = {
  title: string;
  message: string;
  tone?: "warning" | "error" | "empty";
};

export function StatusBanner({ title, message, tone = "warning" }: StatusBannerProps) {
  const tones = {
    warning: "border-amber-200 bg-amber-50 text-amber-950",
    error: "border-rose-200 bg-rose-50 text-rose-950",
    empty: "border-stone-200 bg-white text-stone-800",
  } as const;

  return (
    <div className={`rounded-3xl border px-5 py-6 shadow-sm ${tones[tone]}`}>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-6 opacity-90">{message}</p>
    </div>
  );
}
