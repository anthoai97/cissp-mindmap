---
name: extend-cards
description: Fold CISSP study content (a screenshot or pasted text, such as a practice-question explanation) into the mind map cards in data/. Extends cards that already cover a concept and adds cards for concepts that are missing. Use when the user gives an image or text and asks to add it to the cards, the wiki, or the site.
---

# Extend cards

The site is meant to work as a wiki for every CISSP concept. Each input names several concepts. In a question explanation, the correct answer and every wrong option are all concepts. Make sure each one has a card that explains it well.

Run every script from the repo root.

## 1. List the concepts

Read the input and write down each concept (name and acronym) with the facts the input gives about it. Do not invent the question stem when the input only shows the explanation.

## 2. Find where each concept lives

```sh
node .claude/skills/extend-cards/scripts/find.mjs RTO "Recovery Time Objective" CSPM
```

Search both the acronym and the full name. `TITLE` hits are the cards that own the concept. `text` hits only mention it. Read the owning card's full description in its `data/*.json` file, along with its parent and siblings, before writing anything.

For each concept, pick one outcome:

- **Covered.** The card already says everything in the input. Change nothing.
- **Extend.** The card exists but is missing a fact, example, or distinction. Add lines to its description.
- **Add.** No card owns it. Add a card under the branch where it fits best. Start a new top-level branch only when nothing fits, and give the branch its own description, such as a short list of what each child covers.
- **Generic term.** For a term that only names a group, like "cloud service models", add one line to the card that covers the group instead of a new card.

## 3. Write the descriptions

Follow the style of the existing cards:

- Use plain English, and rewrite in your own words rather than copying the source. Each card must make sense on its own, so expand any other card's acronym on first use: "DRP (Disaster Recovery Plan)".
- Write facts about the concept only: what it is, how it works, examples, and how it differs from nearby concepts. No exam tips, tricks, or answer hints ("On the exam…", "pick…", "know this for the exam"). Turn what the question tests into a plain fact instead. Example: write "Threats such as copying a biometric or guessing a PIN target the confidentiality of authentication devices", not "On the exam, copied biometrics point to…".
- Point out lookalikes the reader could confuse, for example: "Not the same as a cloud broker (see Roles)".
- A card titled with an acronym ends with `Full name: <expansion>.` as its last line.
- Formatting: plain lines, `- ` bullets, and `1. ` items only. No blank lines, markdown, indentation, or `_____`. No two cards in one map can have the same description.
- New node ids are kebab-case and unique within the map file.
- **Accuracy beats the source.** If the input is loose or conflicts with an existing card, write the accurate version and tell the user what you changed and why. Example of the failure: an input said the MTD is the time "before we have to declare a disaster". Taken literally, that clashes with "RTO + WRT must fit within the MTD". The card says instead: "if the asset will be unavailable for longer than the MTD, declare a disaster".

## 4. Apply

Put every change in one file in the scratchpad, then apply it:

```json
{
  "update": [{ "map": "business-continuity-management", "id": "rto", "description": "..." }],
  "add": [
    {
      "map": "cloud",
      "parent": "cloud-security-tools",
      "node": { "id": "cspm", "title": "CSPM", "description": "..." }
    }
  ]
}
```

```sh
node .claude/skills/extend-cards/scripts/apply.mjs <changes.json>
```

`update` replaces the whole description, so include the lines you keep. Leave out `parent` to add a top-level branch. A node may include nested `children`. The script writes nothing if any map or id is wrong, and it prints the topic count before and after.

## 5. Check

1. Run `npm run check`.
2. Preview each changed or added card as practice shows it:

   ```sh
   node .claude/skills/extend-cards/scripts/preview.mjs cloud/cspm business-continuity-management/rto
   ```

   The card's own name must show as `_____` everywhere. No other line may give the answer away. Mentioning a sibling concept is fine.

3. If the topic count changed, update both counts in `README.md` ("N topics in total" and "all N questions").
4. Run `npm run build`.

## 6. Report

Keep it short:

- Each concept and its outcome (covered, extended, added, or generic term), with one line on what was added.
- Any place where you changed or corrected the source, and why.
- If cards were added, say that the number of practice questions changed, so an unfinished practice run starts over.
- Do not commit unless the user asks.
