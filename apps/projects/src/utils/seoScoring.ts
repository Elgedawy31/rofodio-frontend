import { z } from "zod";

export const SEOScoreParamsSchema = z.object({
  title: z.string(),
  metaDescription: z.string(),
  content: z.string(),
  images: z.array(
    z.object({
      src: z.string(),
      alt: z.string(),
      caption: z.string().optional(),
    })
  ),
  slug: z.string(),
  subtitle: z.string(),
  keyword: z.string(),
  wordCount: z.number(),
  inboundLinks: z.number(),
  outboundLinks: z.number(),
  domain: z.string(),
});

export type SEOScoreParams = z.infer<typeof SEOScoreParamsSchema>;
function isEffectivelyEmpty(input: string): boolean {
  return !input || input.trim().replace(/<[^>]*>/g, "").length === 0;
}
export interface ScoreDetail {
  score: number;
  passedRules: string[];
  failedRules: string[];
}

// Interface for score details
export class ScoreDetail {
  score: number;
  passedRules: string[];
  failedRules: string[];

  constructor(score: number, passedRules: string[], failedRules: string[]) {
    this.score = score;
    this.passedRules = passedRules;
    this.failedRules = failedRules;
  }
}

// Class for the overall SEO score
export class SEOScore {
  total: number;
  breakdown: { [key: string]: ScoreDetail };

  constructor(total: number, breakdown: { [key: string]: ScoreDetail }) {
    this.total = total;
    this.breakdown = breakdown;
  }
}

function rankSEOTitle(title: string): ScoreDetail {
  if (isEffectivelyEmpty(title)) {
    return new ScoreDetail(0, [], ["Title is empty."]);
  }
  title = title.toLowerCase();
  const powerWords = [
    "best",
    "top",
    "guide",
    "how to",
    "review",
    "tips",
    "secrets",
  ];

  let score = 5;
  const passedRules: string[] = [];
  const failedRules: string[] = [];

  // Title length
  const titleLength = title.length;
  score = Math.max(1, Math.min(10, Math.round(score)));

  if (titleLength > 30 && titleLength < 70) {
    score += 2;
    passedRules.push("Title length is acceptable (31-69 characters).");
  } else {
    score -= 1;
    failedRules.push(
      "Title length is not within the acceptable range (should be 31-69 characters)."
    );
  }

  // Contains number or year
  if (/\d/.test(title)) {
    score += 1;
    passedRules.push("Title contains a number or year.");
  } else {
    failedRules.push("Title does not contain a number or year.");
  }

  // Starts with a number
  if (/^\d/.test(title)) {
    score += 0.5;
    passedRules.push("Title starts with a number.");
  } else {
    failedRules.push("Title does not start with a number.");
  }
  // Contains power words
  let powerWordFound = false;
  for (let word of powerWords) {
    if (title.includes(word)) {
      score += 0.5;
      passedRules.push(`Title contains the power word "${word}".`);
      powerWordFound = true;
      break;
    }
  }
  if (!powerWordFound) {
    failedRules.push("Title does not contain any power words.");
  }

  // Use of brackets or parentheses
  if (/[\[\(\]\)]/.test(title)) {
    score += 0.5;
    passedRules.push("Title uses brackets or parentheses.");
  } else {
    failedRules.push("Title does not use brackets or parentheses.");
  }

  score = Math.max(1, Math.min(10, Math.round(score)));

  return new ScoreDetail(score, passedRules, failedRules);
}

function rankMetaDescriptionLength(description: string): ScoreDetail {
  if (isEffectivelyEmpty(description)) {
    return new ScoreDetail(0, [], ["Meta description is empty."]);
  }
  const length = description.length;
  const idealRange = { min: 120, max: 200 };
  const acceptableRange = { min: 70, max: 320 };

  let score = 4;
  const passedRules: string[] = [];
  const failedRules: string[] = [];

  if (length >= idealRange.min && length <= idealRange.max) {
    score += 5;
    passedRules.push(
      "Meta description length is optimal (120-160 characters)."
    );
  } else if (length >= acceptableRange.min && length <= acceptableRange.max) {
    score += length < idealRange.min ? 4 : 3;
    passedRules.push(
      "Meta description length is acceptable (70-320 characters)."
    );
    failedRules.push(
      "Meta description length is not optimal (should be 120-160 characters)."
    );
  } else if (length > 35 && length < acceptableRange.min) {
    score += 2;
    failedRules.push(
      "Meta description is too short (should be at least 70 characters)."
    );
  } else {
    score += 1;
    failedRules.push(
      "Meta description is too short (should be at least 70 characters)."
    );
  }

  // Additional factors
  if (length > 35) {
    if (/\d/.test(description)) {
      score += 0.5;
      passedRules.push("Meta description contains a number.");
    } else {
      failedRules.push("Meta description does not contain a number.");
    }

    const actionWords = [
      "discover",
      "learn",
      "find",
      "get",
      "explore",
      "see",
      "free",
      "generate",
      "effortless",
      "imagine",
      "secret",
      "groundbreaking",
      "powerful",
      "blooming",
      "valuable",
      "wonderful",
      "never",
      "instant",
      "convert",
      "guaranteed",
      "essential",
    ];
    if (actionWords.some((word) => description.toLowerCase().includes(word))) {
      score += 0.5;
      passedRules.push("Meta description contains action words.");
    } else {
      failedRules.push("Meta description does not contain action words.");
    }
  }

  score = Math.round(score);

  return new ScoreDetail(score, passedRules, failedRules);
}

function rankContentReadability(content: string): ScoreDetail {
  if (isEffectivelyEmpty(content)) {
    return new ScoreDetail(0, [], ["Content is empty."]);
  }

  const sentences = content.match(/[^.!?]+[.!?]+/g) || [];
  const words = content.match(/\b\w+\b/g) || [];
  const wordCount = words.length;
  const sentenceCount = sentences.length || 1; // Prevent division by zero

  let score = 100; // Start with a maximum score of 100
  const passedRules: string[] = [];
  const failedRules: string[] = [];

  // **1. Average Sentence Length**
  const avgSentenceLength = wordCount / sentenceCount;
  if (avgSentenceLength <= 20) {
    passedRules.push("Average sentence length is optimal (≤ 20 words).");
  } else if (avgSentenceLength <= 25) {
    score -= 10;
    failedRules.push(
      "Average sentence length is slightly long. Aim for sentences with ≤ 20 words."
    );
  } else {
    score -= 20;
    failedRules.push(
      "Average sentence length is too long. Break up long sentences for better readability."
    );
  }

  // **2. Use of Passive Voice**
  const passiveVoiceMatches =
    content.match(/\b(is|are|was|were|be|been|being|am)\b\s+\b\w+ed\b/gi) || [];
  const passiveVoicePercentage =
    (passiveVoiceMatches.length / sentenceCount) * 100;
  if (passiveVoicePercentage <= 10) {
    passedRules.push("Limited use of passive voice (≤ 10% of sentences).");
  } else {
    score -= 10;
    failedRules.push(
      "High use of passive voice. Use active voice to improve readability."
    );
  }

  // **3. Use of Transition Words**
  const transitionWords = [
    "and",
    "but",
    "or",
    "so",
    "because",
    "however",
    "therefore",
    "moreover",
    "furthermore",
    "nevertheless",
    "for example",
    "for instance",
    "in addition",
    "on the other hand",
    "in conclusion",
    "first",
    "second",
    "third",
    "next",
    "finally",
  ];
  const transitionRegex = new RegExp(
    `\\b(${transitionWords.join("|")})\\b`,
    "gi"
  );
  const sentencesWithTransition = sentences.filter((sentence) =>
    transitionRegex.test(sentence)
  );
  const transitionPercentage =
    (sentencesWithTransition.length / sentenceCount) * 100;
  if (transitionPercentage >= 30) {
    passedRules.push("Good use of transition words (≥ 30% of sentences).");
  } else {
    score -= 3;
    failedRules.push(
      "Low use of transition words. Use them to improve flow and readability."
    );
  }

  // **4. Paragraph Length**
  // Get all <p> tags content
  const pTagRegex = /<p>([^<]*)<\/p>/g;
  const paragraphs = [...content.matchAll(pTagRegex)].map((match) =>
    match[1].trim()
  );

  // Filter out empty paragraphs
  const validParagraphs = paragraphs.filter((p) => p.length > 0);

  // Check paragraph lengths (using words count)
  const longParagraphs = validParagraphs.filter(
    (p) => p.split(/\s+/).length > 150
  ).length;

  if (longParagraphs === 0) {
    passedRules.push("Paragraph lengths are optimal.");
  } else {
    score -= 10;
    failedRules.push(
      "Some paragraphs are too long (> 150 words). Consider breaking them up."
    );
  }

  // **5. Use of Complex Words**
  const complexWords = words.filter((word) => word.length > 12);
  const complexWordPercentage = (complexWords.length / wordCount) * 100;
  if (complexWordPercentage <= 5) {
    passedRules.push("Limited use of complex words (≤ 5%).");
  } else {
    score -= 10;
    failedRules.push(
      "High use of complex words. Use simpler language for better readability."
    );
  }
  score = score / 10;

  return new ScoreDetail(score, passedRules, failedRules);
}

function extractLinks(content: string): string[] {
  const links: string[] = [];

  // Regex to match URLs in href attributes of <a> tags
  const anchorTagRegex = /<a\s+(?:[^>]*?\s+)?href="([^"]*)"/gi;

  // Extract URLs from <a> tags only
  const anchorTagMatches = content.matchAll(anchorTagRegex);
  for (const match of anchorTagMatches) {
    if (match[1] && !links.includes(match[1])) {
      links.push(match[1]);
    }
  }
  return links;
}

function rankInboundLinks(content: string, domain: string): ScoreDetail {
  if (isEffectivelyEmpty(content)) {
    return new ScoreDetail(
      0,
      [],
      ["Content is empty, cannot evaluate internal links."]
    );
  }
  const links = extractLinks(content);
  const internalLinks = links.filter(
    (link) => link.includes(domain) || link.startsWith("/")
  );
  const internalLinkCount = internalLinks.length;

  let score;
  const passedRules: string[] = [];
  const failedRules: string[] = [];

  if (internalLinkCount == 0) {
    score = 10;
    failedRules.push("No related articals found ");
  } else if (internalLinkCount >= 3 && internalLinkCount <= 5) {
    score = 10;
    passedRules.push("Optimal number of internal links (3-5).");
  } else if (internalLinkCount > 5) {
    score = 8;
    passedRules.push("Number of internal links is high (>5).");
    failedRules.push(
      "Consider reducing internal links to 3-5 for optimal SEO."
    );
  } else if (internalLinkCount > 0) {
    score = 5;
    failedRules.push("Not enough internal links. Aim for at least 3.");
  } else {
    score = 0;
    failedRules.push(
      "No internal links found. Add internal links to improve SEO."
    );
  }

  return new ScoreDetail(score, passedRules, failedRules);
}

function rankOutboundLinks(content: string, domain: string): ScoreDetail {
  if (isEffectivelyEmpty(content)) {
    return new ScoreDetail(
      0,
      [],
      ["Content is empty, cannot evaluate external  links."]
    );
  }
  const links = extractLinks(content);
  const externalLinks = links.filter(
    (link) => !link.includes(domain) && !link.startsWith("/")
  );
  const externalLinkCount = externalLinks.length;

  let score;
  const passedRules = [];
  const failedRules = [];

  if (externalLinkCount >= 2 && externalLinkCount <= 4) {
    score = 10;
    passedRules.push("Optimal number of external links (2-4).");
  } else if (externalLinkCount > 4) {
    score = 8;
    passedRules.push("Number of external links is high (>4).");
    failedRules.push(
      "Consider reducing external links to 2-4 for optimal SEO."
    );
  } else if (externalLinkCount > 0) {
    score = 5;
    failedRules.push("Not enough external links. Aim for at least 2.");
  } else {
    score = 0;
    failedRules.push(
      "No external links found. Add external links to authoritative sources."
    );
  }

  return new ScoreDetail(score, passedRules, failedRules);
}

function rankTextLength(content: string): ScoreDetail {
  if (isEffectivelyEmpty(content)) {
    return new ScoreDetail(
      0,
      [],
      ["Content is empty, cannot evaluate text length."]
    );
  }
  let score;
  const passedRules: string[] = [];
  const failedRules: string[] = [];
  const words = content.match(/\b\w+\b/g) || [];
  const wordCount = words.length;
  if (wordCount >= 300 && wordCount <= 1500) {
    score = 10;
    passedRules.push("Optimal text length (300-1500 words).");
  } else if (wordCount > 1500) {
    score = 8;
    passedRules.push("Text length is high (>1500 words).");
    failedRules.push(
      "Consider shortening the content to 1500 words for optimal engagement."
    );
  } else {
    score = Math.min(10, wordCount / 30);
    failedRules.push(
      "Text length is too short (<300 words). Aim for at least 300 words."
    );
  }

  return new ScoreDetail(score, passedRules, failedRules);
}

function rankKeywordInIntroduction(
  content: string,
  keyword: string
): ScoreDetail {
  if (isEffectivelyEmpty(content) || isEffectivelyEmpty(keyword)) {
    return new ScoreDetail(
      0,
      [],
      ["Content or keyword is empty, cannot evaluate keyword in introduction."]
    );
  }
  const paragraphs = content
    .split("\n")
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  let introductionParagraph = "";

  const passedRules: string[] = [];
  const failedRules: string[] = [];

  // Regex to detect headings (e.g., lines that are all caps or start with 'Section', 'Chapter', etc.)
  const headingRegex =
    /^(introduction|section\s+\d+|chapter\s+\d+|[A-Z\s]{2,})$/i;

  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i];
    if (headingRegex.test(p)) {
      continue; // Skip headings
    } else {
      introductionParagraph = p.toLowerCase();
      break;
    }
  }

  let score;
  if (introductionParagraph.includes(keyword.toLowerCase())) {
    score = 10;
    passedRules.push("Keyword found in the introduction.");
  } else {
    score = 0;
    failedRules.push(
      "Keyword not found in the introduction. Include it for better SEO."
    );
  }

  return new ScoreDetail(score, passedRules, failedRules);
}

function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function rankKeywordDensity(content: string, keyword: string): ScoreDetail {
  if (isEffectivelyEmpty(content) || isEffectivelyEmpty(keyword)) {
    return new ScoreDetail(
      0,
      [],
      ["Content or keyword is empty, cannot evaluate keyword density."]
    );
  }
  const contentLower = content.toLowerCase();
  const keywordLower = keyword.toLowerCase().trim();

  // Escape regex special characters in the keyword
  const escapedKeyword = escapeRegExp(keywordLower);

  // Replace spaces in keyword with \s+ to match any whitespace
  const keywordPattern = escapedKeyword.replace(/\s+/g, "\\s+");

  // Create a regex to match the keyword as a whole phrase
  const regex = new RegExp(`\\b${keywordPattern}\\b`, "g");

  const keywordOccurrences = (contentLower.match(regex) || []).length;
  const totalWords = contentLower
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
  const density = keywordOccurrences / totalWords;


  let score;
  const passedRules: string[] = [];
  const failedRules: string[] = [];

  if (density >= 0.01 && density <= 0.09) {
    score = 10;
    passedRules.push(
      `Keyword density is optimal (${(density * 100).toFixed(2)}%).`
    );
  } else if (density > 0 && density <= 0.1) {
    score = 7;
    failedRules.push(
      `Keyword density is acceptable but not optimal (${(density * 100).toFixed(
        2
      )}%). Aim for 1%-9%.`
    );
  } else if (density > 0.1) {
    score = 3;
    failedRules.push(
      `Keyword density is too high (${(density * 100).toFixed(
        2
      )}%). Avoid keyword stuffing.`
    );
  } else {
    score = 0;
    failedRules.push(
      "Keyword not found in content. Include the keyword naturally throughout your content."
    );
  }

  return new ScoreDetail(score, passedRules, failedRules);
}

function rankKeywordInMetaDescription(
  metaDescription: string,
  keyword: string
): ScoreDetail {
  if (isEffectivelyEmpty(metaDescription) || isEffectivelyEmpty(keyword)) {
    return new ScoreDetail(
      0,
      [],
      [
        "Meta description or keyword is empty, cannot evaluate keyword in meta description.",
      ]
    );
  }
  metaDescription = metaDescription.toLowerCase();
  keyword = keyword.toLowerCase();
  let score = 1;
  const passedRules = [];
  const failedRules = [];

  if (metaDescription.includes(keyword)) {
    score += 4.5;
    passedRules.push("Keyword found in meta description.");

    const keywordIndex = metaDescription.indexOf(keyword);
    if (keywordIndex === 0) {
      score += 2;
      passedRules.push("Keyword is at the beginning of the meta description.");
    } else if (keywordIndex <= metaDescription.length / 3) {
      score += 2;
      passedRules.push(
        "Keyword is in the first third of the meta description."
      );
    } else {
      failedRules.push(
        "Keyword is not in the first third of the meta description."
      );
    }

    const words = metaDescription.split(/\s+/);
    if (words.includes(keyword)) {
      score += 1;
      passedRules.push("Keyword is a standalone word in the meta description.");
    }

    const keywordCount = (metaDescription.match(new RegExp(keyword, "g")) || [])
      .length;
    const density = keywordCount / words.length;
    if (density > 0.01 && density <= 0.05) {
      score += 2;
      passedRules.push(
        "Keyword density in meta description is optimal (1%-5%)."
      );
    } else if (density > 0 && density <= 0.06) {
      score += 1;
      failedRules.push(
        `Keyword density in meta description is acceptable but not optimal. Aim for 1%-5%. yours is ${density}`
      );
    }

    const variations = [
      keyword + "s",
      keyword + "es",
      keyword + "ing",
      keyword.replace(/y$/, "ies"),
    ];
    for (let variation of variations) {
      if (metaDescription.includes(variation)) {
        score += 0.5;
        passedRules.push(
          `Meta description includes a variation of the keyword ("${variation}").`
        );
        break;
      }
    }

    if (
      metaDescription.includes("?") &&
      metaDescription.indexOf("?") > keywordIndex
    ) {
      score += 0.5;
      passedRules.push(
        "Meta description contains a question mark after the keyword."
      );
    }
  } else {
    failedRules.push("Keyword not found in meta description.");
  }

  score = Math.min(10, score);

  return new ScoreDetail(score, passedRules, failedRules);
}

// Change in the backend version too (rankKeywordInSlug)
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim();
}

function getWordVariations(word: string): string[] {
  // Handle common word variations
  const variations = [word];
  if (word.endsWith("s")) variations.push(word.slice(0, -1));
  if (word.endsWith("es")) variations.push(word.slice(0, -2));
  if (word.endsWith("ies")) variations.push(word.slice(0, -3) + "y");
  if (word.endsWith("ing")) variations.push(word.slice(0, -3));
  return variations;
}

function findMatchingWords(
  slugWords: string[],
  keywordWords: string[]
): {
  exactMatches: string[];
  partialMatches: string[];
} {
  const exactMatches: string[] = [];
  const partialMatches: string[] = [];

  for (const keywordWord of keywordWords) {
    const variations = getWordVariations(keywordWord);
    const found = slugWords.some((slugWord) =>
      variations.some((variation) => slugWord === variation)
    );

    if (found) {
      exactMatches.push(keywordWord);
    } else {
      // Check for partial matches (e.g., "renewable" in "renewables")
      const partialFound = slugWords.some((slugWord) =>
        variations.some(
          (variation) =>
            slugWord.includes(variation) || variation.includes(slugWord)
        )
      );
      if (partialFound) {
        partialMatches.push(keywordWord);
      }
    }
  }

  return { exactMatches, partialMatches };
}

export function rankKeywordInSlug(slug: string, keyword: string): ScoreDetail {
  if (isEffectivelyEmpty(slug) || isEffectivelyEmpty(keyword)) {
    return {
      score: 0,
      passedRules: [],
      failedRules: [
        "Slug or keyword is empty, cannot evaluate keyword in slug.",
      ],
    };
  }

  const normalizedSlug = normalizeText(slug);
  const normalizedKeyword = normalizeText(keyword);

  const slugWords = normalizedSlug.split("-").filter((word) => word.length > 0);
  const keywordWords = normalizedKeyword
    .split(/\s+/)
    .filter((word) => word.length > 0);

  let score = 7.5;
  const passedRules: string[] = [];
  const failedRules: string[] = [];

  // Enhanced word matching
  const { exactMatches, partialMatches } = findMatchingWords(
    slugWords,
    keywordWords
  );
  const totalMatches = exactMatches.length + partialMatches.length * 0.5;
  const matchPercentage = totalMatches / keywordWords.length;

  // Keyword presence scoring
  if (matchPercentage === 1) {
    score += 2;
    passedRules.push(
      "All keyword words are present in the slug (including variations)."
    );
  } else if (matchPercentage >= 0.75) {
    score += 1.5;
    passedRules.push("Most keyword words are present in the slug.");
  } else if (matchPercentage >= 0.5) {
    score += 1;
    passedRules.push("Some keyword words are present in the slug.");
  } else {
    failedRules.push("Not enough keyword words present in the slug.");
  }

  // Word order and proximity scoring
  const keywordPattern = keywordWords
    .map((word) => `(${getWordVariations(word).join("|")})`)
    .join("[-]?");
  const keywordRegex = new RegExp(keywordPattern);

  if (normalizedSlug.match(keywordRegex)) {
    score += 1.5;
    passedRules.push(
      "Keyword words appear in correct order or close proximity."
    );
  }

  // Length optimization
  const optimalLength = 10;
  if (slugWords.length <= optimalLength) {
    score += 1;
    passedRules.push("Slug length is optimal.");
  } else if (slugWords.length <= optimalLength + 3) {
    score += 0.5;
    passedRules.push("Slug length is acceptable.");
  } else {
    failedRules.push("Slug is too long. Consider shortening it.");
  }

  // Stop words analysis
  const stopWords = new Set([
    "a",
    "an",
    "the",
    "in",
    "on",
    "at",
    "for",
    "to",
    "and",
  ]); // wrong add , 'of'
  const stopWordCount = slugWords.filter((word) => stopWords.has(word)).length;
  const stopWordPercentage = stopWordCount / slugWords.length;

  if (stopWordCount === 0) {
    score += 1;
    passedRules.push("No stop words in slug.");
  } else if (stopWordPercentage <= 0.2) {
    score += 0.5;
    passedRules.push("Acceptable number of stop words.");
  } else {
    failedRules.push("Too many stop words. Consider removing some.");
    score -= 0.5;
  }

  // Position bonus
  const firstKeywordVariations = getWordVariations(keywordWords[0]);
  if (
    firstKeywordVariations.some((variation) => slugWords[0].includes(variation))
  ) {
    score += 1;
    passedRules.push("Primary keyword word appears at the beginning.");
  }

  // Final score normalization
  score = Math.max(0, Math.min(10, Math.round(score * 2) / 2));

  return { score, passedRules, failedRules };
}

function rankSEOTitleWidth(title: string): ScoreDetail {
  if (isEffectivelyEmpty(title)) {
    return new ScoreDetail(
      0,
      [],
      ["Title is empty, cannot evaluate title width."]
    );
  }
  const titleLength = title.length;
  let score;
  const passedRules = [];
  const failedRules = [];

  if (titleLength >= 50 && titleLength <= 100) {
    score = 10;
    passedRules.push("Title width is optimal (50-100 characters).");
  } else if (titleLength >= 40 && titleLength <= 120) {
    score = 9.5;
    passedRules.push("Title width is acceptable (40-100 characters).");
    failedRules.push("Title width is not optimal. Aim for 50-100 characters.");
  } else {
    score = 5;
    failedRules.push(
      "Title width is outside the acceptable range (should be 40-100 characters)."
    );
  }

  return new ScoreDetail(score, passedRules, failedRules);
}

function rankKeyphraseDistribution(
  content: string,
  keyphrase: string
): ScoreDetail {
  if (isEffectivelyEmpty(content) || isEffectivelyEmpty(keyphrase)) {
    return new ScoreDetail(
      0,
      [],
      ["Content or keyphrase is empty, cannot evaluate keyphrase distribution."]
    );
  }

  content = content.toLowerCase();
  keyphrase = keyphrase.toLowerCase();

  const paragraphs = content.split("\n\n");
  const keyphraseRegex = new RegExp(keyphrase, "g");
  const keyphraseCount = (content.match(keyphraseRegex) || []).length;
  const wordCount = content.split(/\s+/).length;
  const keyphraseFrequency = keyphraseCount / wordCount;

  let score = 4;
  const passedRules: string[] = [];
  const failedRules: string[] = [];

  // Overall keyphrase frequency
  if (keyphraseFrequency >= 0.01 && keyphraseFrequency <= 0.08) {
    score += 1.5;
    passedRules.push("Keyphrase frequency is optimal (1%-8%).");
  } else if (keyphraseFrequency > 0 && keyphraseFrequency <= 0.1) {
    score += 1.3;
    failedRules.push(
      "Keyphrase frequency is acceptable but not optimal. Aim for 1%-8%."
    );
  } else if (keyphraseFrequency > 0.1) {
    failedRules.push(
      `Keyphrase frequency is too high (${keyphraseFrequency}). Avoid keyword stuffing.`
    );
  } else {
    failedRules.push("Keyphrase not found in content.");
  }

  // Keyphrase in first paragraph
  if (paragraphs[0] && paragraphs[0].includes(keyphrase)) {
    score += 1;
    passedRules.push("Keyphrase found in the first paragraph.");
  } else {
    failedRules.push("Keyphrase not found in the first paragraph.");
  }

  // Keyphrase in last paragraph
  if (
    paragraphs[paragraphs.length - 1] &&
    paragraphs[paragraphs.length - 1].includes(keyphrase)
  ) {
    score += 0.5;
    passedRules.push("Keyphrase found in the last paragraph.");
  } else {
    failedRules.push("Keyphrase not found in the last paragraph.");
  }

  // Distribution across paragraphs
  const paragraphsWithKeyphrase = paragraphs.filter((p) =>
    p.includes(keyphrase)
  ).length;
  const distributionRatio = paragraphsWithKeyphrase / paragraphs.length;
  if (distributionRatio >= 0.5) {
    score += 1.5;
    passedRules.push("Keyphrase is well distributed across the content.");
  } else if (distributionRatio >= 0.3) {
    score += 1;
    failedRules.push(
      "Keyphrase distribution is moderate. Aim for inclusion in more paragraphs."
    );
  } else if (distributionRatio > 0) {
    score += 0.5;
    failedRules.push(
      "Keyphrase distribution is low. Include it in more paragraphs."
    );
  } else {
    failedRules.push("Keyphrase not found in any paragraphs.");
  }

  // Keyphrase in headings
  const headings = content.match(/<h[1-6]>.*?<\/h[1-6]>/gi) || [];
  const headingsWithKeyphrase = headings.filter((h) =>
    h.toLowerCase().includes(keyphrase)
  ).length;
  if (headingsWithKeyphrase > 0) {
    score += Math.min(1, headingsWithKeyphrase * 0.25);
    passedRules.push(`Keyphrase found in ${headingsWithKeyphrase} heading(s).`);
  } else {
    failedRules.push("Keyphrase not found in any headings.");
  }

  // Variation in keyphrase usage
  const keyphraseVariations = [
    keyphrase,
    keyphrase.split(" ").reverse().join(" "),
    ...keyphrase.split(" ").map((word) => word + "s"),
  ];
  const variationCount = keyphraseVariations.filter((v) =>
    content.includes(v)
  ).length;
  score += Math.min(1, variationCount * 0.25);
  if (variationCount > 0) {
    passedRules.push(`Found ${variationCount} variations of the keyphrase.`);
  } else {
    failedRules.push("No variations of the keyphrase found.");
  }

  // Natural language proximity
  const wordsAroundKeyphrase =
    content.match(new RegExp(`.{0,50}${keyphrase}.{0,50}`, "g")) || [];
  const naturalUsageScore = wordsAroundKeyphrase.reduce((sum, phrase) => {
    return sum + (phrase.split(" ").length > 10 ? 0.1 : 0);
  }, 0);
  score += Math.min(0.5, naturalUsageScore);
  if (naturalUsageScore > 0) {
    passedRules.push("Keyphrase used naturally in content.");
  } else {
    failedRules.push(
      "Keyphrase usage may not be natural. Ensure it flows within the content."
    );
  }

  score = Math.min(7, Math.round(score * 2) / 2);

  return new ScoreDetail(score, passedRules, failedRules);
}

function rankImageKeywordSEO(
  images: SEOScoreParams["images"],
  targetKeyword: string
): ScoreDetail {
  if (!images || images.length === 0 || isEffectivelyEmpty(targetKeyword)) {
    return new ScoreDetail(
      0,
      [],
      ["Images or target keyword is empty, cannot evaluate image keyword SEO."]
    );
  }
  if (!images || images.length === 0) {
    return {
      score: 0,
      passedRules: [],
      failedRules: [
        "No images found. Include images with appropriate keywords for better SEO.",
      ],
    };
  }

  targetKeyword = targetKeyword.toLowerCase();
  const keywordWords = targetKeyword.split(/\s+/);
  let totalScore = 0;
  let totalPassedRules: any[] = [];
  let totalFailedRules: any[] = [];

  for (let i = 0; i < images.length; i++) {
    let imageScore = 0;
    const passedRules = [];
    const failedRules = [];

    const image = images[i];
    const altText = (image.alt || "").toLowerCase();
    const fileName = (
      image.src.split("/").pop()?.split("?")[0] || ""
    ).toLowerCase();
    const caption = (image.caption || "").toLowerCase();

    // File name format
    if (/^[a-z0-9_.-]+$/.test(fileName)) {
      imageScore += 1;
      passedRules.push(`Image ${i + 1}: File name is SEO-friendly.`);
    } else {
      failedRules.push(`Image ${i + 1}: File name is not SEO-friendly.`);
    }

    // Keyword in alt text
    if (altText.includes(targetKeyword)) {
      imageScore += 3;
      passedRules.push(`Image ${i + 1}: Alt text contains the target keyword.`);
    } else {
      const altTextKeywordCount = keywordWords.filter((word) =>
        altText.includes(word)
      ).length;
      if (altTextKeywordCount > 0) {
        imageScore += (altTextKeywordCount / keywordWords.length) * 3;
        passedRules.push(
          `Image ${i + 1}: Alt text contains some keyword words.`
        );
        failedRules.push(
          `Image ${i + 1}: Alt text does not contain all keyword words.`
        );
      } else {
        failedRules.push(
          `Image ${i + 1}: Alt text does not contain the target keyword.`
        );
      }
    }

    // Keyword in file name
    const fileNameWords = fileName.split(/[-_]/).filter(Boolean);
    const fileNameKeywordCount = keywordWords.filter((word) =>
      fileNameWords.includes(word)
    ).length;
    if (fileNameKeywordCount > 0) {
      imageScore += (fileNameKeywordCount / keywordWords.length) * 2;
      passedRules.push(
        `Image ${i + 1}: File name contains some keyword words.`
      );
    } else {
      failedRules.push(
        `Image ${i + 1}: File name does not contain the target keyword.`
      );
    }

    // Keyword in caption
    if (caption !== altText) {
      if (caption.includes(targetKeyword)) {
        imageScore += 1;
        passedRules.push(
          `Image ${i + 1}: Caption contains the target keyword.`
        );
      } else {
        const captionWords = new Set(caption.split(/\s+/));
        const captionKeywordCount = keywordWords.filter((word) =>
          captionWords.has(word)
        ).length;
        if (captionKeywordCount > 0) {
          imageScore += (captionKeywordCount / keywordWords.length) * 1;
          passedRules.push(
            `Image ${i + 1}: Caption contains some keyword words.`
          );
        } else {
          failedRules.push(
            `Image ${i + 1}: Caption does not contain the target keyword.`
          );
        }
      }
    }

    // Alt text length
    const altTextWords = altText.split(/\s+/).length;
    if (altTextWords >= 4 && altTextWords <= 20) {
      imageScore += 2;
      passedRules.push(
        `Image ${i + 1}: Alt text length is optimal (4-13 words).`
      );
    } else if (altTextWords > 0) {
      imageScore += 1;
      passedRules.push(`Image ${i + 1}: Alt text length is acceptable.`);
      failedRules.push(
        `Image ${i + 1}: Alt text length is not optimal (should be 4-13 words).`
      );
    } else {
      failedRules.push(`Image ${i + 1}: Alt text is missing.`);
    }

    totalScore += imageScore;
    totalPassedRules = totalPassedRules.concat(passedRules);
    totalFailedRules = totalFailedRules.concat(failedRules);
  }

  let averageScore = totalScore / images.length;
  let finalScore = Math.min(10, Math.max(0, Math.round(averageScore * 2) / 2));

  return {
    score: finalScore,
    passedRules: totalPassedRules,
    failedRules: totalFailedRules,
  };
}

function rankKeywordInSubtitle(subtitle: string, keyword: string): ScoreDetail {
  if (isEffectivelyEmpty(subtitle) || isEffectivelyEmpty(keyword)) {
    return new ScoreDetail(
      0,
      [],
      ["Subtitle or keyword is empty, cannot evaluate keyword in subtitle."]
    );
  }

  subtitle = subtitle.toLowerCase().trim();
  keyword = keyword.toLowerCase().trim();

  let score = 1;
  const passedRules: string[] = [];
  const failedRules: string[] = [];

  const subtitleWords = subtitle.split(/\s+/);
  const keywordWords = keyword.split(/\s+/);

  if (subtitle.includes(keyword)) {
    score += 1.5;
    passedRules.push("Subtitle contains the full keyword.");
  } else {
    const presentWordCount = keywordWords.filter((word) =>
      subtitleWords.includes(word)
    ).length;
    const keywordCoverage = presentWordCount / keywordWords.length;
    if (keywordCoverage >= 0.75) {
      score += 1;
      passedRules.push("Subtitle contains most keyword words.");
    } else if (keywordCoverage >= 0.5) {
      score += 0.5;
      passedRules.push("Subtitle contains some keyword words.");
      failedRules.push("Subtitle does not contain all keyword words.");
    } else {
      failedRules.push("Subtitle does not contain the keyword.");
    }
  }

  const keywordPosition = subtitle.indexOf(keywordWords[0]);
  if (keywordPosition === 0) {
    score += 1;
    passedRules.push("Keyword is at the beginning of the subtitle.");
  } else if (keywordPosition > 0 && keywordPosition <= subtitle.length / 2) {
    score += 0.5;
    passedRules.push("Keyword is present in the subtitle.");
  } else {
    failedRules.push("Keyword is not present in the subtitle.");
  }

  if (subtitleWords.length >= 3 && subtitleWords.length <= 8) {
    score += 0.75;
    passedRules.push("Subtitle length is optimal (3-8 words).");
  } else if (subtitleWords.length > 8 && subtitleWords.length <= 12) {
    score += 0.5;
    passedRules.push("Subtitle length is acceptable (9-12 words).");
    failedRules.push("Subtitle is a bit long. Consider shortening it.");
  } else {
    failedRules.push("Subtitle length is not optimal (should be 3-8 words).");
  }

  const powerWords = [
    "best",
    "top",
    "essential",
    "ultimate",
    "complete",
    "guide",
    "how",
    "why",
  ];
  const containsPowerWord = powerWords.some((word) =>
    subtitleWords.includes(word)
  );
  const containsNumber = /\d/.test(subtitle);
  if (containsPowerWord) {
    score += 0.5;
    passedRules.push("Subtitle contains a power word.");
  } else if (containsNumber) {
    score += 0.5;
    passedRules.push("Subtitle contains a number.");
  } else {
    failedRules.push("Subtitle does not contain power words or numbers.");
  }

  const variations = [
    keyword,
    ...keywordWords.map((word) => word + "s"),
    keywordWords.reverse().join(" "),
  ];
  const usesVariation = variations.some(
    (variation) => subtitle.includes(variation) && variation !== keyword
  );
  if (usesVariation) {
    score += 0.75;
    passedRules.push("Subtitle includes a variation of the keyword.");
  } else {
    failedRules.push("Subtitle does not include variations of the keyword.");
  }

  const keywordDensity =
    (subtitle.match(new RegExp(keyword, "g")) || []).length /
    subtitleWords.length;
  if (keywordDensity <= 0.3) {
    score += 0.5;
    passedRules.push("Keyword density in subtitle is optimal (≤ 30%).");
  } else {
    failedRules.push(
      "Keyword density in subtitle is too high. Avoid keyword stuffing."
    );
  }

  score = Math.min(5, Math.round(score * 2) / 2);

  return new ScoreDetail(score, passedRules, failedRules);
}

// Main SEO Scoring Function
export function calculateSEOScore(params: SEOScoreParams): SEOScore {
  const {
    title,
    metaDescription,
    content,
    images,
    slug,
    subtitle,
    keyword,
    domain,
  } = params;
  // Check if all inputs are empty
  if (
    isEffectivelyEmpty(title) &&
    isEffectivelyEmpty(metaDescription) &&
    isEffectivelyEmpty(content) &&
    isEffectivelyEmpty(slug) &&
    isEffectivelyEmpty(subtitle) &&
    isEffectivelyEmpty(keyword) &&
    (!images || images.length === 0)
  ) {
    return new SEOScore(0, {
      emptyInput: {
        score: 0,
        passedRules: [],
        failedRules: [
          "All inputs are empty. Please provide content to analyze.",
        ],
      },
    });
  }
  const scores = {
    titleScore: rankSEOTitle(title),
    metaDescriptionLengthScore: rankMetaDescriptionLength(metaDescription),
    readabilityScore: rankContentReadability(content),
    internalLinksScore: rankInboundLinks(content, domain),
    externalLinksScore: rankOutboundLinks(content, domain),
    textLengthScore: rankTextLength(content),
    keywordInIntroScore: rankKeywordInIntroduction(content, keyword),
    keywordDensityScore: rankKeywordDensity(content, keyword),
    keywordInMetaDescriptionScore: rankKeywordInMetaDescription(
      metaDescription,
      keyword
    ),
    keywordInSlugScore: rankKeywordInSlug(slug, keyword),
    seoTitleWidthScore: rankSEOTitleWidth(title),
    keyphraseDistributionScore: rankKeyphraseDistribution(content, keyword),
    imageKeywordScore: rankImageKeywordSEO(images, keyword),
  };

  const weights = {
    titleScore: 0.1, // 10%
    metaDescriptionLengthScore: 0.1, // 10%
    readabilityScore: 0.1, // 5%
    internalLinksScore: 0.05, // 5%
    externalLinksScore: 0.05, // 5%
    textLengthScore: 0.05, // 5%
    keywordInIntroScore: 0.05, // 5%
    keywordDensityScore: 0.1, // 10%
    keywordInMetaDescriptionScore: 0.1, // 10%
    keywordInSlugScore: 0.1, // 10%
    seoTitleWidthScore: 0.05, // 5%
    keyphraseDistributionScore: 0.1, // 10%
    imageKeywordScore: 0.05, // 5%
  };

  let totalScore = 4;
  const breakdown: SEOScore["breakdown"] = {};

  for (const [key, detail] of Object.entries(scores)) {
    const weight = weights[key as keyof typeof weights];
    const weightedScore = detail.score * weight * 10;
    totalScore += weightedScore;
    breakdown[key] = {
      score: Number(weightedScore.toFixed(2)),
      passedRules: detail.passedRules,
      failedRules: detail.failedRules,
    };
  }
  totalScore = Number(totalScore.toFixed(2));

  return new SEOScore(totalScore, breakdown);
}
