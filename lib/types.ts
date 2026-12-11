export type AgeBand = "8-10" | "11-14";
export type CourseAgeBand = "8-10" | "11-14" | "8-14";
export type CourseTopic = "Problem Solving" | "HCI & Design" | "Coding";
export type CourseDifficulty = "Beginner" | "Guided";
export type ContentStatus = "draft" | "published" | "archived";
export type ResourceType = "explanation" | "video" | "exercise" | "tinkering";
export type LearnerSatisfaction = "confident" | "practicing" | "needs_help";

export type ExerciseType =
  | "multiple_choice"
  | "order_steps"
  | "match_concepts"
  | "spot_confusion"
  | "choose_design"
  | "coding_blocks"
  | "mini_project";

export type LearningLoopStage =
  | "notice"
  | "understand"
  | "design"
  | "build"
  | "test";

export interface ExplanationBlock {
  id: string;
  heading: string;
  body: string;
  loopStage?: LearningLoopStage;
  exampleBox?: string;
  bytoTip?: string;
}

export interface VideoConfig {
  localVideoPath?: string;
  posterImagePath?: string;
  youtubeUrl?: string;
  title: string;
  description: string;
  language: string;
  ageSuitability: CourseAgeBand;
  startSeconds?: number | null;
  endSeconds?: number | null;
  writtenAlternative: string;
  creatorName?: string;
}

export interface SimpleAskOption {
  id: string;
  text: string;
  feedback: string;
  isHelpful: boolean;
}

export interface SimpleAskConfig {
  question: string;
  options: SimpleAskOption[];
  encouragement: string;
  bonusExample: string;
}

// Exercise configurations for each of the 7 supported exercise types
export interface MultipleChoiceOption {
  id: string;
  text: string;
  feedback: string;
  isCorrect: boolean;
}

export interface MultipleChoiceConfig {
  question: string;
  scenario?: string;
  options: MultipleChoiceOption[];
}

export interface OrderStepItem {
  id: string;
  text: string;
  correctPosition: number; // 0-indexed
  whyPosition: string;
}

export interface OrderStepsConfig {
  scenario: string;
  steps: OrderStepItem[];
}

export interface MatchPairItem {
  id: string;
  concept: string;
  example: string;
  explanation: string;
}

export interface MatchConceptsConfig {
  prompt: string;
  pairs: MatchPairItem[];
}

export interface InterfaceHotspot {
  id: string;
  label: string;
  elementType: "button" | "heading" | "notice" | "input";
  displayContent: string;
  subtext?: string;
  isConfusing: boolean;
  feedback: string;
  improvedVersion?: string;
}

export interface SpotConfusionConfig {
  scenario: string;
  interfaceTitle: string;
  hotspots: InterfaceHotspot[];
}

export interface DesignOption {
  id: string;
  title: string;
  badge: string;
  summary: string;
  details: string[];
  isBestChoice: boolean;
  feedback: string;
}

export interface ChooseDesignConfig {
  scenario: string;
  personNeed: string;
  options: DesignOption[];
  reasons: {
    id: string;
    text: string;
    isThoughtful: boolean;
  }[];
}

export interface CodingInstructionBlock {
  id: string;
  code: string;
  label: string;
  category: "command" | "loop" | "condition";
  effectDescription: string;
}

export interface CodingBlocksConfig {
  scenario: string;
  goalDescription: string;
  availableBlocks: CodingInstructionBlock[];
  correctSequenceIds: string[];
  initialStateDescription: string;
  expectedOutputLines: string[];
  stepFeedback: Record<string, string>;
}

export interface MiniProjectTask {
  id: string;
  label: string;
  detail: string;
}

export interface MiniProjectChoice {
  id: string;
  areaLabel: string;
  options: {
    id: string;
    text: string;
    isClear: boolean;
    feedback: string;
  }[];
}

export interface MiniProjectConfig {
  projectTitle: string;
  scenario: string;
  whoNeedsIt: string;
  checklistTasks: MiniProjectTask[];
  designChoices: MiniProjectChoice[];
}

export type ExerciseConfig =
  | MultipleChoiceConfig
  | OrderStepsConfig
  | MatchConceptsConfig
  | SpotConfusionConfig
  | ChooseDesignConfig
  | CodingBlocksConfig
  | MiniProjectConfig;

export interface ExerciseRecord {
  id: string;
  lessonId: string;
  type: ExerciseType;
  title: string;
  instructions: string;
  hint: string;
  config: ExerciseConfig;
  explanationOnComplete: string;
  badgeIdOnComplete: string | null;
  updatedAt: string;
}

export interface LessonRecord {
  id: string;
  moduleId: string;
  courseId: string;
  slug: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
  isSample: boolean;
  orderIndex: number;
  learningGoal: string;
  realLifeProblem: string;
  problemCharacter: string;
  explanationBlocks: ExplanationBlock[];
  videoConfig: VideoConfig | null;
  simpleAsk?: SimpleAskConfig | null;
  reflectionPrompt: string;
  reflectionMinLength: number;
  reflectionChips?: string[];
  storyboardImagePath?: string;
  conceptImagePath?: string;
  nextStepNote: string;
  requiresExercise: boolean;
  requiresReflection: boolean;
  status: ContentStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
  exercise?: ExerciseRecord | null;
}

export interface ModuleRecord {
  id: string;
  courseId: string;
  title: string;
  summary: string;
  orderIndex: number;
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
  lessons: LessonRecord[];
}

export interface CourseRecord {
  id: string;
  slug: string;
  title: string;
  purpose: string;
  description: string;
  topic: CourseTopic;
  ageBand: CourseAgeBand;
  difficulty: CourseDifficulty;
  estimatedMinutes: number;
  prerequisitesText: string;
  prerequisiteCourseId: string | null;
  learningOutcomes: string[];
  certificateTitle?: string;
  coverImage: string;
  orderIndex: number;
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
  modules: ModuleRecord[];
}

export interface ResourceRecord {
  id: string;
  slug: string;
  title: string;
  description: string;
  type: ResourceType;
  topic: CourseTopic;
  ageBand: CourseAgeBand;
  contentText: string;
  youtubeUrl: string;
  localVideoPath?: string;
  youtubeStart: number | null;
  youtubeEnd: number | null;
  language: string;
  writtenAlternative: string;
  relatedLessonSlug: string;
  creatorName?: string;
  externalUrl?: string;
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BadgeRecord {
  id: string;
  slug: string;
  title: string;
  description: string;
  reasonTemplate: string;
  iconName: string;
  category: string;
}

export interface EarnedBadgeRecord {
  id: string;
  userId: string;
  badgeId: string;
  awardedReason: string;
  lessonId: string | null;
  awardedAt: string;
  badge: BadgeRecord;
}

export interface CourseCertificateRecord {
  id: string;
  userId: string;
  courseId: string;
  certificateCode: string;
  learnerName: string;
  courseTitle: string;
  certificateTitle: string;
  skills: string[];
  issuedAt: string;
}

export interface LessonProgressRecord {
  id: string;
  userId: string;
  lessonId: string;
  courseId: string;
  status: "in_progress" | "completed";
  exercisePassed: boolean;
  reflectionText: string;
  simpleAskAnswer?: string;
  /** null means the learner skipped the check-in. */
  satisfactionRating?: LearnerSatisfaction | null;
  projectChecklist: string[];
  completedVersion: number;
  stars?: number;
  completedAt: string | null;
  updatedAt: string;
}

export interface LogicQuestProgressRecord {
  id: string;
  userId: string;
  questId: string;
  stars: number;
  bestSteps: number;
  codeSnapshot: string;
  completedAt: string;
}

export interface UserRecord {
  id: string;
  email: string;
  nickname: string;
  avatar: string;
  ageBand: AgeBand;
  currentCourseId: string | null;
  currentLessonId: string | null;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  isAdmin: boolean;
  emailVerified: boolean;
  newsletterOptIn: boolean;
  allowExternalVideos: boolean;
  reducedMotion: boolean;
  locale: "en" | "ar";
  createdAt: string;
  updatedAt: string;
}

export interface SessionData {
  user: UserRecord;
}

export interface LessonFeedbackRecord {
  id: string;
  userId: string;
  learnerName: string;
  lessonId: string;
  lessonTitle: string;
  sentimentRating: LearnerSatisfaction | null;
  reflectionNote: string;
  sparksEarned: number;
  createdAt: string;
}

export interface AdminAnalyticsSummary {
  totalUsers: number;
  totalLessonCompletions: number;
  totalExerciseAttempts: number;
  overallPassRate: number;
  totalCertificatesIssued: number;
  /** null until at least one check-in has been answered. */
  overallSatisfactionRate: number | null;
  lessonStats: {
    lessonId: string;
    lessonTitle: string;
    courseTitle: string;
    status: ContentStatus;
    completions: number;
    attempts: number;
    correctAttempts: number;
    confidentCount: number;
    practicingCount: number;
    needsHelpCount: number;
  }[];
  recentFeedback?: LessonFeedbackRecord[];
}
