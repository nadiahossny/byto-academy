import { useState } from "react";
import {
  ArrowRight,
  Droplet,
  Droplets,
  Lightbulb,
  Minus,
  Plus,
  Redo2,
  Repeat,
  X,
} from "lucide-react";
import {
  Disclosure,
  SegmentedTabs,
  choiceClass,
} from "@/components/KidUI";
import { iconButtonClass, secondaryButtonClass } from "@/components/ui/button";
import type { LogicQuestLevel, LoopActionType } from "@/lib/logic-quests";

export const MAX_BLOCKS = 4;

const BLOCK_ICON: Record<LoopActionType, typeof ArrowRight> = {
  move_forward: ArrowRight,
  hop_two_tiles: Redo2,
  water_plant: Droplet,
  smart_sensor_water: Droplets,
  light_beacon: Lightbulb,
};

export interface LoopConfig {
  startValue: number;
  endValue: number;
  stepValue: number;
  bodyActions: LoopActionType[];
}

/** Build a loop by tapping only: no typing and no dragging. */
export function LoopBuilder({
  quest,
  config,
  onChange,
  activeBlock,
  disabled,
  code,
}: {
  quest: LogicQuestLevel;
  config: LoopConfig;
  onChange: (next: LoopConfig) => void;
  /** Index of the block that is running right now, or -1. */
  activeBlock: number;
  disabled: boolean;
  code: { js: string; python: string };
}) {
  const [codeLang, setCodeLang] = useState<"js" | "python">("js");
  const { startValue, endValue, stepValue, bodyActions } = config;

  return (
    <section
      aria-label="Your loop"
      className="space-y-4 rounded-byto-hero surface p-4 sm:p-6"
    >
      <h2 className="flex items-center gap-2 text-byto-h3 font-extrabold text-byto-ink">
        <Repeat className="h-6 w-6 text-byto-orange-deep" aria-hidden="true" />
        Your loop
      </h2>

      <div className="grid grid-cols-3 gap-2">
        <Stepper
          label="Start"
          value={startValue}
          min={0}
          max={10}
          disabled={disabled}
          onChange={(v) => onChange({ ...config, startValue: v })}
        />
        <Stepper
          label="Stop"
          value={endValue}
          min={1}
          max={12}
          disabled={disabled}
          onChange={(v) => onChange({ ...config, endValue: v })}
        />
        <Stepper
          label="Step"
          value={stepValue}
          min={1}
          max={5}
          disabled={disabled}
          onChange={(v) => onChange({ ...config, stepValue: v })}
        />
      </div>

      <div className="space-y-3 rounded-byto-card border-[1.5px] border-border-accent bg-accent-soft/45 p-4">
        <p className="text-byto-caption font-extrabold text-byto-orange-deep">Do this each round</p>

        {bodyActions.length === 0 ? (
          <p className="rounded-byto-control border-2 border-dashed border-byto-edge py-3 text-center text-byto-body font-bold text-byto-ink-soft">
            Add a block
          </p>
        ) : (
          <ol className="space-y-2">
            {bodyActions.map((id, idx) => {
              const label = quest.allowedActions.find((a) => a.id === id)?.label ?? id;
              const Icon = BLOCK_ICON[id];
              return (
                <li key={`${id}-${idx}`} className="animate-byto-pop">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      onChange({ ...config, bodyActions: bodyActions.filter((_, i) => i !== idx) })
                    }
                    aria-label={`Remove ${label}, block ${idx + 1}`}
                    className={`flex min-h-[56px] w-full items-center gap-3 px-4 text-left text-byto-body font-extrabold text-byto-ink disabled:cursor-default ${
                      activeBlock === idx
                        ? "rounded-byto-card border-2 border-byto-orange-deep bg-byto-sunny shadow-[0_3px_0_0_var(--color-warm-orange)]"
                        : choiceClass(false)
                    }`}
                  >
                    <Icon
                      className={`h-6 w-6 shrink-0 ${
                        activeBlock === idx ? "text-byto-orange-deep" : "text-byto-blue"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="flex-1">{label}</span>
                    <X className="h-5 w-5 text-byto-ink-soft" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ol>
        )}

        <div role="group" aria-label="Add a block" className="flex flex-wrap gap-3 pb-1">
          {quest.allowedActions.map((action) => (
              <button
                key={action.id}
                type="button"
                disabled={disabled || bodyActions.length >= MAX_BLOCKS}
                onClick={() => onChange({ ...config, bodyActions: [...bodyActions, action.id] })}
                aria-label={`Add ${action.label}`}
                className={secondaryButtonClass}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {action.label}
              </button>
          ))}
        </div>
      </div>

      <Disclosure summary="See real code">
        <div className="space-y-3">
          <SegmentedTabs
            className="bg-white"
            label="Code language"
            value={codeLang}
            onChange={setCodeLang}
            options={[
              { id: "js", label: "JavaScript" },
              { id: "python", label: "Python" },
            ]}
          />
          <pre
            dir="ltr"
            className="overflow-x-auto rounded-byto-control bg-white p-4 font-mono text-byto-caption text-byto-ink"
          >
            {code[codeLang]}
          </pre>
        </div>
      </Disclosure>
    </section>
  );
}

/** A number with big + and − buttons, stacked so three fit side by side on a phone. */
function Stepper({
  label,
  value,
  min,
  max,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  disabled: boolean;
  onChange: (v: number) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-col items-center gap-2 rounded-byto-card surface border-t-4 border-t-byto-orange px-1.5 py-2.5 sm:py-3"
    >
      <span className="rounded-full bg-byto-sunny px-2.5 py-0.5 text-byto-caption font-extrabold text-byto-ink">
        {label}
      </span>
      <button
        type="button"
        aria-label={`${label} up`}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
        className={iconButtonClass}
      >
        <Plus className="h-5 w-5" aria-hidden="true" />
      </button>
      <output
        aria-live="polite"
        key={value}
        className="animate-byto-pop text-byto-number font-extrabold text-byto-ink"
      >
        {value}
      </output>
      <button
        type="button"
        aria-label={`${label} down`}
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
        className={iconButtonClass}
      >
        <Minus className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
