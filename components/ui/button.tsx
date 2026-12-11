import type { ButtonHTMLAttributes } from "react";

/**
 * The only button styles in the app. One height (44px), one shape, one pressable
 * bottom edge. Never restyle a button on a page: pick a variant.
 *
 * Use <Button> for real buttons, and the class strings for <Link> and <summary>.
 */
const base =
  "inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[14px] border-b-4 px-5 text-byto-body font-extrabold leading-none shadow-none transition-[background-color,color,border-color,transform] duration-150 motion-safe:active:scale-95 disabled:pointer-events-none disabled:opacity-50";

const outlined = "border-2 border-b-4";

const variants = {
  /** The one main action of a screen. */
  primary: "border-primary-depth bg-primary text-white hover:bg-primary-hover",
  /** Every other action. Also the "on" look for toggles (aria-pressed). */
  secondary: `${outlined} border-primary bg-white text-primary hover:bg-primary hover:text-white aria-pressed:bg-primary aria-pressed:text-white`,
  /** Warm: saving, sparks, streaks. */
  accent: `${outlined} border-accent bg-accent-soft text-ink hover:bg-accent-active aria-pressed:border-accent aria-pressed:bg-accent-active aria-pressed:text-ink`,
};

export type ButtonVariant = keyof typeof variants;

export function buttonClass(variant: ButtonVariant = "primary"): string {
  return `${base} ${variants[variant]}`;
}

export const primaryButtonClass = buttonClass("primary");
export const secondaryButtonClass = buttonClass("secondary");
export const accentButtonClass = buttonClass("accent");

/** Square secondary button for a single icon. Give it an aria-label. */
export const iconButtonClass = `${secondaryButtonClass} w-11 !px-0`;

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button type={type} className={`${buttonClass(variant)} ${className}`} {...props} />;
}
