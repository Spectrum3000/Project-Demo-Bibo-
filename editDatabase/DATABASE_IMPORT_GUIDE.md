# Reading-round Firestore replacement

`bulkEdit.js` creates 14 round templates for each practice difficulty by rotating three-question selections across the existing seven questions in each of two source sets. Every template references exactly three passages and three questions. It reuses the existing bilingual Firestore documents; passage and question documents are not rewritten or deleted.

The stories and questions are original, child-friendly exercises calibrated by general level characteristics: short concrete sentences for Pre-A1, connected everyday narratives for A1, and longer problem/sequence/reasoning narratives for A2. They are not copied from the supplied PDFs or intended as an imitation of Cambridge's distinctive content. These are practice items, not validated assessment materials.

## Firestore structure

Passages in `readingPassages` retain their existing `active_status`, `difficulty`, bilingual `title`, and bilingual `passage`.

Questions in `openEndedQuestions` retain their existing `active_status`, `difficulty`, bilingual `prompt`, `answerKeywords`, and `relevanceKeywords`:

```js
{
  active_status: true,
  difficulty: 3,
  prompt: { en: '...', fil: '...' },
  answerKeywords: { en: ['...'], fil: ['...'] },
  relevanceKeywords: { en: ['...'], fil: ['...'] },
}
```

Each `roundTemplates` document contains exactly three unique `passageIds` and three unique `questionIds`. Difficulty 0 templates are normalized to the same 3+3 shape, preserving the first three configured IDs and filtering any optional `itemOrder` to those six items.

## Safety and replacement behavior

`--validate-only` checks the generated template IDs and 3+3 structure without connecting to Firestore.

`--dry-run` (also the default) reads Firestore and prepares the template-only migration without writing. It checks that every referenced passage/question document exists, is active, and has the matching difficulty. Existing non-legacy templates with more than three references are normalized by keeping the first three of each kind; optional item order is preserved for those selected references. Templates with fewer than three references abort the plan.

`--write` commits the template changes in one Firestore batch (maximum 450 operations). It creates the generated question rotations, normalizes existing 0–3 templates, and removes only the known legacy placeholder template documents. It never writes to or deletes `readingPassages` or `openEndedQuestions`.

`--verify` confirms all generated templates exist, every 0–3 template has exactly 3 passages and 3 questions, and all referenced passage/question documents remain active and available. It also confirms the known legacy template documents are gone.

The import requires the private Firebase Admin service-account file at `editDatabase/service-account.json`. Keep it out of source control and do not share its contents.

## PowerShell commands

Run these from the repository root:

```powershell
node --check .\editDatabase\bulkEdit.js
node .\editDatabase\bulkEdit.js --validate-only
node .\editDatabase\bulkEdit.js --dry-run
```

Review the dry-run counts before writing. To apply the replacement:

```powershell
node .\editDatabase\bulkEdit.js --write
node .\editDatabase\bulkEdit.js --verify
```

The script reports success only after Firestore commits the batch. Run `--verify` afterward to check the stored templates and their references.
