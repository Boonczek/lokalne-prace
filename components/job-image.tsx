import Image from "next/image";

type JobImageProps = {
  src: string;
  alt: string;
  variant: "thumb" | "full";
};

export function JobImage({ src, alt, variant }: JobImageProps) {
  if (variant === "thumb") {
    return (
      <div className="relative mb-3 h-36 overflow-hidden rounded-2xl bg-stone-100">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 640px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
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
