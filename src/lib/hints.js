// Progressive hints for a question. Level 1 is a light nudge; level 2 is more specific.
export function hintFor(q, level = 1) {
  if (!q) return "";
  const skill = String(q.skill || "").toLowerCase();
  const domain = String(q.domain || "").toLowerCase();
  const section = q.section;

  const level1 = () => {
    if (section === "math") {
      if (domain.includes("algebra")) return "Isolate the variable step by step and check each choice by substitution.";
      if (domain.includes("advanced")) return "Look for a structure you can factor or simplify before computing.";
      if (domain.includes("problem")) return "Translate the words into an equation, then solve carefully.";
      if (domain.includes("geometry")) return "Draw the figure and label known lengths and angles.";
      return "Set up an equation from the givens, then solve and check.";
    }
    // Reading & Writing
    if (domain.includes("standard english")) return "Check subject-verb agreement and punctuation rules first.";
    if (domain.includes("expression")) return "Focus on the logical flow and transition between ideas.";
    if (domain.includes("craft")) return "Reread the relevant lines and note the author's purpose.";
    if (domain.includes("information")) return "Find the sentence that directly answers the question.";
    return "Reread the key lines and eliminate choices that do not match.";
  };

  const level2 = () => {
    // Use the first sentence of the explanation as a deeper nudge.
    const exp = String(q.explanation || "").trim();
    if (exp) {
      const first = exp.split(/(?<=[.!?])\s+/)[0];
      if (first && first.length > 10) return `Nudge: ${first}`;
    }
    return level1();
  };

  return level >= 2 ? level2() : level1();
}

// Turn an explanation into short worked steps for study and review.
export function workedSteps(q) {
  if (!q) return [];
  if (Array.isArray(q.steps) && q.steps.length) {
    return q.steps.map((step) => String(step));
  }
  const exp = String(q.explanation || "").trim();
  if (!exp) return [];
  const sentences = exp.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  if (sentences.length <= 1) return [exp];
  return sentences.map((sentence, index) => `Step ${index + 1}: ${sentence}`);
}

export function stepCount(q) {
  return workedSteps(q).length;
}