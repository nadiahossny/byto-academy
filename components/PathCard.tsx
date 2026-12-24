import { CourseIllustration } from "@/components/BytoArt";
import { FeatureCard } from "@/components/KidUI";
import type { CourseTopic } from "@/lib/types";

/** One short sentence per path, so the three cards read the same way. */
const PATH_SENTENCE: Record<CourseTopic, string> = {
  "Problem Solving": "Find what is really wrong.",
  "HCI & Design": "Make screens people understand.",
  Coding: "Tell a computer what to do.",
};

/** One look for a learning path, on the landing page and "Pick a path". */
export function PathCard({
  href,
  topic,
  title,
  note,
  badge,
  featured = false,
  action = "Open Path",
}: {
  href: string;
  topic: CourseTopic;
  title: string;
  note: string;
  badge?: string;
  featured?: boolean;
  action?: string;
}) {
  return (
    <FeatureCard
      href={href}
      art={<CourseIllustration topic={topic} className="h-36 w-40" />}
      title={title}
      text={PATH_SENTENCE[topic]}
      note={note}
      badge={badge}
      featured={featured}
      action={action}
    />
  );
}
