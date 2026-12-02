import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { LessonPath, type UnitData } from "@/components/learn/lesson-path";
import { ACTIVE_LESSON_ATTR, scrollToActiveLesson } from "@/lib/scroll-to-active";

const unit: UnitData = {
  id: "u1",
  title: "Greetings",
  description: "Say hello",
  lessons: [
    { id: "l1", title: "Hello", completed: true },
    { id: "l2", title: "Goodbye", completed: false },
    { id: "l3", title: "Please", completed: false },
  ],
};

describe("learn path opens at the next lesson", () => {
  it("marks only the active lesson as the scroll target", () => {
    const html = renderToStaticMarkup(createElement(LessonPath, { unit, unitNumber: 1, activeLessonId: "l2" }));
    expect(html.split(ACTIVE_LESSON_ATTR).length - 1).toBe(1);
    // The marker sits on the same list item as the "Start" lesson.
    const marked = html.slice(html.indexOf(ACTIVE_LESSON_ATTR));
    expect(marked.indexOf("Goodbye")).toBeLessThan(marked.indexOf("Please"));
    expect(marked).not.toContain("Hello");
  });

  it("marks nothing when every lesson is done", () => {
    const done = { ...unit, lessons: unit.lessons.map((l) => ({ ...l, completed: true })) };
    const html = renderToStaticMarkup(createElement(LessonPath, { unit: done, unitNumber: 1, activeLessonId: null }));
    expect(html).not.toContain(ACTIVE_LESSON_ATTR);
  });

  it("centres the active lesson on screen", () => {
    const scrollIntoView = vi.fn();
    const querySelector = vi.fn(() => ({ scrollIntoView }));
    expect(scrollToActiveLesson({ querySelector })).toBe(true);
    expect(querySelector).toHaveBeenCalledWith(`[${ACTIVE_LESSON_ATTR}]`);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "center", behavior: "instant" });
  });

  it("leaves the page where it is when there is no next lesson", () => {
    expect(scrollToActiveLesson({ querySelector: () => null })).toBe(false);
  });
});
