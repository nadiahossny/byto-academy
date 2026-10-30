"use client";

import Image from "next/image";
import type { ViewId } from "@/lib/data";
import { Badge, Button, Card, PageHeader } from "../ui";

const pillars = [
  {
    step: "Step 01 (A - E)",
    title: "Screen Anatomy & Friendly Containers",
    body: "Children learn to see every app screen as a clean set of rounded containers: top bars, cards, lists, and buttons.",
  },
  {
    step: "Step 02 (F - L)",
    title: "Flexbox & Grid Layouts",
    body: "Students practice arranging elements side by side or in two-column grids with even spacing so everything lines up smoothly.",
  },
  {
    step: "Step 03 (M - R)",
    title: "Clean White Cards & Byto Colors",
    body: "Learners discover how clean white surfaces, soft sky backgrounds, deep royal blue text, and amber highlights make interfaces joyful to read.",
  },
  {
    step: "Step 04 (S - Z)",
    title: "Assembling Complete Working Apps",
    body: "Students combine headers, input forms, and interactive buttons to construct complete multi-screen apps from scratch.",
  },
];

const specs: [string, string][] = [
  ["Curriculum Scope", "A-to-Z User Interface Design & Code"],
  ["Target Builders", "Children & Beginners (Ages 8+)"],
  ["Typography", "Nunito & IBM Plex Mono"],
  ["Color System", "Clean White, Byto Blue & Golden Amber"],
  ["Live Sandbox", "Real HTML5 & CSS3 Browser Canvas"],
  ["Data Persistence", "Local JSON Database + Browser Storage"],
];

export function AboutView({ onNavigate }: { onNavigate: (v: ViewId) => void }) {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="About Byto Academy"
        title="Teaching Kids How to Build Full Apps from the Beginning"
        description="Children can design and build complete, functional applications when every step of user interface creation is explained clearly from A to Z."
        action={
          <div className="flex gap-2">
            <Button variant="primary" onClick={() => onNavigate("courses")}>
              Explore A-to-Z Courses
            </Button>
            <Button variant="secondary" onClick={() => onNavigate("admin")}>
              Open Admin Studio
            </Button>
          </div>
        }
      />

      {/* Hero Split */}
      <section className="byto-card grid items-center gap-6 bg-gradient-to-br from-white via-white to-[#EEF6FF] p-7 sm:p-10 md:grid-cols-[1fr_210px]">
        <div className="space-y-4">
          <Badge tone="ochre">The Byto Learning Method</Badge>
          <h2 className="text-2xl font-extrabold text-[#12263A] sm:text-3xl">
            Friendly building blocks turn young learners into confident app creators.
          </h2>
          <p className="text-base leading-relaxed text-[#5A718A]">
            Byto Academy starts where kids actually experience technology: the User Interface. When children understand how cards, buttons, colors, and layouts fit together, coding becomes visual and exciting.
          </p>
          <p className="text-base leading-relaxed text-[#5A718A]">
            By learning how to create containers with HTML, arrange them with CSS Flexbox and Grid, style them with clean white and blue palettes, and connect interactive buttons, young builders can create real apps from start to finish.
          </p>
        </div>

        <div className="mx-auto flex flex-col items-center rounded-3xl bg-white/90 p-5 shadow-[0_10px_28px_-8px_rgba(29,143,225,0.12)]">
          <div className="relative h-48 w-40">
            <Image
              src="/byto-point.png"
              alt="Byto the robot pointing ahead"
              fill
              sizes="160px"
              className="object-contain"
            />
          </div>
          <span className="mt-2 rounded-full bg-[#EAF4FF] px-3.5 py-1 text-xs font-extrabold text-[#0B3B8C]">
            Byto · Lead Guide
          </span>
        </div>
      </section>

      {/* 2-Column Pillars Grid */}
      <section className="grid gap-6 sm:grid-cols-2">
        {pillars.map((p) => (
          <Card key={p.step} className="p-6">
            <Badge tone="terracotta">{p.step}</Badge>
            <h3 className="mt-3.5 text-lg font-extrabold text-[#12263A]">{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5A718A]">
              {p.body}
            </p>
          </Card>
        ))}
      </section>

      {/* 2-Column Specs & Educator Info */}
      <section className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <h3 className="text-base font-extrabold text-[#12263A]">
            Platform Specifications
          </h3>
          <dl className="mt-4 space-y-2">
            {specs.map(([k, v]) => (
              <div
                key={k}
                className="flex items-center justify-between gap-4 rounded-xl bg-[#F4F9FE] px-4 py-2.5 text-sm"
              >
                <dt className="font-semibold text-[#5A718A]">{k}</dt>
                <dd className="text-xs font-extrabold text-[#12263A]">
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card className="flex flex-col justify-between p-6">
          <div>
            <h3 className="text-base font-extrabold text-[#12263A]">
              For Parents, Teachers & Mentors
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#5A718A]">
              Byto Academy includes a built-in Admin Studio so parents and teachers can customize every course, add classroom video links, attach helpful reference URLs, and create custom UI building challenges.
            </p>
            <div className="mt-4 rounded-2xl bg-[#F4F9FE] p-4 text-xs leading-relaxed text-[#12263A]">
              <p className="font-extrabold text-[#1D8FE1]">
                Safety & Privacy Commitment
              </p>
              <p className="mt-1 text-[#5A718A]">
                All student notes, progress, and custom projects are stored locally in your academy database without third-party ad trackers.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <Button variant="secondary" onClick={() => onNavigate("tos")}>
              Terms of Service
            </Button>
            <Button variant="secondary" onClick={() => onNavigate("privacy")}>
              Privacy Policy
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
}
