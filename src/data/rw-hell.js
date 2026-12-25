// "Pure hell" R&W questions — level 9-10. Original, exam-format.
import { shuffleOptions } from "./shuffle.js";

const raw = [];
const passages = {};
let passageCounter = 0;

function newPassage(label, text) {
  const id = `rw-hp${++passageCounter}`;
  passages[id] = { id, label, text };
  return id;
}

function add(domain, skill, difficulty, prompt, options, answer, explanation, passageId = null, type = "mcq") {
  raw.push({ id: `rw-h${String(raw.length + 1).padStart(3, "0")}`, section: "rw", domain, skill, difficulty, passageId, type, prompt, options, answer, explanation });
}

const II = "Information and Ideas";
const CS = "Craft and Structure";
const EOI = "Expression of Ideas";
const SEC = "Standard English Conventions";

// --- Hard inference / central idea (with passages) ---

const p1 = newPassage("Passage", `The historian argues that the "discovery" of the Americas was not a single moment but a prolonged process of mutual transformation. Indigenous peoples had shaped the landscape for millennia through controlled burns and selective cultivation; Europeans arrived not to an untouched wilderness but to a managed environment. The Columbian Exchange, often framed as a transfer of goods, was in fact an exchange of ecosystems, pathogens, and knowledge that restructured both worlds. The author concludes that "discovery" is a misnomer: what occurred was an encounter between two already complex systems, each of which was irrevocably altered.`);
add(II, "Inferences", 10, "The author's use of quotation marks around \"discovery\" most strongly suggests that the author",
  ["questions the Eurocentric framing of the encounter", "believes Columbus was not the first European to arrive", "thinks the Americas were uninhabited before 1492", "rejects all historical study of the period"], 0,
  "The quotes signal skepticism toward the term's implication that the Americas were 'found' by Europeans, when Indigenous peoples were already present and shaping the land.", p1);

add(II, "Central Ideas and Details", 9, "Which statement best captures the central idea of the text?",
  ["The Columbian Exchange reshaped ecosystems and societies on both sides of the Atlantic.", "Columbus's voyage was the most important event in world history.", "Indigenous peoples had no impact on the pre-Columbian environment.", "Europeans brought only benefits to the Americas."], 0,
  "The passage emphasizes mutual transformation of two complex systems, not a one-sided discovery.", p1);

const p2 = newPassage("Passage", `Text A: Urban planners have long treated traffic congestion as a problem of insufficient road capacity, building ever-wider highways that induced further demand. Text B: Economists note that road pricing—charging drivers for scarce road space—reduces congestion more efficiently than construction, because it targets the marginal cost of each trip rather than expanding supply. The two texts disagree about whether the solution to congestion lies in expanding infrastructure or in pricing existing capacity.`);
add(CS, "Cross-Text Connections", 10, "How would the author of Text B most likely respond to the claim in Text A that wider highways are necessary?",
  ["Road pricing would be a more efficient solution than widening.", "Highway construction should be doubled.", "Congestion is not a real problem.", "Drivers should be banned from city centers."], 0,
  "Text B advocates pricing existing capacity over expanding supply, directly countering Text A's construction focus.", p2);

add(CS, "Cross-Text Connections", 9, "Both authors would most likely agree that",
  ["congestion has economic causes", "wider highways always help", "driving should be free", "urban planning is unnecessary"], 0,
  "Both treat congestion as an economic problem of supply and demand, though they differ on the remedy.", p2);

// --- Hard grammar / conventions ---
add(SEC, "Subject-Verb Agreement", 9, "The collection of rare manuscripts, along with the curator's notes, _____ been donated to the archive.",
  ["has", "have", "were", "are"], 0,
  "The subject is 'collection' (singular); the intervening phrase does not change agreement. 'Has' is correct.", null);

add(SEC, "Pronoun-Antecedent Agreement", 10, "Each of the students must submit _____ own lab report by Friday.",
  ["their", "his or her", "its", "our"], 1,
  "With 'each' as an indefinite pronoun, formal agreement uses 'his or her' (or singular 'their' in modern usage). Among the choices, 'his or her' is the clearest singular.", null);

add(SEC, "Modifiers", 9, "Walking through the park, the cherry blossoms seemed to glow in the dusk light.",
  ["No change", "the cherry blossoms seemed to glow", "the glow of the cherry blossoms", "one could see the cherry blossoms glow"], 3,
  "The participial phrase 'Walking through the park' must modify a person, not the blossoms. 'one could see the cherry blossoms glow' supplies a logical subject.", null);

add(SEC, "Verb Tense", 10, "By the time the committee meets next month, it _____ the budget for three consecutive years.",
  ["will have approved", "approves", "has approved", "approved"], 0,
  "Future perfect: an action completed before a future point. 'will have approved' is correct.", null);

add(SEC, "Punctuation", 9, "The experiment produced three results: increased yield, reduced cost, and _____ .",
  ["improved safety", "improved safety.", "improved safety,", "improved; safety"], 0,
  "Items in a series separated by commas; the final item needs no trailing punctuation before the period.", null);

// --- Transitions ---
add(EOI, "Transitions", 10, "The new catalyst lowered the reaction temperature significantly. _____, it also reduced the required pressure, cutting energy costs by 40%.",
  ["Furthermore", "However", "Nevertheless", "Conversely"], 0,
  "The second sentence adds another benefit in the same direction, so 'Furthermore' fits.", null);

add(EOI, "Transitions", 9, "The drug showed promise in early trials. _____, larger studies revealed serious side effects that halted development.",
  ["However", "Moreover", "Similarly", "In addition"], 0,
  "The second sentence contrasts with the first, so 'However' is correct.", null);

// --- Words in context ---
add(CS, "Words in Context", 10, "In the sentence, 'The manager's terse reply left little room for negotiation,' the word 'terse' most nearly means",
  ["brief and to the point", "angry and loud", "polite and formal", "confusing and vague"], 0,
  "'Terse' means concise, sometimes curt; 'brief and to the point' is the closest.", null);

add(CS, "Words in Context", 9, "As used in the text, 'mitigate' most nearly means",
  ["lessen", "eliminate", "ignore", "exaggerate"], 0,
  "'Mitigate' means to make less severe; 'lessen' is the closest.", null);

// --- Rhetorical synthesis ---
add(EOI, "Rhetorical Synthesis", 10, "While drafting an essay, a student wants to emphasize the economic impact of the policy. Which choice best accomplishes this goal?",
  ["The policy reduced unemployment by 3% and raised GDP growth by 1.2 points.", "The policy was signed into law in 2019.", "The policy was controversial among legislators.", "The policy affected several states."], 0,
  "Only the first choice supplies concrete economic figures, directly emphasizing economic impact.", null);

add(EOI, "Rhetorical Synthesis", 9, "A writer wants to add a sentence that supports the claim that renewable energy is cost-competitive. Which choice best does so?",
  ["Solar and wind now cost less per megawatt than coal in most markets.", "Renewable energy was first developed in the 1970s.", "Many countries have set climate goals.", "Fossil fuels remain widely used."], 0,
  "The first choice gives cost comparison evidence supporting cost-competitiveness.", null);

// --- Command of evidence ---
const p3 = newPassage("Passage", `A 2023 study tracked 400 students across two districts. Students who ate breakfast daily scored 12% higher on standardized tests than those who skipped breakfast, even after controlling for income and sleep. The authors caution that the study is observational and cannot establish causation.`);
add(II, "Command of Evidence", 10, "Which finding, if true, would most directly weaken the study's implied conclusion that breakfast improves test scores?",
  ["Students who skipped breakfast also slept less on average.", "Breakfast-eating students had higher incomes.", "The test was administered in the morning.", "Schools with breakfast programs had better teachers."], 0,
  "If skippers slept less, sleep—not breakfast—could explain the score gap, weakening the causal claim.", p3);

add(II, "Command of Evidence", 9, "The authors' caution that the study is observational most strongly implies that",
  ["a controlled experiment would be needed to confirm causation", "breakfast has no effect on scores", "the data are inaccurate", "income is irrelevant"], 0,
  "Observational studies show association, not causation; experiments are needed for causal claims.", p3);

// --- Boundaries / grammar advanced ---
add(SEC, "Boundaries", 10, "The research team, which included three Nobel laureates, published their findings _____ the results surprised many experts.",
  ["; consequently,", ", and", ". However,", "—because"], 0,
  "Two independent clauses need a semicolon or period; 'consequently' shows the causal link. '; consequently,' is correct.", null);

export const hellRwQuestions = raw.map((q) => shuffleOptions(q));
export const hellRwPassages = passages;
export default hellRwQuestions;
