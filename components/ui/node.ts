/**
 * Round lesson and level stops: ONE circle with a solid bottom edge. No second
 * shadow circle, no offset ring. Callers add the size.
 */
export type NodeState = "current" | "done" | "upcoming";

const base =
  "flex shrink-0 items-center justify-center rounded-full border-b-4 font-extrabold transition-[transform,filter,box-shadow,border-color] duration-150";

const states: Record<NodeState, string> = {
  current: "border-primary-depth bg-primary text-white ring-4 ring-primary/20",
  done: "border-success-depth bg-success text-white hover:brightness-110 hover:ring-4 hover:ring-success/40",
  upcoming: "border-2 border-b-4 border-node-line bg-white text-node-icon hover:border-primary",
};

export function nodeClass(state: NodeState): string {
  return `${base} ${states[state]}`;
}

/** Add to a node that is itself the button. */
export const nodePressClass = "cursor-pointer motion-safe:active:scale-95";
