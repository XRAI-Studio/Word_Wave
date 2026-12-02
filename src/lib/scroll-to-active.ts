// The learn path is one long page of every lesson in the course. Coming back to it
// (after finishing a lesson, or from the tab bar) used to land at the very top, so the
// learner had to scroll down past everything already done to find what comes next.
// Once the path has rendered, bring the suggested next lesson -- the one marked "Start"
// -- to the middle of the screen instead.

export const ACTIVE_LESSON_ATTR = "data-active-lesson";

type Scrollable = { scrollIntoView(options?: ScrollIntoViewOptions): void };
type Finder = { querySelector(selector: string): Scrollable | null };

/**
 * Scrolls the active lesson into the middle of the viewport. Returns whether it found one:
 * with every lesson done there is no next lesson, and the page stays where it is.
 */
export function scrollToActiveLesson(root: Finder): boolean {
  const el = root.querySelector(`[${ACTIVE_LESSON_ATTR}]`);
  if (!el) return false;
  // "instant", not "smooth": the page has only just appeared, so a long animated glide
  // down the path would be slow to watch and could make some learners motion-sick.
  el.scrollIntoView({ block: "center", behavior: "instant" });
  return true;
}
