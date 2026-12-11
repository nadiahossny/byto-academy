import type {
  ChooseDesignConfig,
  CodingBlocksConfig,
  ExerciseConfig,
  ExerciseRecord,
  LessonRecord,
  MatchConceptsConfig,
  MiniProjectConfig,
  MultipleChoiceConfig,
  OrderStepsConfig,
  SpotConfusionConfig,
} from "./types";

/**
 * Sanitize plain text / structured content strings to prevent XSS.
 */
export function sanitizeText(input: unknown, maxLength = 5000): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/[<>]/g, (ch) => (ch === "<" ? "‹" : "›"))
    .trim()
    .slice(0, maxLength);
}

/**
 * Extract a valid 11-character YouTube video ID from a URL.
 */
export function extractYouTubeId(url: string): string | null {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube(?:-nocookie)?\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /^([A-Za-z0-9_-]{11})$/,
  ];
  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match && match[1]) return match[1];
  }
  return null;
}

/**
 * Build a privacy-enhanced YouTube embed URL with autoplay disabled.
 */
export function buildPrivacyEnhancedYouTubeEmbedUrl(
  url: string,
  startSeconds?: number | null,
  endSeconds?: number | null
): string | null {
  const videoId = extractYouTubeId(url);
  if (!videoId) return null;
  const params = new URLSearchParams({
    autoplay: "0",
    rel: "0",
    modestbranding: "1",
  });
  if (typeof startSeconds === "number" && startSeconds > 0) {
    params.set("start", String(Math.floor(startSeconds)));
  }
  if (typeof endSeconds === "number" && endSeconds > 0) {
    params.set("end", String(Math.floor(endSeconds)));
  }
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

export interface PublishValidationResult {
  canPublish: boolean;
  issues: string[];
}

/**
 * Prevent publishing incomplete lessons and report exact actionable issues.
 */
export function validateLessonForPublish(
  lesson: Partial<LessonRecord>,
  exercise?: Partial<ExerciseRecord> | null
): PublishValidationResult {
  const issues: string[] = [];

  if (!lesson.title || lesson.title.trim().length < 4) {
    issues.push("Lesson title is required (at least 4 characters).");
  }
  if (!lesson.summary || lesson.summary.trim().length < 10) {
    issues.push("Lesson summary is required (at least 10 characters).");
  }
  if (!lesson.learningGoal || lesson.learningGoal.trim().length < 10) {
    issues.push(
      "Learning goal is required (explain what the learner will understand or do)."
    );
  }
  if (!lesson.realLifeProblem || lesson.realLifeProblem.trim().length < 15) {
    issues.push(
      "Real-life problem scenario is required (at least 15 characters)."
    );
  }
  if (
    !Array.isArray(lesson.explanationBlocks) ||
    lesson.explanationBlocks.length === 0
  ) {
    issues.push("At least one explanation block is required.");
  } else {
    lesson.explanationBlocks.forEach((b, idx) => {
      if (!b.heading?.trim() || !b.body?.trim()) {
        issues.push(
          `Explanation block #${idx + 1} needs both a heading and body text.`
        );
      }
    });
  }

  if (lesson.videoConfig && lesson.videoConfig.youtubeUrl?.trim()) {
    const vid = extractYouTubeId(lesson.videoConfig.youtubeUrl);
    if (!vid) {
      issues.push(
        "Optional video URL is invalid. Provide a valid YouTube link or leave it empty."
      );
    }
    if (
      !lesson.videoConfig.writtenAlternative ||
      lesson.videoConfig.writtenAlternative.trim().length < 10
    ) {
      issues.push(
        "A written alternative summary is required whenever a YouTube video is attached."
      );
    }
  }

  if (lesson.requiresReflection !== false) {
    if (!lesson.reflectionPrompt || lesson.reflectionPrompt.trim().length < 10) {
      issues.push(
        "Reflection prompt is required so learners connect the lesson to people's needs."
      );
    }
  }

  if (!lesson.nextStepNote || lesson.nextStepNote.trim().length < 8) {
    issues.push("Next step note is required.");
  }

  if (lesson.requiresExercise !== false) {
    if (!exercise) {
      issues.push("A practical exercise is required before publishing.");
    } else {
      if (!exercise.title || exercise.title.trim().length < 4) {
        issues.push("Exercise title is required.");
      }
      if (!exercise.instructions || exercise.instructions.trim().length < 10) {
        issues.push("Exercise instructions are required.");
      }
      if (
        !exercise.explanationOnComplete ||
        exercise.explanationOnComplete.trim().length < 10
      ) {
        issues.push(
          "Exercise completion explanation (feedback) is required."
        );
      }
      const cfg = exercise.config as ExerciseConfig | undefined;
      if (!cfg) {
        issues.push("Exercise configuration is missing.");
      } else if (exercise.type === "multiple_choice") {
        const mc = cfg as MultipleChoiceConfig;
        if (!Array.isArray(mc.options) || mc.options.length < 2) {
          issues.push("Multiple choice exercise needs at least 2 options.");
        } else if (!mc.options.some((o) => o.isCorrect)) {
          issues.push(
            "Multiple choice exercise must have at least one correct option marked."
          );
        }
      } else if (exercise.type === "order_steps") {
        const os = cfg as OrderStepsConfig;
        if (!Array.isArray(os.steps) || os.steps.length < 2) {
          issues.push("Order steps exercise needs at least 2 steps.");
        }
      } else if (exercise.type === "match_concepts") {
        const mc = cfg as MatchConceptsConfig;
        if (!Array.isArray(mc.pairs) || mc.pairs.length < 2) {
          issues.push("Match concepts exercise needs at least 2 pairs.");
        }
      } else if (exercise.type === "spot_confusion") {
        const sc = cfg as SpotConfusionConfig;
        if (
          !Array.isArray(sc.hotspots) ||
          sc.hotspots.length < 2 ||
          !sc.hotspots.some((h) => h.isConfusing)
        ) {
          issues.push(
            "Spot confusion exercise needs at least 2 interface parts and 1 marked as confusing."
          );
        }
      } else if (exercise.type === "choose_design") {
        const cd = cfg as ChooseDesignConfig;
        if (
          !Array.isArray(cd.options) ||
          cd.options.length < 2 ||
          !cd.options.some((o) => o.isBestChoice)
        ) {
          issues.push(
            "Choose design exercise needs at least 2 designs and 1 marked as the best choice."
          );
        }
      } else if (exercise.type === "coding_blocks") {
        const cb = cfg as CodingBlocksConfig;
        if (
          !Array.isArray(cb.availableBlocks) ||
          cb.availableBlocks.length === 0 ||
          !Array.isArray(cb.correctSequenceIds) ||
          cb.correctSequenceIds.length === 0
        ) {
          issues.push(
            "Coding blocks exercise needs available instruction blocks and a target sequence."
          );
        }
      } else if (exercise.type === "mini_project") {
        const mp = cfg as MiniProjectConfig;
        if (
          !Array.isArray(mp.checklistTasks) ||
          mp.checklistTasks.length === 0
        ) {
          issues.push("Mini-project exercise needs at least 1 checklist task.");
        }
      }
    }
  }

  return {
    canPublish: issues.length === 0,
    issues,
  };
}

export interface ExerciseEvaluationResult {
  isCorrect: boolean;
  feedback: string;
  details?: Record<string, string>;
  outputLines?: string[];
}

/**
 * Deterministic, safe evaluator for all 7 exercise types.
 * Never executes arbitrary learner code on the server.
 */
export function evaluateExerciseSubmission(
  exercise: ExerciseRecord,
  submission: Record<string, unknown>
): ExerciseEvaluationResult {
  const type = exercise.type;
  const cfg = exercise.config;

  if (type === "multiple_choice") {
    const mc = cfg as MultipleChoiceConfig;
    const selectedId = String(submission.selectedOptionId ?? "");
    const chosen = mc.options.find((o) => o.id === selectedId);
    if (!chosen) {
      return {
        isCorrect: false,
        feedback: "Please select one of the answer choices first.",
      };
    }
    return {
      isCorrect: chosen.isCorrect,
      feedback: chosen.feedback || exercise.explanationOnComplete,
    };
  }

  if (type === "order_steps") {
    const os = cfg as OrderStepsConfig;
    const orderedIds = Array.isArray(submission.orderedIds)
      ? submission.orderedIds.map(String)
      : [];
    const expectedIds = [...os.steps]
      .sort((a, b) => a.correctPosition - b.correctPosition)
      .map((s) => s.id);

    if (orderedIds.length !== expectedIds.length) {
      return {
        isCorrect: false,
        feedback: "Please include all steps in your sequence.",
      };
    }

    const firstMismatchIdx = expectedIds.findIndex(
      (id, idx) => orderedIds[idx] !== id
    );
    if (firstMismatchIdx === -1) {
      return {
        isCorrect: true,
        feedback: exercise.explanationOnComplete,
      };
    }

    const expectedStep = os.steps.find(
      (s) => s.id === expectedIds[firstMismatchIdx]
    );
    return {
      isCorrect: false,
      feedback: `Look closely at Step ${firstMismatchIdx + 1}: ${
        expectedStep?.whyPosition ??
        "Think about what needs to happen before you start building."
      }`,
    };
  }

  if (type === "match_concepts") {
    const mc = cfg as MatchConceptsConfig;
    const matches = (submission.matches ?? {}) as Record<string, string>;
    let allCorrect = true;
    let firstHint = "";

    for (const pair of mc.pairs) {
      if (matches[pair.id] !== pair.id) {
        allCorrect = false;
        if (!firstHint) {
          firstHint = `Check "${pair.concept}": ${pair.explanation}`;
        }
      }
    }

    return {
      isCorrect: allCorrect,
      feedback: allCorrect ? exercise.explanationOnComplete : firstHint,
    };
  }

  if (type === "spot_confusion") {
    const sc = cfg as SpotConfusionConfig;
    const hotspotId = String(submission.hotspotId ?? "");
    const spot = sc.hotspots.find((h) => h.id === hotspotId);
    if (!spot) {
      return {
        isCorrect: false,
        feedback: "Select the part of the screen that looks confusing to a user.",
      };
    }
    return {
      isCorrect: spot.isConfusing,
      feedback: spot.feedback,
    };
  }

  if (type === "choose_design") {
    const cd = cfg as ChooseDesignConfig;
    const optionId = String(submission.optionId ?? "");
    const reasonId = String(submission.reasonId ?? "");
    const explanationText = sanitizeText(submission.explanationText ?? "", 500);
    const chosenDesign = cd.options.find((o) => o.id === optionId);
    const chosenReason = cd.reasons.find((r) => r.id === reasonId);

    if (!chosenDesign) {
      return {
        isCorrect: false,
        feedback: "Pick one of the design options first.",
      };
    }
    if (!chosenDesign.isBestChoice) {
      return {
        isCorrect: false,
        feedback: chosenDesign.feedback,
      };
    }
    if (chosenReason && !chosenReason.isThoughtful) {
      return {
        isCorrect: false,
        feedback:
          "You picked a great solution! Now look again at the reason. Choose the explanation that focuses on what helps the people using it.",
      };
    }
    if (!chosenReason && explanationText.length < 10) {
      return {
        isCorrect: false,
        feedback:
          "Great design choice! Please also select or write why this option helps people best.",
      };
    }
    return {
      isCorrect: true,
      feedback: `${chosenDesign.feedback} ${exercise.explanationOnComplete}`,
    };
  }

  if (type === "coding_blocks") {
    const cb = cfg as CodingBlocksConfig;
    const sequenceIds = Array.isArray(submission.sequenceIds)
      ? submission.sequenceIds.map(String)
      : [];

    if (sequenceIds.length === 0) {
      return {
        isCorrect: false,
        feedback:
          "Add instruction blocks to your program before running it.",
        outputLines: ["[Program is empty. Add blocks to start!]"],
      };
    }

    // Simulate the constrained instruction playground safely
    const outputLines: string[] = [];
    for (const blockId of sequenceIds) {
      const block = cb.availableBlocks.find((b) => b.id === blockId);
      if (block) {
        outputLines.push(`▶ ${block.effectDescription}`);
      }
    }

    const expected = cb.correctSequenceIds;
    const isExactMatch =
      sequenceIds.length === expected.length &&
      sequenceIds.every((id, idx) => id === expected[idx]);

    if (isExactMatch) {
      return {
        isCorrect: true,
        feedback: exercise.explanationOnComplete,
        outputLines: cb.expectedOutputLines,
      };
    }

    // Provide specific step feedback
    for (let i = 0; i < Math.max(sequenceIds.length, expected.length); i++) {
      if (sequenceIds[i] !== expected[i]) {
        const expectedBlock = cb.availableBlocks.find(
          (b) => b.id === expected[i]
        );
        const customHint =
          (sequenceIds[i] && cb.stepFeedback?.[sequenceIds[i]]) ||
          `At step ${i + 1}, check if "${
            expectedBlock?.label ?? "another instruction"
          }" should go here so the computer follows the right order.`;
        return {
          isCorrect: false,
          feedback: customHint,
          outputLines,
        };
      }
    }

    return {
      isCorrect: false,
      feedback: exercise.hint || "Check the order of your instruction blocks.",
      outputLines,
    };
  }

  if (type === "mini_project") {
    const mp = cfg as MiniProjectConfig;
    const checkedIds = Array.isArray(submission.checkedTasks)
      ? submission.checkedTasks.map(String)
      : [];
    const selectedChoices = (submission.selectedChoices ?? {}) as Record<
      string,
      string
    >;

    const allTasksChecked = mp.checklistTasks.every((t) =>
      checkedIds.includes(t.id)
    );
    if (!allTasksChecked) {
      return {
        isCorrect: false,
        feedback:
          "Complete all steps in the mini-project checklist so every part of your design is tested.",
      };
    }

    for (const choiceGroup of mp.designChoices) {
      const pickedId = selectedChoices[choiceGroup.id];
      const pickedOpt = choiceGroup.options.find((o) => o.id === pickedId);
      if (!pickedOpt) {
        return {
          isCorrect: false,
          feedback: `Please choose a label for "${choiceGroup.areaLabel}".`,
        };
      }
      if (!pickedOpt.isClear) {
        return {
          isCorrect: false,
          feedback: `In "${choiceGroup.areaLabel}": ${pickedOpt.feedback}`,
        };
      }
    }

    return {
      isCorrect: true,
      feedback: exercise.explanationOnComplete,
    };
  }

  return {
    isCorrect: false,
    feedback: "Unsupported exercise type.",
  };
}
