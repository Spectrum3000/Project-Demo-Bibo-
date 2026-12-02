# Reading-round Firestore replacement

`bulkEdit.js` creates six original bilingual reading rounds: two variants each for Pre-A1 (difficulty 1), A1 (difficulty 2), and A2 (difficulty 3). Every round has three reading passages and seven comprehension questions. Questions contain both `answerKeywords` and `relevanceKeywords`, with non-empty English and Filipino arrays, so the existing vocabulary and interaction scoring can run.

The stories and questions are original, child-friendly exercises calibrated by general level characteristics: short concrete sentences for Pre-A1, connected everyday narratives for A1, and longer problem/sequence/reasoning narratives for A2. They are not copied from the supplied PDFs or intended as an imitation of Cambridge's distinctive content. These are practice items, not validated assessment materials.

## Firestore structure

Passages are written to `readingPassages` using `active_status`, `difficulty`, bilingual `title`, and bilingual `passage`. They do not include `is_placeholder` or image fields.

Questions are written to `openEndedQuestions` with the structure:

```js
{
  active_status: true,
  difficulty: 3,
  prompt: { en: '...', fil: '...' },
  answerKeywords: { en: ['...'], fil: ['...'] },
  relevanceKeywords: { en: ['...'], fil: ['...'] },
}
```

Questions and passages are replaced as complete documents, so old placeholder fields are removed. Round templates retain the existing three `passageIds` and seven `questionIds` shape. Difficulty 0 diagnostic content is not changed.

## Safety and replacement behavior

`--validate-only` checks all generated bilingual text, keyword arrays, IDs, and round counts without connecting to Firestore.

`--dry-run` (also the default) reads Firestore and prepares the replacement plan without writing. It permits replacing the six exact script-managed template/content IDs only when existing content is the old placeholder/unscored prototype or already matches the new version. It also targets the known legacy templates `template_difficulty_1_placeholder` through `_3_placeholder`; their referenced passage/question documents are deleted only when they are marked `is_placeholder: true` and no other template references them. Difficulty 0 is excluded.

`--write` commits the complete replacement in one Firestore batch (maximum 450 operations). It overwrites only the six named generated rounds, removes only the known legacy placeholder templates and orphaned placeholder records, and leaves unrelated or referenced documents untouched. If an existing document does not match the expected managed prototype, the script aborts rather than overwriting it.

`--verify` reads back all 66 new documents, checks their exact fields and keyword arrays, and confirms the legacy template and placeholder IDs are gone.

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

The script reports success only after Firestore commits the batch. Run `--verify` afterward to check the stored content and confirm that difficulty 0 remains untouched.
