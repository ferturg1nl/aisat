// Licensed College Board question pack.
// Empty by default. Load a licensed export with:
//   node scripts/import-official.mjs path/to/export.json --license "Your licence reference"
// The importer replaces this file with normalized questions and passages.

const officialPack = {
  source: "College Board Student Question Bank",
  license: "",
  passages: {},
  questions: [],
};

export default officialPack;
