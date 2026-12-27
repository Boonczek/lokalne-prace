import Image from "next/image";

type JobImageProps = {
  src: string;
  alt: string;
  variant: "thumb" | "full";
};

export function JobImage({ src, alt, variant }: JobImageProps) {
  if (variant === "thumb") {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover"
      />
    );
  }

  return (
    <div className="relative mt-5 overflow-hidden rounded-2xl bg-stone-100">
      <Image
        src={src}
        alt={alt}
        width={1200}
        height={800}
        className="h-auto w-full object-cover"
      />
    </div>
  );
}
