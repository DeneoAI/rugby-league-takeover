import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const code = (p) =>
  fs
    .readFileSync(new URL(p, import.meta.url), "utf8")
    .split("\n")
    .filter((line) => !/^\s*(\/\/|\/\*|\*|\{\/\*)/.test(line))
    .join("\n");

test("desktop has its own way to start a discussion", () => {
  const forum = code("../src/pages/Forum.jsx");

  // The compose FAB is lg:hidden and the mobile sheet is too, so without this
  // a laptop had no visible control at all — the only composer was in the
  // right-hand sidebar about 1000px down the page.
  const btn = forum.match(/<button[^>]*onClick=\{openDiscussionComposer\}[\s\S]{0,400}?<\/button>/)?.[0];
  assert.ok(btn, "no button wired to openDiscussionComposer");
  assert.match(btn, /lg:inline-flex/, "must appear at the lg breakpoint");
  assert.match(btn, /\bhidden\b/, "must be hidden below it, where the FAB takes over");
  assert.match(btn, /New Discussion/);
});

test("exactly one compose affordance per breakpoint", () => {
  const forum = code("../src/pages/Forum.jsx");
  // The FAB owns below-lg; the button owns lg and up. Showing both at once
  // would put two floating compose controls on the same screen.
  assert.match(forum, /forum-compose-fab[^"]*lg:hidden/);
});

test("the composer itself is the scroll target, not the sidebar around it", () => {
  const forum = code("../src/pages/Forum.jsx");
  const fn = forum.match(/const openDiscussionComposer = useCallback\([\s\S]*?\}, \[\]\);/)?.[0];
  assert.ok(fn, "openDiscussionComposer not found");

  // Scrolling to #forum-compose-sidebar landed on the rank card that sits
  // above the composer inside it.
  assert.match(fn, /getElementById\("forum-compose-card"\)/);
  assert.match(fn, /block: "center"/);
  // And put the cursor where the user is meant to type.
  assert.match(fn, /getElementById\("forum-compose-title"\)\?\.focus/);
});

test("the composer exposes the ids the opener scrolls to and focuses", () => {
  const sidebar = code("../src/components/forum/feed/ComposeSidebar.jsx");
  assert.match(sidebar, /id="forum-compose-card"/);
  assert.match(sidebar, /id="forum-compose-title"/);
});
