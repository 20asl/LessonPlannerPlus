/**
 * Year 6 English: statutory content from the National Curriculum in England
 * (English programmes of study: key stages 1 and 2, DfE 2013, Upper KS2 / Years 5–6),
 * plus the Year 6 content of English Appendix 1 (spelling) and Appendix 2
 * (vocabulary, grammar and punctuation).
 *
 * Contains public sector information licensed under the Open Government Licence v3.0.
 *
 * Every objective has a stable code. Lessons and units only ever reference these
 * codes, so the AI cannot invent curriculum references and coverage can be tracked.
 */

export type StrandId =
  | "spoken"
  | "word-reading"
  | "comprehension"
  | "spelling"
  | "handwriting"
  | "composition"
  | "vgp"
  | "appendix-grammar"
  | "appendix-spelling";

export interface Strand {
  id: StrandId;
  name: string;
  group: "Spoken language" | "Reading" | "Writing" | "Grammar & punctuation" | "Spelling";
}

export interface Objective {
  code: string;
  strand: StrandId;
  /** Sub-heading from the programme of study, e.g. "Plan their writing by…" */
  heading?: string;
  text: string;
  /** Upper KS2 objectives are shared across Y5 and Y6; Appendix items here are Y6-specific or Y5/6. */
  scope: "Y5-6" | "Y6" | "Y1-6";
}

export const STRANDS: Strand[] = [
  { id: "spoken", name: "Spoken language", group: "Spoken language" },
  { id: "word-reading", name: "Reading: word reading", group: "Reading" },
  { id: "comprehension", name: "Reading: comprehension", group: "Reading" },
  { id: "spelling", name: "Writing: spelling", group: "Spelling" },
  { id: "handwriting", name: "Writing: handwriting", group: "Writing" },
  { id: "composition", name: "Writing: composition", group: "Writing" },
  { id: "vgp", name: "Writing: vocabulary, grammar & punctuation", group: "Grammar & punctuation" },
  { id: "appendix-grammar", name: "Appendix 2: Year 6 grammar & punctuation", group: "Grammar & punctuation" },
  { id: "appendix-spelling", name: "Appendix 1: Years 5–6 spelling", group: "Spelling" },
];

const o = (
  code: string,
  strand: StrandId,
  text: string,
  heading?: string,
  scope: Objective["scope"] = "Y5-6",
): Objective => ({ code, strand, text, heading, scope });

export const OBJECTIVES: Objective[] = [
  // Spoken language (statutory for Years 1–6)
  o("SL-01", "spoken", "Listen and respond appropriately to adults and their peers", undefined, "Y1-6"),
  o("SL-02", "spoken", "Ask relevant questions to extend their understanding and knowledge", undefined, "Y1-6"),
  o("SL-03", "spoken", "Use relevant strategies to build their vocabulary", undefined, "Y1-6"),
  o("SL-04", "spoken", "Articulate and justify answers, arguments and opinions", undefined, "Y1-6"),
  o("SL-05", "spoken", "Give well-structured descriptions, explanations and narratives for different purposes, including for expressing feelings", undefined, "Y1-6"),
  o("SL-06", "spoken", "Maintain attention and participate actively in collaborative conversations, staying on topic and initiating and responding to comments", undefined, "Y1-6"),
  o("SL-07", "spoken", "Use spoken language to develop understanding through speculating, hypothesising, imagining and exploring ideas", undefined, "Y1-6"),
  o("SL-08", "spoken", "Speak audibly and fluently with an increasing command of Standard English", undefined, "Y1-6"),
  o("SL-09", "spoken", "Participate in discussions, presentations, performances, role play, improvisations and debates", undefined, "Y1-6"),
  o("SL-10", "spoken", "Gain, maintain and monitor the interest of the listener(s)", undefined, "Y1-6"),
  o("SL-11", "spoken", "Consider and evaluate different viewpoints, attending to and building on the contributions of others", undefined, "Y1-6"),
  o("SL-12", "spoken", "Select and use appropriate registers for effective communication", undefined, "Y1-6"),

  // Reading: word reading
  o("WR-01", "word-reading", "Apply their growing knowledge of root words, prefixes and suffixes (morphology and etymology), as listed in English Appendix 1, both to read aloud and to understand the meaning of new words that they meet"),

  // Reading: comprehension
  o("RC-01", "comprehension", "Continue to read and discuss an increasingly wide range of fiction, poetry, plays, non-fiction and reference books or textbooks", "Maintain positive attitudes to reading and an understanding of what they read by:"),
  o("RC-02", "comprehension", "Read books that are structured in different ways and read for a range of purposes", "Maintain positive attitudes to reading and an understanding of what they read by:"),
  o("RC-03", "comprehension", "Increase their familiarity with a wide range of books, including myths, legends and traditional stories, modern fiction, fiction from our literary heritage, and books from other cultures and traditions", "Maintain positive attitudes to reading and an understanding of what they read by:"),
  o("RC-04", "comprehension", "Recommend books that they have read to their peers, giving reasons for their choices", "Maintain positive attitudes to reading and an understanding of what they read by:"),
  o("RC-05", "comprehension", "Identify and discuss themes and conventions in and across a wide range of writing", "Maintain positive attitudes to reading and an understanding of what they read by:"),
  o("RC-06", "comprehension", "Make comparisons within and across books", "Maintain positive attitudes to reading and an understanding of what they read by:"),
  o("RC-07", "comprehension", "Learn a wider range of poetry by heart", "Maintain positive attitudes to reading and an understanding of what they read by:"),
  o("RC-08", "comprehension", "Prepare poems and plays to read aloud and to perform, showing understanding through intonation, tone and volume so that the meaning is clear to an audience", "Maintain positive attitudes to reading and an understanding of what they read by:"),
  o("RC-09", "comprehension", "Check that the book makes sense to them, discussing their understanding and exploring the meaning of words in context", "Understand what they read by:"),
  o("RC-10", "comprehension", "Ask questions to improve their understanding", "Understand what they read by:"),
  o("RC-11", "comprehension", "Draw inferences such as inferring characters' feelings, thoughts and motives from their actions, and justify inferences with evidence", "Understand what they read by:"),
  o("RC-12", "comprehension", "Predict what might happen from details stated and implied", "Understand what they read by:"),
  o("RC-13", "comprehension", "Summarise the main ideas drawn from more than one paragraph, identifying key details that support the main ideas", "Understand what they read by:"),
  o("RC-14", "comprehension", "Identify how language, structure and presentation contribute to meaning", "Understand what they read by:"),
  o("RC-15", "comprehension", "Discuss and evaluate how authors use language, including figurative language, considering the impact on the reader"),
  o("RC-16", "comprehension", "Distinguish between statements of fact and opinion"),
  o("RC-17", "comprehension", "Retrieve, record and present information from non-fiction"),
  o("RC-18", "comprehension", "Participate in discussions about books that are read to them and those they can read for themselves, building on their own and others' ideas and challenging views courteously"),
  o("RC-19", "comprehension", "Explain and discuss their understanding of what they have read, including through formal presentations and debates, maintaining a focus on the topic and using notes where necessary"),
  o("RC-20", "comprehension", "Provide reasoned justifications for their views"),

  // Writing: transcription — spelling
  o("SP-01", "spelling", "Use further prefixes and suffixes and understand the guidance for adding them"),
  o("SP-02", "spelling", "Spell some words with 'silent' letters (e.g. knight, psalm, solemn)"),
  o("SP-03", "spelling", "Continue to distinguish between homophones and other words which are often confused"),
  o("SP-04", "spelling", "Use knowledge of morphology and etymology in spelling and understand that the spelling of some words needs to be learnt specifically, as listed in English Appendix 1"),
  o("SP-05", "spelling", "Use dictionaries to check the spelling and meaning of words"),
  o("SP-06", "spelling", "Use the first three or four letters of a word to check spelling, meaning or both of these in a dictionary"),
  o("SP-07", "spelling", "Use a thesaurus"),

  // Writing: handwriting
  o("HW-01", "handwriting", "Write legibly, fluently and with increasing speed by choosing which shape of a letter to use when given choices and deciding whether or not to join specific letters"),
  o("HW-02", "handwriting", "Write legibly, fluently and with increasing speed by choosing the writing implement that is best suited for a task"),

  // Writing: composition
  o("CP-01", "composition", "Identify the audience for and purpose of the writing, selecting the appropriate form and using other similar writing as models for their own", "Plan their writing by:"),
  o("CP-02", "composition", "Note and develop initial ideas, drawing on reading and research where necessary", "Plan their writing by:"),
  o("CP-03", "composition", "In writing narratives, consider how authors have developed characters and settings in what pupils have read, listened to or seen performed", "Plan their writing by:"),
  o("CP-04", "composition", "Select appropriate grammar and vocabulary, understanding how such choices can change and enhance meaning", "Draft and write by:"),
  o("CP-05", "composition", "In narratives, describe settings, characters and atmosphere and integrate dialogue to convey character and advance the action", "Draft and write by:"),
  o("CP-06", "composition", "Précis longer passages", "Draft and write by:"),
  o("CP-07", "composition", "Use a wide range of devices to build cohesion within and across paragraphs", "Draft and write by:"),
  o("CP-08", "composition", "Use further organisational and presentational devices to structure text and to guide the reader (e.g. headings, bullet points, underlining)", "Draft and write by:"),
  o("CP-09", "composition", "Assess the effectiveness of their own and others' writing", "Evaluate and edit by:"),
  o("CP-10", "composition", "Propose changes to vocabulary, grammar and punctuation to enhance effects and clarify meaning", "Evaluate and edit by:"),
  o("CP-11", "composition", "Ensure the consistent and correct use of tense throughout a piece of writing", "Evaluate and edit by:"),
  o("CP-12", "composition", "Ensure correct subject and verb agreement when using singular and plural, distinguishing between the language of speech and writing and choosing the appropriate register", "Evaluate and edit by:"),
  o("CP-13", "composition", "Proofread for spelling and punctuation errors"),
  o("CP-14", "composition", "Perform their own compositions, using appropriate intonation, volume and movement so that meaning is clear"),

  // Writing: vocabulary, grammar and punctuation
  o("GP-01", "vgp", "Recognise vocabulary and structures that are appropriate for formal speech and writing, including subjunctive forms"),
  o("GP-02", "vgp", "Use passive verbs to affect the presentation of information in a sentence"),
  o("GP-03", "vgp", "Use the perfect form of verbs to mark relationships of time and cause"),
  o("GP-04", "vgp", "Use expanded noun phrases to convey complicated information concisely"),
  o("GP-05", "vgp", "Use modal verbs or adverbs to indicate degrees of possibility"),
  o("GP-06", "vgp", "Use relative clauses beginning with who, which, where, when, whose, that or with an implied (i.e. omitted) relative pronoun"),
  o("GP-07", "vgp", "Use commas to clarify meaning or avoid ambiguity in writing"),
  o("GP-08", "vgp", "Use hyphens to avoid ambiguity"),
  o("GP-09", "vgp", "Use brackets, dashes or commas to indicate parenthesis"),
  o("GP-10", "vgp", "Use semi-colons, colons or dashes to mark boundaries between independent clauses"),
  o("GP-11", "vgp", "Use a colon to introduce a list"),
  o("GP-12", "vgp", "Punctuate bullet points consistently"),
  o("GP-13", "vgp", "Use and understand the grammatical terminology in English Appendix 2 accurately and appropriately in discussing their writing and reading"),

  // Appendix 2: Year 6 detail
  o("A2-01", "appendix-grammar", "Word: the difference between vocabulary typical of informal speech and vocabulary appropriate for formal speech and writing (e.g. find out – discover; ask for – request; go in – enter)", undefined, "Y6"),
  o("A2-02", "appendix-grammar", "Word: how words are related by meaning as synonyms and antonyms (e.g. big, large, little)", undefined, "Y6"),
  o("A2-03", "appendix-grammar", "Sentence: use of the passive to affect the presentation of information in a sentence (e.g. I broke the window in the greenhouse versus The window in the greenhouse was broken (by me))", undefined, "Y6"),
  o("A2-04", "appendix-grammar", "Sentence: the difference between structures typical of informal speech and structures appropriate for formal speech and writing (e.g. the use of question tags, or subjunctive forms such as If I were or Were they to come)", undefined, "Y6"),
  o("A2-05", "appendix-grammar", "Text: linking ideas across paragraphs using a wider range of cohesive devices: repetition of a word or phrase, grammatical connections (e.g. on the other hand, in contrast, as a consequence) and ellipsis", undefined, "Y6"),
  o("A2-06", "appendix-grammar", "Text: layout devices (e.g. headings, sub-headings, columns, bullets or tables) to structure text", undefined, "Y6"),
  o("A2-07", "appendix-grammar", "Punctuation: use of the semi-colon, colon and dash to mark the boundary between independent clauses", undefined, "Y6"),
  o("A2-08", "appendix-grammar", "Punctuation: use of the colon to introduce a list and use of semi-colons within lists", undefined, "Y6"),
  o("A2-09", "appendix-grammar", "Punctuation: punctuation of bullet points to list information", undefined, "Y6"),
  o("A2-10", "appendix-grammar", "Punctuation: how hyphens can be used to avoid ambiguity (e.g. man eating shark versus man-eating shark; recover versus re-cover)", undefined, "Y6"),
  o("A2-11", "appendix-grammar", "Terminology for pupils: subject, object, active, passive, synonym, antonym, ellipsis, hyphen, colon, semi-colon, bullet points", undefined, "Y6"),

  // Appendix 1: Years 5–6 spelling
  o("A1-01", "appendix-spelling", "Endings which sound like /ʃəs/ spelt -cious or -tious (e.g. vicious, ambitious)"),
  o("A1-02", "appendix-spelling", "Endings which sound like /ʃəl/ spelt -cial or -tial (e.g. official, partial)"),
  o("A1-03", "appendix-spelling", "Words ending in -ant, -ance/-ancy, -ent, -ence/-ency (e.g. observant, observance, innocent, innocence)"),
  o("A1-04", "appendix-spelling", "Words ending in -able and -ible; words ending in -ably and -ibly (e.g. adorable, possible, adorably, possibly)"),
  o("A1-05", "appendix-spelling", "Adding suffixes beginning with vowel letters to words ending in -fer (e.g. referring, referral, reference)"),
  o("A1-06", "appendix-spelling", "Use of the hyphen to join a prefix to a root word (e.g. co-ordinate, re-enter, co-own)"),
  o("A1-07", "appendix-spelling", "Words with the /iː/ sound spelt ei after c (e.g. deceive, receive, ceiling)"),
  o("A1-08", "appendix-spelling", "Words containing the letter string ough (e.g. ought, rough, cough, though, through, thorough, plough)"),
  o("A1-09", "appendix-spelling", "Words with 'silent' letters (e.g. doubt, island, lamb, solemn, thistle, knight)"),
  o("A1-10", "appendix-spelling", "Homophones and other words that are often confused (e.g. advice/advise, aisle/isle, affect/effect, practice/practise, stationary/stationery)"),
  o("A1-11", "appendix-spelling", "Words from the Years 5–6 statutory word list (e.g. accommodate, conscience, embarrass, rhythm, sincerely, vehicle)"),
];

const BY_CODE = new Map(OBJECTIVES.map((obj) => [obj.code, obj]));

export function getObjective(code: string): Objective | undefined {
  return BY_CODE.get(code);
}

export function isObjectiveCode(code: string): boolean {
  return BY_CODE.has(code);
}

/** Keep only codes that exist in the curriculum, de-duplicated, in their original order. */
export function validCodes(codes: readonly string[]): string[] {
  return [...new Set(codes.map((c) => c.trim().toUpperCase()))].filter(isObjectiveCode);
}

export function objectivesByStrand(strand: StrandId): Objective[] {
  return OBJECTIVES.filter((obj) => obj.strand === strand);
}

export function strandName(id: StrandId): string {
  return STRANDS.find((s) => s.id === id)?.name ?? id;
}

/** Plain-text list of every objective, used as stable (cacheable) context for the model. */
export function curriculumAsText(): string {
  return STRANDS.map((strand) => {
    const lines = objectivesByStrand(strand.id).map((obj) => `- ${obj.code}: ${obj.text}`);
    return `## ${strand.name}\n${lines.join("\n")}`;
  }).join("\n\n");
}
