import assert from "node:assert/strict";
import test from "node:test";
import { parseGithubCalendar } from "../lib/github-calendar.ts";

const cell = (date, id, level) => `<td class="ContributionCalendar-day" data-date="${date}" data-level="${level}" id="${id}"></td>`;
const label = (id, text) => `<tool-tip for="${id}">${text}</tool-tip>`;
const table = cells => `<table><tbody><tr>${cells}</tr></tbody></table>`;

test("GitHub calendar preserves dated levels and counts, sorted across weekdays", () => {
  const html = table(cell("2026-12-05", "day-2", 4) + cell("2026-12-04", "day-1", 0)) +
    label("day-1", "No contributions on December 4th.") + label("day-2", "1,050 contributions on December 5th.");
  assert.deepEqual(parseGithubCalendar(html), { days: [
    { date: "2026-12-04", count: 0, level: 0 }, { date: "2026-12-05", count: 1050, level: 4 },
  ], total: 1050 });
});

test("a missing or unexpected calendar does not fabricate activity", () => {
  assert.equal(parseGithubCalendar("<p>Not found</p>"), null);
  assert.equal(parseGithubCalendar(table(cell("2026-12-05", "day-1", 1))), null);
  assert.equal(parseGithubCalendar(table(cell("2026-12-05", "day-1", 1) + cell("2026-12-05", "day-2", 1)) +
    label("day-1", "1 contribution") + label("day-2", "1 contribution")), null);
});
