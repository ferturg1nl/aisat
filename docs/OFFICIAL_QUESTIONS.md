# Loading licensed College Board questions

Redline can show licensed College Board questions in the bank, practice sets, exams, and review. The app ships with an empty official pack. It does not download or copy questions from College Board.

## What to send

Send the licensed question export as JSON or CSV, plus the licence reference if you want it recorded. The export should include the question text, answer choices, the correct answer, the explanation, and the section or domain. Passage text can be in a separate `passages` list or in a `passage` field on each question.

Accepted field names include:

- `prompt`, `question`, `question_text`, `stem`, or `text`
- `options`, `choices`, or `option_a` … `option_d`
- `answer`, `correct_answer`, `correct`, or `answer_key`
- `explanation`, `rationale`, or `reasoning`
- `section`, `test`, or `subject`
- `domain`, `content_domain`, or `category`
- `skill` or `skill_name`
- `difficulty` or `level`
- `passage`, `passage_text`, or `passage_id`
- `id` or `question_id`

## Load the pack

```bash
node scripts/import-official.mjs path/to/export.json --license "Licence reference"
npm run build
npm run start
```

The importer writes `src/data/official-pack.js`. Official questions get the `cb-` ID prefix and an `Official` badge in the bank. They are added to quick sets, filtered sets, and exam forms automatically.

## Notes

- Keep a copy of the written permission or licence with your records.
- Do not commit a licensed export to a public repository unless the licence allows it.
- If the export uses different field names, send one sample row and the importer can be adjusted.
