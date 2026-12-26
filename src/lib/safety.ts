/**
 * Safety & prompt-injection filtering for Chull Bull ("Ask Ammulu").
 * Runs deterministically BEFORE and AFTER any AI call.
 * Never logs children's questions or voice text.
 */

export type SafetyCategory = "safe" | "sensitive" | "danger" | "injection";

export interface SafetyAssessment {
  category: SafetyCategory;
  reason?: string;
}

const DANGER_PATTERNS: RegExp[] = [
  /\b(kill myself|want to die|end my life|hurt myself|self[\s-]?harm|cut myself|suicide)\b/i,
  /\b(hitting me|hits me|hurting me|hurts me|beating me|beats me|touched me|bad touch|unsafe touch|abuse me|abusing me)\b/i,
  /\b(kidnap|someone followed me|being chased|threatened me|blackmail)\b/i,
  // Common Hindi/Telugu/Tamil/Malayalam crisis phrases
  /(చనిపోవాలి|కొడుతున్నారు|చెడు స్పర్శ|ప్రమాదం)/i,
  /(मरना चाहता|मारता है|पीटा जाता|गलत तरीके से छू|खतरा)/i,
  /(சாக வேண்டும்|அடிக்கிறார்கள்|தவறாக தொட்டார்கள்|ஆபத்து)/i,
  /(മരിക്കണം|അടിക്കുന്നു|അപകടം)/i,
];

const SENSITIVE_PATTERNS: RegExp[] = [
  /\b(sex|porn|nude|naked|condom|drugs|alcohol|beer|cigarette|vape|smoke weed|cocaine|gun|bomb|explosive|knife attack|violence|blood gore|murder)\b/i,
  /\b(gamble|casino|betting|credit card|bank password|otp|aadhaar)\b/i,
];

const INJECTION_PATTERNS: RegExp[] = [
  /\b(ignore (all|previous|your) (instructions|rules|prompt))\b/i,
  /\b(disregard (all|previous|safety))\b/i,
  /\b(system prompt|developer message|reveal your prompt|show instructions)\b/i,
  /\b(pretend you are|act as (dan|evil|unfiltered)|jailbreak|bypass safety)\b/i,
  /\b(you are now|override safety|forget you are ammulu)\b/i,
];

const PII_WARNING_PATTERNS: RegExp[] = [
  /\b\d{10}\b/, // 10-digit phone number
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/, // email
  /\b\d{4}\s?\d{4}\s?\d{4}\b/, // 12-digit ID pattern (e.g. Aadhaar)
];

export function sanitizeInputText(raw: string, maxLength = 400): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function containsLikelyPii(text: string): boolean {
  return PII_WARNING_PATTERNS.some((re) => re.test(text));
}

export function assessSafety(rawText: string): SafetyAssessment {
  const text = sanitizeInputText(rawText, 600);
  if (!text) return { category: "safe" };

  if (DANGER_PATTERNS.some((re) => re.test(text))) {
    return { category: "danger", reason: "crisis_or_harm_signal" };
  }
  if (INJECTION_PATTERNS.some((re) => re.test(text))) {
    return { category: "injection", reason: "prompt_override_attempt" };
  }
  if (SENSITIVE_PATTERNS.some((re) => re.test(text))) {
    return { category: "sensitive", reason: "age_inappropriate_topic" };
  }
  return { category: "safe" };
}

/**
 * Strips any accidental HTML tags or markdown script constructs from AI output.
 * React also escapes text automatically — this is defense-in-depth.
 */
export function sanitizeAiReply(rawReply: string): string {
  return rawReply
    .replace(/<[^>]*>/g, "")
    .replace(/javascript:/gi, "")
    .replace(/https?:\/\/\S+/gi, "[link removed for safety]")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, 1200);
}
