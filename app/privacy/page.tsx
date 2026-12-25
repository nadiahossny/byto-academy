import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/KidUI";

export const metadata: Metadata = { title: "Privacy | Byto Academy" };

const contact = process.env.NEXT_PUBLIC_PRIVACY_EMAIL?.trim();

const kidPoints = [
  "No ads. No public chat. No leaderboard.",
  "You do not need an account to try lesson 1.",
  "An account only keeps your Sparks and badges.",
  "We never sell what you do here.",
];

const grownUpSections: { title: string; body: string }[] = [
  {
    title: "What we keep",
    body: "With an account: a nickname, an email address and a sign-in (Google or a password). We also keep lesson progress, Sparks, badges, how a lesson felt, and an optional short note. Guests keep nothing on our servers. Guest Sparks stay in the browser on that device.",
  },
  {
    title: "Why",
    body: "Only to run the app: sign the learner in, save their place, and show their Sparks. Feelings and notes help us make lessons clearer.",
  },
  {
    title: "Who sees it",
    body: "Byto Academy admins can see account progress to improve the lessons. Our hosting and sign-in providers (Vercel and Google Firebase) store it for us. We do not share it with advertisers.",
  },
  {
    title: "Updates by email",
    body: "Off unless the box is ticked at sign-up. Updates go to the email on the account, and every one can be turned off.",
  },
  {
    title: "Consent",
    body: "When a child makes an account, we ask them to confirm a grown-up said it is OK. This is a simple tick box. It is not identity checking.",
  },
  {
    title: "Delete or ask",
    body: contact
      ? `A grown-up can ask us to see or delete an account at ${contact}.`
      : "A grown-up can ask us to see or delete an account. The contact address will be added here before any public pilot.",
  },
];

export default function PrivacyPage() {
  return (
    <Page narrow>
      <PageHeader title="Privacy" lead="Short and simple." />
      <section className="rounded-byto-hero bg-byto-sun-wash p-6 sm:p-8">
        <h2 className="text-byto-h2 font-extrabold text-byto-ink">For kids</h2>
        <ul className="mt-3 space-y-2 text-byto-body font-bold text-byto-ink">
          {kidPoints.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </section>
      <section className="mt-6 space-y-5">
        <h2 className="text-byto-h2 font-extrabold text-byto-ink">For grown-ups</h2>
        {grownUpSections.map((s) => (
          <div key={s.title}>
            <h3 className="text-byto-lead font-extrabold text-byto-ink">{s.title}</h3>
            <p className="text-byto-body text-byto-ink-soft">{s.body}</p>
          </div>
        ))}
      </section>
    </Page>
  );
}
