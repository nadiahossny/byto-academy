import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:py-24 text-center">
      <div className="rounded-[2.5rem] border border-[#DCEBFA] bg-gradient-to-b from-[#F3F8FE] to-white p-8 sm:p-12 shadow-sm space-y-6">
        <div className="flex justify-center">
          <img
            src="/byto pointing.png"
            alt="Byto looking puzzled"
            className="h-36 sm:h-44 w-auto object-contain drop-shadow-md"
          />
        </div>

        <div className="inline-block rounded-full bg-[#EBF4FE] px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[#1565C0]">
          404 · Page Not Found
        </div>

        <h1 className="text-3xl font-extrabold text-[#0F2942] sm:text-4xl">
          Oops! Byto got lost in the code maze.
        </h1>

        <p className="mx-auto max-w-md text-sm font-semibold text-[#47627D] leading-relaxed">
          The page or lesson you were looking for doesn&apos;t seem to exist, or maybe the URL took a wrong turn. Let&apos;s guide Byto back home!
        </p>

        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <Link
            href="/"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#1565C0] px-7 py-2.5 text-sm font-extrabold text-white shadow-md shadow-[#1565C0]/20 hover:bg-[#0D47A1] transition-transform hover:-translate-y-0.5"
          >
            Back to Home
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full border-2 border-[#D0E4F7] bg-white px-7 py-2.5 text-sm font-extrabold text-[#0F2942] hover:bg-[#F3F8FE] transition-colors"
          >
            Learner Dashboard
          </Link>
          <Link
            href="/explore"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full border-2 border-[#D0E4F7] bg-white px-7 py-2.5 text-sm font-extrabold text-[#0F2942] hover:bg-[#F3F8FE] transition-colors"
          >
            Browse Courses
          </Link>
        </div>
      </div>
    </div>
  );
}
