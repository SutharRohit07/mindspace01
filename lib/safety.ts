// Content safety utilities
// IMPORTANT: These are supplementary safeguards, not a replacement for professional care

// ===== CONTENT FILTER =====
// Blocks clearly abusive / bullying language before posting
const BLOCKED_KEYWORDS = [
  // Slurs and direct insults (minified for brevity — extend in production)
  'idiot', 'stupid', 'moron', 'loser', 'ugly', 'fat', 'worthless',
  'kill yourself', 'kys', 'die', 'hate you', 'you suck',
  // Bullying patterns
  'nobody likes you', 'you are pathetic', 'go away', 'shut up',
]

export interface FilterResult {
  blocked: boolean
  reason?: string
}

export function contentFilter(text: string): FilterResult {
  if (!text || text.trim().length === 0) {
    return { blocked: false }
  }
  const lower = text.toLowerCase()
  for (const kw of BLOCKED_KEYWORDS) {
    if (lower.includes(kw)) {
      return {
        blocked: true,
        reason: `Your message contains language that may hurt others. Please rephrase with kindness.`,
      }
    }
  }
  return { blocked: false }
}

// ===== CRISIS DETECTION =====
// Detects self-harm / crisis language to show compassionate banner
// NEVER diagnoses — only shows helplines

const CRISIS_PATTERNS = [
  /\b(suicide|suicidal)\b/i,
  /\b(self.?harm|self.?hurt|self.?injur)/i,
  /\b(end (my|this) life)\b/i,
  /\b(don'?t want to (be here|live|exist))\b/i,
  /\b(want to die|wish i (was|were) dead)\b/i,
  /\b(no reason to (live|go on))\b/i,
  /\b(cut myself|hurt myself)\b/i,
  /\b(overdose)\b/i,
  /\bhopeless\b.*\b(alone|empty|nothing)\b/i,
]

export function detectCrisis(text: string): boolean {
  if (!text || text.trim().length === 0) return false
  return CRISIS_PATTERNS.some(pattern => pattern.test(text))
}

// Also trigger crisis banner for lowest mood check-in
export function moodIsCrisis(mood: number): boolean {
  return mood === 1
}
