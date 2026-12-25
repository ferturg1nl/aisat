// Extra original Reading & Writing questions written in the digital SAT format.
// These are not College Board questions.
import { shuffleOptions } from "./shuffle.js";

export const extraRwPassages = {
  p13: {
    label: "Passage XIII",
    text: `Coral gardening is a common reef restoration method: fragments of coral are grown in underwater nurseries, then moved to damaged reefs. Restoration teams often count how many corals survive their first year. A 2023 study suggests that this number depends heavily on where the fragments are placed. On reefs with dense seaweed, young corals survived far less often than on reefs where teams had cleared the seaweed away. The researchers now recommend that restoration projects treat seaweed removal as part of planting, not as a separate task. Some teams have begun placing herbivorous crabs near new corals to help keep the algae in check.`,
  },
  p14: {
    label: "Passage XIV",
    text: `In 1856, eighteen-year-old chemist William Perkin was trying to make quinine, a drug used to treat malaria. His experiment failed. What remained in his flask was a dark, sticky sludge. Most experimenters would have washed it out. Perkin noticed instead that the sludge stained cloth a vivid purple. He patented the dye, called it mauveine, and built a factory to produce it. The discovery is often told as a lucky accident. But luck was only part of it: Perkin had been looking closely enough to recognize value in a mess.`,
  },
  p15: {
    label: "Passage XV",
    text: `On the first morning of the flood, my grandmother carried the mantel clock up to the attic stairs, though it had stopped years before. My father reached to take it from her, and she held it tighter. "It has kept us company," she said, as if the clock were a guest who had fallen asleep in its chair. Through the window the river moved through the lower fields, brown and unhurried. She wound the clock anyway. The key turned with its old dry click, and she set it on the top step, facing the water.`,
  },
  p16: {
    label: "Passage XVI",
    text: `Text A
Planting a million trees sounds like a climate policy. It is really a gardening project with a deadline. A sapling in a city lot needs watering, pruning, and protection for years before it shades a street or absorbs much carbon. Cities that count only the trees they plant are measuring promises, not progress.

Text B
Tree-planting campaigns can still be useful, even if some seedlings die. They build public support and direct attention to neighborhoods with the least shade. The mistake is to treat the ceremony as the end of the work. A campaign should be judged by the canopy that survives a decade later.`,
  },
  p17: {
    label: "Passage XVII",
    text: `The blue of a morpho butterfly is not a pigment. If you grind a wing to powder, the color disappears; the dust turns brownish. The blue comes from microscopic ridges on the wing scales that reflect blue light while canceling other wavelengths. The effect depends on precise geometry, so a wet or damaged wing shifts color. Engineers have copied the structure to make paints and screens that never fade, since the color is produced by shape rather than by chemicals that break down in sunlight.`,
  },
  p18: {
    label: "Passage XVIII",
    text: `At a repair café in Rotterdam, volunteers mend toasters, lamps, and bicycles that their owners would otherwise replace. The cafés began as a way to keep usable goods out of landfills, but organizers noticed another effect. Visitors who opened a broken appliance often returned to fix something else. Critics note that repair cafés handle only a small share of discarded products. Organizers agree, yet argue that the skills and confidence they teach can shift habits far beyond the few objects repaired at a folding table.`,
  },
  p19: {
    label: "Passage XIX",
    text: `For decades, textbooks advised students to review a chapter repeatedly on the night before a test. Experiments on memory suggest a different schedule. In one study, students who spread their review over several days remembered more a week later than students who reviewed the same total amount in one sitting. The advantage is called the spacing effect. It does not depend on studying longer: in the experiments, both groups spent the same number of minutes with the material. What changes is that each review begins with a little forgetting, which makes the effort of recall stronger.`,
  },
  p20: {
    label: "Passage XX",
    text: `Before 1816, a physician who wanted to hear a patient's heart pressed an ear directly to the chest. That method embarrassed patients and blurred sounds. René Laennec rolled a sheet of paper into a tube and listened through it. The tube made the sounds clearer. Laennec later carved wooden versions and named the instrument after the Greek words for "chest" and "look at." Some doctors resisted, calling the tool a barrier between physician and patient. But by mid-century the stethoscope was standard equipment, and the sounds it revealed had become a new language for diagnosis.`,
  },
  p21: {
    label: "Passage XXI",
    text: `Streetlights that shine upward waste electricity and erase the stars. In Flagstaff, Arizona, a lighting ordinance adopted in 1958 required shields on outdoor lamps. The city kept the rule as it grew, and today it is one of the best places in the country for astronomy. Yet dark-sky advocates warn that efficient LEDs can undermine the gains. Because white LEDs are cheap and bright, cities may install more of them than needed, increasing glare even as they use less power. Good lighting, they argue, is less about the bulb than about where the light is pointed.`,
  },
  p22: {
    label: "Passage XXII",
    text: `When a language has no speakers left, its songs and stories do not vanish all at once; they survive in recordings that few people can understand. Linguists are now working with descendant communities to write grammars and create school materials. The goal is not to freeze a language in a museum. Languages borrow words, shift sounds, and invent slang. A revitalized language may sound quite different from the one recorded a century ago. That is not a failure. It is evidence that the language is being used by living people.`,
  },
};

const II = "Information and Ideas";
const CS = "Craft and Structure";
const EI = "Expression of Ideas";
const SEC = "Standard English Conventions";

const q = (n, domain, skill, difficulty, passageId, prompt, options, answer, explanation) => ({
  id: `rw-${String(n).padStart(3, "0")}`,
  section: "rw",
  domain,
  skill,
  difficulty,
  passageId,
  type: "mcq",
  prompt,
  options,
  answer,
  explanation,
});

const rawRwQuestions = [
  // Passage XIII — coral gardening
  q(67, II, "Central Ideas and Details", 3, "p13",
    "Which choice best states the main idea of the text?",
    [
      "Coral restoration is more likely to succeed when teams also control the seaweed around young corals.",
      "Coral gardening has replaced every other method of reef restoration.",
      "Herbivorous crabs are the main cause of coral loss on damaged reefs.",
      "Underwater nurseries are more important than the reefs where corals are planted.",
    ], 0,
    "The text explains that seaweed density affects survival and that teams now combine planting with seaweed removal and algae-eating crabs."),
  q(68, CS, "Text Structure and Purpose", 5, "p13",
    "The sentence about the 2023 study mainly serves to",
    [
      "introduce a finding that complicates the usual way restoration success is measured.",
      "argue that counting first-year survival is completely useless.",
      "describe how underwater nurseries are built.",
      "prove that seaweed helps young corals grow faster.",
    ], 0,
    "The study introduces a complication: survival depends on seaweed cover, so planting alone may not be enough."),
  q(69, II, "Inferences", 5, "p13",
    "The researchers' suggestion to place herbivorous crabs near new corals most likely assumes that the crabs will",
    [
      "eat the seaweed that would otherwise crowd the young corals.",
      "produce nutrients that make the corals grow faster.",
      "carry coral fragments from nurseries to the reef.",
      "keep larger fish from eating the coral.",
    ], 0,
    "Herbivorous animals eat plants and algae. The text says crabs help keep the algae in check, which protects the young corals."),
  q(70, EI, "Transitions", 3, "p13",
    "Which choice completes the text with the most logical transition?",
    [
      "As a result,",
      "For example,",
      "In contrast,",
      "Nevertheless,",
    ], 0,
    "The new practice is a result of the study's finding. \"As a result\" shows that cause-and-effect link."),

  // Passage XIV — Perkin and mauveine
  q(71, II, "Central Ideas and Details", 3, "p14",
    "Which choice best states the main idea of the text?",
    [
      "Perkin's willingness to look closely at a failed experiment helped turn a messy residue into a useful dye.",
      "Perkin invented quinine by accident while trying to make purple dye.",
      "Most chemists in 1856 refused to patent their discoveries.",
      "Mauveine was valuable mainly because it could treat malaria.",
    ], 0,
    "The text says the experiment failed and that luck was only part of the story: Perkin recognized value in the mess and built a dye business."),
  q(72, CS, "Words in Context", 3, "p14",
    "As used in the text, \"value\" most nearly means",
    [
      "usefulness",
      "a moral principle",
      "the length of a patent",
      "a price printed on cloth",
    ], 0,
    "Perkin recognized that the sticky sludge could be useful. \"Value\" here means usefulness or worth."),
  q(73, II, "Inferences", 5, "p14",
    "Which statement would the author most likely agree with?",
    [
      "A failed experiment can still lead to a valuable result if someone notices what happened.",
      "Experiments that fail should be repeated until they produce the intended product.",
      "Scientific discoveries are almost always the product of luck alone.",
      "Chemists should avoid using cloth during experiments.",
    ], 0,
    "The last sentence stresses that Perkin was looking closely enough to recognize value in a mess, not that luck acted alone."),
  q(74, SEC, "Form, Structure, and Sense", 5, "p14",
    "Which choice completes the text so that it conforms to the conventions of Standard English?",
    [
      "that",
      "what",
      "it",
      "whose",
    ], 0,
    "\"That\" introduces a relative clause that defines the dye: the dye that Perkin made from the sludge."),

  // Passage XV — grandmother's clock
  q(75, II, "Central Ideas and Details", 5, "p15",
    "Which choice best states the main idea of the text?",
    [
      "The grandmother's quiet care for a stopped clock shows what she holds onto as floodwater approaches.",
      "The family is preparing to sell the clock before the flood arrives.",
      "The father wants to repair the clock before it is too late.",
      "The grandmother believes the clock can warn the family about the flood.",
    ], 0,
    "She carries the stopped clock upstairs, holds it tighter, and winds it. The gesture shows attachment and a need for comfort, not a practical use for the clock."),
  q(76, CS, "Words in Context", 5, "p15",
    "The word \"unhurried\" in the text most nearly suggests that the river",
    [
      "moves slowly and without concern for the family.",
      "has already begun to retreat from the fields.",
      "is too shallow to cause any damage.",
      "sounds loud and violent through the window.",
    ], 0,
    "\"Unhurried\" means slow. Combined with \"brown,\" it presents the river as calm and indifferent while it threatens the home."),
  q(77, II, "Inferences", 5, "p15",
    "The grandmother's decision to wind the stopped clock most likely shows that she",
    [
      "wants to preserve a familiar routine in the middle of a crisis.",
      "expects the clock to start working again after the flood.",
      "has forgotten that the clock stopped years earlier.",
      "plans to leave the clock behind when the family evacuates.",
    ], 0,
    "Winding a clock that has not worked for years is symbolic. It keeps normal life present even as the river approaches."),
  q(78, CS, "Text Structure and Purpose", 5, "p15",
    "The detail that the clock had stopped years before mainly serves to",
    [
      "show that the grandmother's care for the clock is about meaning rather than telling time.",
      "suggest that the family cannot afford to repair household objects.",
      "explain why the father wants to carry the clock upstairs.",
      "prove that the clock will be damaged by the flood.",
    ], 0,
    "Because the clock does not work, winding it cannot be about knowing the time. The action matters for what the object represents."),

  // Passage XVI — planting trees
  q(79, CS, "Cross-Text Connections", 5, "p16",
    "Both texts would most likely agree that",
    [
      "planting trees is not enough unless the trees survive and are cared for.",
      "tree-planting campaigns do more harm than good.",
      "city governments should stop counting the trees they plant.",
      "public ceremonies are the most important part of a planting campaign.",
    ], 0,
    "Text A says planting without care measures promises, not progress. Text B says a campaign is judged by the canopy that survives a decade later."),
  q(80, CS, "Text Structure and Purpose", 5, "p16",
    "In Text A, the phrase \"measuring promises, not progress\" most likely suggests that",
    [
      "a count of planted trees can make a city look more successful than it really is.",
      "cities should make formal promises before planting any trees.",
      "the number of trees planted is the only useful measure of a campaign.",
      "tree-planting projects rarely attract public support.",
    ], 0,
    "Counting planted trees records a promise. Progress would be measured by trees that survive and provide shade or store carbon."),
  q(81, CS, "Cross-Text Connections", 8, "p16",
    "Which choice best describes how Text B responds to the view expressed in Text A?",
    [
      "It accepts the concern about follow-through but argues that planting campaigns still have public value.",
      "It rejects the idea that trees need care after planting.",
      "It claims that public support is impossible to build through tree planting.",
      "It agrees that tree-planting campaigns are mainly ceremonies with no practical result.",
    ], 0,
    "Text B says campaigns \"can still be useful\" and build public support, while agreeing that survival over a decade is the real test."),
  q(82, EI, "Transitions", 3, "p16",
    "Which choice completes the text with the most logical transition? A tree-planting campaign begins with a ceremony. ______, the harder work is keeping the trees alive for the next ten years.",
    [
      "However,",
      "Therefore,",
      "Likewise,",
      "For example,",
    ], 0,
    "The second sentence contrasts the easy ceremony with the harder work that follows. \"However\" signals that contrast."),

  // Passage XVII — butterfly structural color
  q(83, II, "Central Ideas and Details", 3, "p17",
    "Which choice best states the main idea of the text?",
    [
      "The morpho butterfly's blue color comes from microscopic structure rather than from pigment.",
      "Morpho butterflies lose their color permanently when it rains.",
      "Engineers have found a way to extract blue pigment from butterfly wings.",
      "The brownish dust left after grinding a wing is more valuable than the blue color.",
    ], 0,
    "The text explains that the blue is not a pigment and comes from microscope ridges that reflect light."),
  q(84, CS, "Text Structure and Purpose", 5, "p17",
    "The detail about grinding a wing into powder mainly serves to",
    [
      "support the claim that the blue color is not caused by a pigment.",
      "explain how engineers make paint from butterfly wings.",
      "show that butterfly wings are too fragile to study closely.",
      "suggest that brown colors are produced by microscopic ridges.",
    ], 0,
    "If grinding the wing removes the blue, the color cannot be a substance spread through the wing. It must depend on structure."),
  q(85, II, "Inferences", 5, "p17",
    "The paints described in the last sentence would most likely be resistant to fading in sunlight because",
    [
      "their color does not depend on dye molecules that sunlight can break down.",
      "they contain a new chemical that absorbs ultraviolet light.",
      "they reflect all wavelengths of light equally.",
      "they are made from powdered butterfly wings.",
    ], 0,
    "The text says the color comes from shape, \"rather than by chemicals that break down in sunlight.\" Without those chemicals, fading is less likely."),
  q(86, SEC, "Form, Structure, and Sense", 3, "p17",
    "Which choice completes the text so that it conforms to the conventions of Standard English? Engineers have copied the wing's structure in paints that ______ blue without pigment.",
    [
      "reflect",
      "reflects",
      "reflecting",
      "to reflect",
    ], 0,
    "The relative pronoun \"that\" refers to \"paints,\" a plural subject. The verb must be the plural form \"reflect.\""),

  // Passage XVIII — repair cafés
  q(87, II, "Central Ideas and Details", 5, "p18",
    "Which choice best states the main idea of the text?",
    [
      "Repair cafés may have an effect on habits that reaches beyond the small number of objects they fix.",
      "Repair cafés have solved the problem of discarded appliances in Rotterdam.",
      "Critics believe repair cafés should stop fixing toasters and lamps.",
      "Most visitors to repair cafés are professional volunteers.",
    ], 0,
    "The organizers acknowledge the small scale but argue that the skills and confidence can shift habits far beyond the objects repaired."),
  q(88, CS, "Text Structure and Purpose", 3, "p18",
    "The word \"yet\" in the last sentence mainly signals that the organizers",
    [
      "accept the critics' point but still see a broader benefit.",
      "believe the critics have misunderstood how many products are discarded.",
      "plan to close the repair cafés because of the criticism.",
      "think fixing objects is more important than teaching skills.",
    ], 0,
    "\"Organizers agree, yet argue\" shows concession followed by their counterpoint about skills and confidence."),
  q(89, II, "Inferences", 5, "p18",
    "The organizers would most likely say that a repair café's value is best measured by",
    [
      "whether visitors gain the confidence to repair other things later.",
      "the total weight of appliances kept out of landfills.",
      "the number of volunteers who work at each folding table.",
      "how quickly a toaster can be repaired.",
    ], 0,
    "The text emphasizes that visitors who fix one item often return to fix something else, and that organizers value the skills and confidence taught."),
  q(90, EI, "Rhetorical Synthesis", 8, "p18",
    "A student wants to emphasize that repair cafés can influence behavior beyond the objects they repair. Which choice best uses information from the text to make this point?",
    [
      "Although repair cafés handle only a small share of discarded products, they can teach visitors to repair other things later.",
      "Repair cafés in Rotterdam help visitors mend toasters, lamps, and bicycles at folding tables.",
      "Critics point out that repair cafés handle only a small share of discarded products.",
      "Volunteers at repair cafés mend items that owners would otherwise replace.",
    ], 0,
    "The first option captures both the limitation and the broader behavioral effect, which is the student's point."),

  // Passage XIX — spacing effect
  q(91, II, "Central Ideas and Details", 3, "p19",
    "Which choice best states the main idea of the text?",
    [
      "Spacing review over several days can improve memory more than reviewing the same material in one sitting.",
      "Students should spend more total time studying on the night before a test.",
      "Textbooks no longer recommend reviewing a chapter before a test.",
      "Forgetting material during study is always a sign that a review method has failed.",
    ], 0,
    "The text contrasts one long review with spaced review and says the spaced group remembered more even with the same total minutes."),
  q(92, CS, "Words in Context", 3, "p19",
    "As used in the text, \"spread\" most nearly means",
    [
      "distribute",
      "cover completely",
      "postpone",
      "repeat aloud",
    ], 0,
    "To spread review over several days means to distribute it across those days."),
  q(93, II, "Command of Evidence", 5, "p19",
    "The comparison in the third sentence best supports which claim?",
    [
      "The timing of study can affect memory even when total study time is the same.",
      "Students remember more when they study for a longer total time.",
      "Reviewing a chapter repeatedly on one night is always the most efficient method.",
      "The spacing effect disappears when students study in groups.",
    ], 0,
    "Both groups spent the same number of minutes, but the group that spread out review remembered more. That isolates timing as the key difference."),
  q(94, SEC, "Form, Structure, and Sense", 5, "p19",
    "Which choice completes the text so that it conforms to the conventions of Standard English? Students who review a chapter several times in one night ______ likely to remember it a week later than students who space out the same review.",
    [
      "are less",
      "is less",
      "are fewer",
      "was less",
    ], 0,
    "\"Students\" is plural, so the verb must be \"are.\" \"Less likely\" is correct for probability; \"fewer\" is used with countable nouns."),

  // Passage XX — stethoscope
  q(95, II, "Central Ideas and Details", 5, "p20",
    "Which choice best states the main idea of the text?",
    [
      "The stethoscope made heart sounds clearer and eventually became a standard diagnostic tool despite some resistance.",
      "Laennec invented the stethoscope because he wanted to avoid treating patients with heart disease.",
      "Doctors in 1816 preferred listening directly to the chest because it was more accurate.",
      "The stethoscope replaced the need for doctors to learn about diagnosis.",
    ], 0,
    "The text describes the problem, Laennec's tube, initial resistance, and the instrument's eventual acceptance as a diagnostic tool."),
  q(96, II, "Inferences", 5, "p20",
    "Some doctors' description of the stethoscope as a \"barrier\" most likely reflects their concern that",
    [
      "the instrument would create distance between physicians and patients.",
      "patients would refuse to allow anyone to use the instrument.",
      "the instrument would be too expensive for most hospitals.",
      "listening through a tube would damage a patient's hearing.",
    ], 0,
    "\"Barrier between physician and patient\" suggests a worry about emotional or physical distance, not cost or accuracy."),
  q(97, CS, "Words in Context", 3, "p20",
    "As used in the first sentence, \"blurred\" most nearly means",
    [
      "made unclear",
      "stained slightly",
      "grew louder",
      "moved quickly",
    ], 0,
    "Pressing an ear to the chest produced unclear sounds; \"blurred\" means made them hard to distinguish."),
  q(98, EI, "Transitions", 5, "p20",
    "Which choice completes the text with the most logical transition? The stethoscope was slow to win acceptance. ______, by the middle of the nineteenth century it was standard equipment in many hospitals.",
    [
      "Nonetheless,",
      "As a result,",
      "Likewise,",
      "In addition,",
    ], 0,
    "The second sentence contrasts with the slow acceptance described in the first. \"Nonetheless\" signals that contrast."),

  // Passage XXI — dark sky lighting
  q(99, II, "Central Ideas and Details", 5, "p21",
    "Which choice best states the main idea of the text?",
    [
      "Good outdoor lighting depends less on the type of bulb than on how and where the light is directed.",
      "Flagstaff's lighting ordinance has made the city too dark for residents at night.",
      "White LEDs use more electricity than older streetlights do.",
      "Astronomers believe cities should remove all streetlights to protect the night sky.",
    ], 0,
    "The example of Flagstaff shows the value of shielding, and the last sentence says good lighting is less about the bulb than about where light is pointed."),
  q(100, CS, "Text Structure and Purpose", 3, "p21",
    "The example of Flagstaff mainly serves to",
    [
      "show that a growing city can protect dark skies through a consistent lighting rule.",
      "argue that ordinances adopted before 1960 are always effective.",
      "explain why white LEDs are cheaper than older bulbs.",
      "suggest that astronomy is Flagstaff's most important industry.",
    ], 0,
    "Flagstaff kept its shielding rule as it grew and remains a strong place for astronomy. It is an example of long-term success."),
  q(101, II, "Inferences", 8, "p21",
    "The warning about white LEDs implies that",
    [
      "using less electricity does not always mean producing less light pollution.",
      "white LEDs are more harmful to astronomers than older bulbs in every way.",
      "cities should stop using LEDs and return to older streetlights.",
      "shields on lamps increase the amount of electricity a city uses.",
    ], 0,
    "The text says cheap, bright LEDs may lead cities to install more fixtures than needed, increasing glare even as they use less power."),
  q(102, SEC, "Form, Structure, and Sense", 5, "p21",
    "Which choice completes the text so that it conforms to the conventions of Standard English? The city's lighting ordinance, ______ in 1958, still limits upward glare.",
    [
      "adopted",
      "adopting",
      "was adopted",
      "which adopted",
    ], 0,
    "\"Adopted in 1958\" is a participial phrase that correctly modifies \"ordinance.\" Adding \"was\" would create a second main verb."),

  // Passage XXII — language revitalization
  q(103, II, "Central Ideas and Details", 5, "p22",
    "Which choice best states the main idea of the text?",
    [
      "Language revitalization aims for living use by communities, not for keeping a language unchanged.",
      "Recorded songs and stories are more valuable than new school materials.",
      "Languages with no remaining speakers can never be studied again.",
      "Linguists should prevent revitalized languages from borrowing new words.",
    ], 0,
    "The text says the goal is not to freeze a language in a museum and that change is evidence the language is used by living people."),
  q(104, CS, "Words in Context", 5, "p22",
    "The phrase \"freeze a language in a museum\" most nearly means to",
    [
      "preserve a language unchanged instead of using it in daily life.",
      "record a language before its last speakers die.",
      "display written grammars in a public exhibit.",
      "translate a language's songs into another language.",
    ], 0,
    "A language frozen in a museum is preserved as an object but not spoken or changed by a community. The text contrasts that with living use."),
  q(105, II, "Inferences", 5, "p22",
    "The author's attitude toward a revitalized language sounding different from its earlier form is best described as",
    [
      "accepting, because change shows that people are actively using the language.",
      "worried, because the original language will be lost forever.",
      "surprised, because languages rarely change over a century.",
      "disappointed, because schools should teach only the recorded form.",
    ], 0,
    "The author says change \"is not a failure\" and calls it evidence of living use. That is an accepting attitude."),
  q(106, EI, "Transitions", 3, "p22",
    "Which choice completes the text with the most logical transition? Languages change as their speakers use them. ______, a revived language will not sound identical to the one recorded a century ago.",
    [
      "Therefore,",
      "For example,",
      "Nevertheless,",
      "In contrast,",
    ], 0,
    "The second sentence follows logically from the first: because languages change, a revived one will differ from the old recording. \"Therefore\" marks that result."),
];

export const extraRwQuestions = rawRwQuestions.map((question) => shuffleOptions(question));
