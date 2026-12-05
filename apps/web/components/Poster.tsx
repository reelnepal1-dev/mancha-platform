/* eslint-disable @next/next/no-img-element */
type Props = { src: string | null | undefined; alt: string; className?: string };

export function Poster({ src, alt, className = "" }: Props) {
  if (!src) {
    return (
      <div className={`relative flex aspect-[2/3] items-center justify-center overflow-hidden bg-brand ${className}`}>
        <div className="absolute inset-0 bg-black/30" />
        <span className="relative text-4xl drop-shadow-lg">🎭</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={`aspect-[2/3] w-full object-cover transition duration-500 group-hover:scale-105 ${className}`}
    />
  );
}
