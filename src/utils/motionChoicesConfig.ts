import { animate, stagger } from "animejs";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function runPanelEnter(
  el: HTMLElement,
  direction: "next" | "prev",
  reduced: boolean,
) {
  if (reduced) {
    el.style.opacity = "1";
    el.style.transform = "translateX(0px)";
    return Promise.resolve();
  }
  const from = direction === "next" ? 56 : -56;
  return animate(el, {
    opacity: [0, 1],
    x: [from, 0],
    duration: 520,
    ease: "outExpo",
  }).then();
}

export function runPanelExit(
  el: HTMLElement,
  direction: "next" | "prev",
  reduced: boolean,
) {
  if (reduced) return Promise.resolve();
  const to = direction === "next" ? -48 : 48;
  return animate(el, {
    opacity: [1, 0],
    x: [0, to],
    duration: 320,
    ease: "inCubic",
  }).then();
}

export function runChoicesStagger(container: HTMLElement, reduced: boolean) {
  const cards = container.querySelectorAll<HTMLElement>("[data-ea-choice]");
  if (reduced || cards.length === 0) return Promise.resolve();
  return animate(cards, {
    opacity: [0, 1],
    y: [26, 0],
    delay: stagger(48, { from: "center", start: 90 }),
    duration: 420,
    ease: "outExpo",
  }).then();
}
