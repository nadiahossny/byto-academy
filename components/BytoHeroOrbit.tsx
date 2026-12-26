import Image from "next/image";

const ALT = {
  landing: "Byto the robot waving next to three steps: 1 Think, 2 Design, 3 Code",
  dashboard: "Byto the robot waving hello, with the steps Think, Design, Code",
} as const;

export function BytoHeroOrbit({
  variant = "landing",
}: {
  variant?: "landing" | "dashboard";
}) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[min(100%,34rem)] select-none">
      <Image
        src="/hero-byto.webp"
        alt={ALT[variant]}
        width={960}
        height={960}
        priority
        sizes="(min-width: 1024px) 34rem, (min-width: 640px) 70vw, 92vw"
        className="h-full w-full object-contain"
      />
    </div>
  );
}
