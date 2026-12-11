"use client";

import { useState } from "react";
import {
  Page,
  PageHeader,
  SegmentedTabs,
  StaticByto,
  StatusScreen,
  topicLabel,
} from "@/components/KidUI";
import { primaryButtonClass } from "@/components/ui/button";
import { PathCard } from "@/components/PathCard";
import { useByto } from "@/lib/byto-context";
import type { CourseTopic } from "@/lib/types";

const TOPIC_OPTIONS: (CourseTopic | "All")[] = [
  "All",
  "Problem Solving",
  "HCI & Design",
  "Coding",
];

export default function ExplorePage() {
  const { courses, isLoading, error, refreshAll, progress } = useByto();
  const [selectedTopic, setSelectedTopic] = useState<CourseTopic | "All">(
    "All"
  );

  const filteredCourses = courses.filter(
    (course) => selectedTopic === "All" || course.topic === selectedTopic
  );

  if (isLoading) {
    return <StatusScreen title="Loading paths..." />;
  }

  if (error) {
    return (
      <StatusScreen title="Not loaded yet" text={error} pose="pointing">
        <button type="button" onClick={() => refreshAll()} className={primaryButtonClass}>
          Try again
        </button>
      </StatusScreen>
    );
  }

  return (
    <Page>
      <PageHeader
        title="Pick a path"
        lead="Short lessons. Big ideas."
        art={<StaticByto pose="hi" flip className="h-28 w-auto sm:h-36" />}
      />

      <SegmentedTabs
        label="Filter paths"
        value={selectedTopic}
        onChange={setSelectedTopic}
        options={TOPIC_OPTIONS.map((topic) => ({
          id: topic,
          label: topic === "All" ? "All paths" : topicLabel(topic),
        }))}
      />

      {filteredCourses.length === 0 ? (
        <StatusScreen title="No paths here yet">
          <button
            type="button"
            onClick={() => setSelectedTopic("All")}
            className={primaryButtonClass}
          >
            Show all paths
          </button>
        </StatusScreen>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {filteredCourses.map((course) => {
            const allLessons = course.modules.flatMap((m) => m.lessons);
            const completedCount = allLessons.filter((l) =>
              progress.some(
                (p) => p.lessonId === l.id && p.status === "completed"
              )
            ).length;

            return (
              <PathCard
                key={course.id}
                href={`/courses/${course.slug}`}
                topic={course.topic}
                title={course.title}
                action={completedCount > 0 ? "Keep Going" : "Open Path"}
                note={`${completedCount} of ${allLessons.length} lessons`}
              />
            );
          })}
        </div>
      )}
    </Page>
  );
}
