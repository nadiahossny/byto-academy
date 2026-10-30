"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { computeCourseProgress, type ViewId } from "@/lib/data";
import { useAcademy } from "@/lib/store";
import { Badge, Button, Card, ProgressBar } from "../ui";

const DEMO_THEMES = {
  bytoBlue: {
    name: "Sky & White",
    bg: "#EEF6FF",
    card: "#FFFFFF",
    border: "#DCEBFA",
    ink: "#12263A",
    btnBg: "#1D8FE1",
    btnText: "#FFFFFF",
    badgeBg: "#EAF4FF",
    badgeText: "#1570EF",
  },
  royalNavy: {
    name: "Royal Breeze",
    bg: "#EBF3FA",
    card: "#FFFFFF",
    border: "#CBE0F5",
    ink: "#0B3B8C",
    btnBg: "#0B3B8C",
    btnText: "#FFFFFF",
    badgeBg: "#E0F2FE",
    badgeText: "#0369A1",
  },
  amberCore: {
    name: "Sunny Amber",
    bg: "#FFFBEB",
    card: "#FFFFFF",
    border: "#FDE68A",
    ink: "#12263A",
    btnBg: "#F59E0B",
    btnText: "#FFFFFF",
    badgeBg: "#FEF3C7",
    badgeText: "#B45309",
  },
} as const;

export function HomeView({ onNavigate }: { onNavigate: (v: ViewId) => void }) {
  const { data, selectCourseAndLesson } = useAcademy();
  const {
    user,
    weeklyActivity,
    courses,
    challenges,
    completedChallenges,
    certificates,
  } = data;

  // Interactive Live Product Demo state
  const [paddingPx, setPaddingPx] = useState<12 | 18 | 24>(18);
  const [radiusPx, setRadiusPx] = useState<12 | 18 | 24>(18);
  const [layoutMode, setLayoutMode] = useState<"column" | "row">("row");
  const [themeKey, setThemeKey] = useState<keyof typeof DEMO_THEMES>("bytoBlue");
  const [appTitle, setAppTitle] = useState("Byto Space Garden");
  const [waterCount, setWaterCount] = useState(3);

  const activeTheme = DEMO_THEMES[themeKey];

  // Dynamic real totals across the academy
  const allLessons = courses.flatMap((c) => c.modules.flatMap((m) => m.lessons));
  const completedLessonCount = allLessons.filter((l) => l.done).length;
  const activeCourse =
    courses.find((c) => c.id === data.activeCourseId) ?? courses[0];
  const activeProgress = activeCourse
    ? computeCourseProgress(activeCourse)
    : { completedLessons: 0, totalLessons: 0, percent: 0 };

  const totalWeek = weeklyActivity.reduce((s, d) => s + d.hours, 0);
  const peak = Math.max(...weeklyActivity.map((d) => d.hours), 1);

  const generatedCss = `.garden-card {
  background: ${activeTheme.card};
  color: ${activeTheme.ink};
  border-radius: ${radiusPx}px;
  padding: ${paddingPx}px;
  display: flex;
  flex-direction: ${layoutMode};
  justify-content: space-between;
  align-items: ${layoutMode === "row" ? "center" : "flex-start"};
  gap: 14px;
  box-shadow: 0 8px 24px rgba(15, 41, 66, 0.06);
}`;

  return (
    <div className="space-y-7">
      {/* ---------- Soft & Welcoming Byto Hero Card ---------- */}
      <section className="byto-card overflow-hidden bg-gradient-to-br from-white via-white to-[#EEF6FF] p-6 sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="ochre">Day {user.streakDays} Streak</Badge>
              <Badge tone="terracotta">{user.announcement}</Badge>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#12263A] sm:text-4xl">
              Welcome back, {user.name}!
            </h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-[#5A718A]">
              Every joyful app is made of friendly containers, soft colors,
              clear titles, and inviting buttons. Let&apos;s design and build
              complete user interfaces step by step from A to Z.
            </p>

            {activeCourse && (
              <div className="mt-6 rounded-3xl bg-[#F4F9FE] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#1D8FE1] shadow-2xs">
                    Current Track · Steps {activeCourse.stepLetter}
                  </span>
                  <span className="text-xs font-extrabold text-[#15468F]">
                    {activeProgress.completedLessons}/
                    {activeProgress.totalLessons} Lessons (
                    {activeProgress.percent}%)
                  </span>
                </div>
                <p className="mt-2.5 text-lg font-extrabold text-[#12263A]">
                  {activeCourse.title}
                </p>
                <ProgressBar value={activeProgress.percent} className="mt-3" />
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Button
                    variant="primary"
                    onClick={() => {
                      selectCourseAndLesson(activeCourse.id);
                      onNavigate("learn");
                    }}
                  >
                    Continue Lesson
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => onNavigate("practice")}
                  >
                    Open UI Sandbox
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => onNavigate("courses")}
                  >
                    Browse All Tracks
                  </Button>
                </div>
              </div>
            )}
          </div>

          <div className="mx-auto flex flex-col items-center rounded-3xl bg-white/90 p-7 shadow-sm">
            <div className="relative h-56 w-48">
              <Image
                src="/byto-wave.png"
                alt="Byto, the friendly robot mascot"
                fill
                priority
                sizes="192px"
                className="object-contain"
              />
            </div>
            <span className="mt-3 rounded-full bg-[#EAF4FF] px-4 py-1 text-xs font-extrabold text-[#1D8FE1]">
              Byto · Your Friendly UI Guide
            </span>
          </div>
        </div>
      </section>

      {/* ---------- 4-Column Metric Strip ---------- */}
      <section
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        aria-label="Progress metrics"
      >
        <MetricBox
          badge="Lessons"
          label="Completed Lessons"
          value={`${completedLessonCount} / ${allLessons.length}`}
          sub="Across all A-to-Z tracks"
          badgeStyle="bg-[#EAF4FF] text-[#1570EF]"
        />
        <MetricBox
          badge="Sandbox"
          label="UI Challenges Built"
          value={`${completedChallenges.length} / ${challenges.length}`}
          sub="Verified in Live Sandbox"
          badgeStyle="bg-[#FEF3C7] text-[#B45309]"
        />
        <MetricBox
          badge="Practice"
          label="Hours Learned"
          value={`${user.hoursLearned}h`}
          sub={`Weekly goal: ${user.weeklyGoalHours}h`}
          badgeStyle="bg-[#E0F2FE] text-[#0369A1]"
        />
        <MetricBox
          badge="Awards"
          label="Certificates Earned"
          value={String(certificates.length)}
          sub="Unlocked at 100% completion"
          badgeStyle="bg-[#EEF2FF] text-[#1E40AF]"
        />
      </section>

      {/* ---------- Real Interactive Product Demo: Live App UI Builder ---------- */}
      <section className="byto-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
          <div>
            <Badge tone="ochre">Interactive UI Playground</Badge>
            <h2 className="mt-2 text-xl font-extrabold text-[#12263A] sm:text-2xl">
              Try Shaping a Friendly App Card Right Now
            </h2>
            <p className="mt-1 text-sm text-[#5A718A]">
              Tap the controls below to adjust corner softness, breathing room,
              layout direction, and colors in real time.
            </p>
          </div>
          <Button variant="primary" onClick={() => onNavigate("practice")}>
            Open Full Code Sandbox
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Controls Column */}
          <div className="space-y-4 rounded-3xl bg-[#F4F9FE] p-5 sm:p-6">
            <div>
              <label className="block text-xs font-extrabold text-[#15468F]">
                Card Heading
              </label>
              <input
                type="text"
                value={appTitle}
                onChange={(e) => setAppTitle(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[#DCEBFA] bg-white px-4 py-2.5 text-sm font-bold text-[#12263A] outline-none transition-all focus:border-[#1D8FE1] focus:ring-3 focus:ring-[#1D8FE1]/15"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs font-extrabold text-[#15468F]">
                  Corner Softness
                </p>
                <div className="mt-1.5 flex rounded-2xl bg-[#E6F1FC] p-1">
                  {([12, 18, 24] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setRadiusPx(r)}
                      className={`flex-1 cursor-pointer rounded-xl py-1.5 text-xs font-bold transition-all ${
                        radiusPx === r
                          ? "bg-white text-[#1D8FE1] shadow-2xs"
                          : "text-[#5A718A] hover:text-[#12263A]"
                      }`}
                    >
                      {r}px
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-extrabold text-[#15468F]">
                  Breathing Room
                </p>
                <div className="mt-1.5 flex rounded-2xl bg-[#E6F1FC] p-1">
                  {([12, 18, 24] as const).map((px) => (
                    <button
                      key={px}
                      onClick={() => setPaddingPx(px)}
                      className={`flex-1 cursor-pointer rounded-xl py-1.5 text-xs font-bold transition-all ${
                        paddingPx === px
                          ? "bg-white text-[#1D8FE1] shadow-2xs"
                          : "text-[#5A718A] hover:text-[#12263A]"
                      }`}
                    >
                      {px}px
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-extrabold text-[#15468F]">
                  Flex Layout
                </p>
                <div className="mt-1.5 flex rounded-2xl bg-[#E6F1FC] p-1">
                  {(["row", "column"] as const).map((dir) => (
                    <button
                      key={dir}
                      onClick={() => setLayoutMode(dir)}
                      className={`flex-1 cursor-pointer rounded-xl py-1.5 text-xs font-bold capitalize transition-all ${
                        layoutMode === dir
                          ? "bg-white text-[#1D8FE1] shadow-2xs"
                          : "text-[#5A718A] hover:text-[#12263A]"
                      }`}
                    >
                      {dir}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-extrabold text-[#15468F]">
                Color Theme
              </p>
              <div className="mt-1.5 grid grid-cols-3 gap-2 rounded-2xl bg-[#E6F1FC] p-1.5">
                {(Object.keys(DEMO_THEMES) as (keyof typeof DEMO_THEMES)[]).map(
                  (k) => (
                    <button
                      key={k}
                      onClick={() => setThemeKey(k)}
                      className={`cursor-pointer rounded-xl px-2.5 py-2 text-xs font-bold transition-all ${
                        themeKey === k
                          ? "bg-white text-[#12263A] shadow-2xs"
                          : "text-[#5A718A] hover:text-[#12263A]"
                      }`}
                    >
                      {DEMO_THEMES[k].name}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-extrabold text-[#5A718A]">
                Generated CSS
              </p>
              <pre className="mt-1.5 overflow-x-auto rounded-2xl bg-white p-4 font-mono text-xs leading-5 text-[#12263A] shadow-2xs">
                {generatedCss}
              </pre>
            </div>
          </div>

          {/* Live App Preview Column */}
          <div className="flex flex-col justify-between rounded-3xl bg-[#F4F9FE] p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between pb-3.5">
                <span className="text-xs font-extrabold text-[#15468F]">
                  Live App Screen Preview
                </span>
                <Badge tone="terracotta">Interactive Component</Badge>
              </div>

              {/* Rendered App Frame */}
              <div
                className="rounded-3xl p-6 transition-colors duration-300"
                style={{ backgroundColor: activeTheme.bg }}
              >
                <div
                  style={{
                    backgroundColor: activeTheme.card,
                    color: activeTheme.ink,
                    border: `1px solid ${activeTheme.border}`,
                    borderRadius: `${radiusPx}px`,
                    padding: `${paddingPx}px`,
                    display: "flex",
                    flexDirection: layoutMode,
                    justifyContent: "space-between",
                    alignItems: layoutMode === "row" ? "center" : "flex-start",
                    gap: "14px",
                    boxShadow: "0 10px 26px -6px rgba(15, 41, 66, 0.06)",
                    transition: "all 0.25s ease",
                  }}
                >
                  <div>
                    <span
                      style={{
                        display: "inline-block",
                        backgroundColor: activeTheme.badgeBg,
                        color: activeTheme.badgeText,
                        borderRadius: "999px",
                        padding: "4px 12px",
                        fontSize: "11px",
                        fontWeight: 800,
                      }}
                    >
                      Plant #01 · Sprouting
                    </span>
                    <h4 className="mt-2.5 text-lg font-extrabold">
                      {appTitle || "Untitled App"}
                    </h4>
                    <p className="mt-1 text-sm text-[#5A718A]">
                      Watered{" "}
                      <strong className="text-[#12263A]">{waterCount}</strong>{" "}
                      times this week.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setWaterCount((c) => c + 1)}
                      style={{
                        backgroundColor: activeTheme.btnBg,
                        color: activeTheme.btnText,
                        border: "none",
                        borderRadius: "14px",
                        padding: "10px 18px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      + Water Plant
                    </button>
                    <button
                      type="button"
                      onClick={() => setWaterCount(0)}
                      style={{
                        backgroundColor: activeTheme.bg,
                        color: activeTheme.ink,
                        border: "none",
                        borderRadius: "14px",
                        padding: "10px 14px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-white p-4 text-sm text-[#5A718A] shadow-2xs">
              <p className="font-extrabold text-[#12263A]">Why This Matters</p>
              <p className="mt-1 text-xs leading-relaxed">
                Notice how smooth corners, generous inner padding, and soft
                surface elevation make the card feel calm and inviting to tap.
                Click <strong>+ Water Plant</strong> above to test your live
                widget!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 2-Column Split: Weekly Activity & A-to-Z Course Roadmap ---------- */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-[#12263A]">
                Weekly Learning Activity
              </h2>
              <p className="text-sm text-[#5A718A]">
                Hours practiced over the last 7 days
              </p>
            </div>
            <div className="rounded-2xl bg-[#F4F9FE] px-4 py-2 text-right">
              <p className="text-2xl font-extrabold text-[#1D8FE1]">
                {totalWeek.toFixed(1)}h
              </p>
              <p className="text-[11px] font-bold text-[#5A718A]">
                Goal: {user.weeklyGoalHours}h / wk
              </p>
            </div>
          </div>

          <div className="mt-6 h-60">
            <ResponsiveContainer
              width="100%"
              height="100%"
              initialDimension={{ width: 520, height: 240 }}
            >
              <BarChart
                data={weeklyActivity}
                margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#EDF4FC"
                  strokeDasharray="4 4"
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#5A718A", fontSize: 12, fontWeight: 700 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}h`}
                  tick={{ fill: "#7A90A7", fontSize: 11, fontWeight: 600 }}
                />
                <Tooltip
                  cursor={{ fill: "#F4F9FE", radius: 12 }}
                  content={({ active, payload, label }) =>
                    active && payload?.length ? (
                      <div className="rounded-2xl border border-[#E6F0FA] bg-white px-3.5 py-2.5 text-xs font-bold text-[#12263A] shadow-lg">
                        <p className="text-[#5A718A]">{label}</p>
                        <p className="mt-0.5 text-sm font-extrabold text-[#1D8FE1]">
                          {payload[0].value}h studied
                        </p>
                      </div>
                    ) : null
                  }
                />
                <Bar dataKey="hours" radius={[10, 10, 6, 6]} maxBarSize={42}>
                  {weeklyActivity.map((d) => (
                    <Cell
                      key={d.day}
                      fill={d.hours === peak ? "#F59E0B" : "#1D8FE1"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-6 sm:p-7">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-[#12263A]">
                  A-to-Z Interface Path
                </h2>
                <p className="text-sm text-[#5A718A]">
                  Step-by-step courses from containers to complete apps
                </p>
              </div>
              <Button variant="secondary" onClick={() => onNavigate("courses")}>
                All Courses
              </Button>
            </div>

            <ul className="mt-5 space-y-2.5">
              {courses.map((course) => {
                const prog = computeCourseProgress(course);
                return (
                  <li key={course.id}>
                    <button
                      onClick={() => {
                        selectCourseAndLesson(course.id);
                        onNavigate("learn");
                      }}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl bg-[#F4F9FE] p-3.5 text-left transition-all duration-200 hover:bg-[#EAF4FF]"
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-[#1D8FE1] shadow-2xs">
                          {course.stepLetter}
                        </span>
                        <div>
                          <p className="text-sm font-extrabold text-[#12263A]">
                            {course.title}
                          </p>
                          <p className="text-xs font-medium text-[#5A718A]">
                            {course.tag} · {prog.completedLessons}/
                            {prog.totalLessons} lessons
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#15468F] shadow-2xs">
                        {prog.percent}%
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-6 rounded-2xl bg-[#F4F9FE] p-4">
            <div className="flex items-center justify-between text-xs font-bold text-[#5A718A]">
              <span>Weekly Goal Progress</span>
              <span className="font-extrabold text-[#12263A]">
                {totalWeek.toFixed(1)}h / {user.weeklyGoalHours}h
              </span>
            </div>
            <ProgressBar
              value={Math.min(
                100,
                (totalWeek / Math.max(1, user.weeklyGoalHours)) * 100
              )}
              tone="ochre"
              className="mt-2"
            />
          </div>
        </Card>
      </section>
    </div>
  );
}

function MetricBox({
  badge,
  label,
  value,
  sub,
  badgeStyle,
}: {
  badge: string;
  label: string;
  value: string;
  sub: string;
  badgeStyle: string;
}) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <span
          className={`rounded-full px-3 py-1 text-xs font-extrabold ${badgeStyle}`}
        >
          {badge}
        </span>
      </div>
      <p className="mt-4 text-3xl font-extrabold tracking-tight text-[#12263A]">
        {value}
      </p>
      <p className="mt-1 text-sm font-extrabold text-[#12263A]">{label}</p>
      <p className="mt-0.5 text-xs font-medium text-[#5A718A]">{sub}</p>
    </Card>
  );
}
