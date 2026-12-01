# 999 — Square Brackets in Kaplay Text Are Style Tags

**Type**: trap
**Status**: Resolved
**Version**: 0.2.0
**Date**: 2026-12-01
**Area**: engine

---

## Symptoms

The Kaplay scene threw while building the room label:

```text
Error: Styled text error: unclosed tags source
```

---

## Reproduction

Use a room label with square brackets:

```ts
k.text(`${room.sourcePath} [${room.biome}]`, { size: 12 });
```

Kaplay parses `[source]` as an opening style tag and expects `[/source]`.

---

## Root Cause

Kaplay's text component supports inline styles with `[style]text[/style]`. Literal square brackets
are interpreted as markup.

---

## Solution

Use parentheses for biome labels and avoid bracket characters in HUD text:

```ts
k.text(`${room.sourcePath} (${room.biome})`, { size: 12 });
```

The room controls were also changed from `[` / `]` to `Q` / `E` to avoid confusion.

---

## Verification

- Playwright opens the sandbox preview and reports no console errors.
- Room labels and the control hint render correctly.

---

## References

- `src/game-engine/KaplayDungeon.ts`
- `docs/roadmap/v0.2.0/README.md`
