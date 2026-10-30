"use client";

import type { ViewId } from "@/lib/data";
import { Badge, Button, Card, PageHeader } from "../ui";

export function TosView({ onNavigate }: { onNavigate: (v: ViewId) => void }) {
  const sections = [
    {
      code: "Section 01",
      title: "Purpose of Byto Academy",
      body: "Byto Academy is an educational platform designed to teach children, students, and beginners how to design and code application user interfaces from A to Z. All lessons, interactive sandboxes, and course materials are provided for learning and classroom instruction.",
    },
    {
      code: "Section 02",
      title: "Safe & Respectful Use",
      body: "Young builders, parents, and educators may create, edit, and share user interface code within the Live UI Sandbox and Admin Studio. Users agree not to upload harmful scripts, deceptive links, or inappropriate content when adding custom lessons or external resource URLs.",
    },
    {
      code: "Section 03",
      title: "Ownership of Student Creations",
      body: "Every HTML layout, CSS stylesheet, app interface, and lesson note created by a learner in Byto Academy belongs 100% to that learner. Students are encouraged to export, print, and reuse their code in their own personal apps and school projects.",
    },
    {
      code: "Section 04",
      title: "External Resource Links & Videos",
      body: "Educators and administrators can attach external reference links (such as MDN Web Docs or instructional videos) via the Admin Studio. Parents and teachers are responsible for reviewing any custom external URLs they add to their local academy instance.",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Academy Guidelines"
        title="Terms of Service"
        description="Clear, family-friendly terms governing the use of the Byto Academy A-to-Z User Interface platform."
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => onNavigate("privacy")}>
              Privacy Policy
            </Button>
            <Button variant="primary" onClick={() => onNavigate("home")}>
              Back to Home
            </Button>
          </div>
        }
      />

      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone="terracotta">Effective · October 2026</Badge>
          <span className="text-xs font-bold text-[#5A718A]">
            Family & Educator Guidelines
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {sections.map((s) => (
            <div
              key={s.code}
              className="rounded-2xl bg-[#F4F9FE] p-6"
            >
              <Badge tone="ochre">{s.code}</Badge>
              <h2 className="mt-3 text-lg font-extrabold text-[#12263A]">
                {s.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5A718A]">
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function PrivacyView({ onNavigate }: { onNavigate: (v: ViewId) => void }) {
  const policies = [
    {
      code: "Privacy 01",
      title: "Local-First Student Data Storage",
      body: "Byto Academy stores course progress, lesson notes, custom courses, and earned certificates directly in your local academy database (data/academy-db.json) and browser localStorage. We do not sell or rent student information to third parties.",
    },
    {
      code: "Privacy 02",
      title: "Children's Privacy Protection",
      body: "Because our curriculum is built for young app builders, Byto Academy operates without behavioral advertising, third-party tracking pixels, or public social chat rooms. A learner can use a nickname or first name only.",
    },
    {
      code: "Privacy 03",
      title: "Full Parent & Educator Control",
      body: "At any time, a parent, teacher, or student can open the Admin Studio to inspect, edit, export, or reset all stored profile data, notes, and course records with a single click.",
    },
    {
      code: "Privacy 04",
      title: "Sandboxed Code Execution",
      body: "All student HTML and CSS code runs inside a sandboxed preview frame right inside your browser so young builders can safely experiment with layouts and buttons.",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Child Safety & Privacy"
        title="Privacy Policy"
        description="How Byto Academy protects young builders with local-first data storage and zero advertising trackers."
        action={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => onNavigate("tos")}>
              Terms of Service
            </Button>
            <Button variant="primary" onClick={() => onNavigate("admin")}>
              Manage Data in Admin
            </Button>
          </div>
        }
      />

      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge tone="ochre">Zero Ad Trackers · Kid-Safe Storage</Badge>
          <span className="text-xs font-bold text-[#5A718A]">
            Local-First Privacy Standard
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {policies.map((p) => (
            <div
              key={p.code}
              className="rounded-2xl bg-[#F4F9FE] p-6"
            >
              <Badge tone="terracotta">{p.code}</Badge>
              <h2 className="mt-3 text-lg font-extrabold text-[#12263A]">
                {p.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5A718A]">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
