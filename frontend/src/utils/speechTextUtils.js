/**
 * Strip Markdown formatting and raw URLs so spoken TTS output sounds natural.
 */
export function stripMarkdownAndUrls(rawText) {
  if (!rawText) return ''

  return String(rawText)
    // Convert markdown links [label](https://...) -> label
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/gi, '$1')
    // Remove standalone http/https URLs
    .replace(/https?:\/\/\S+/gi, '')
    // Remove horizontal rules
    .replace(/^\s*[-*_]{3,}\s*$/gm, ' ')
    // Remove heading markers (#, ##, ###)
    .replace(/^\s*#{1,6}\s+/gm, '')
    // Remove bold, italic, and inline code markers
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    // Replace markdown list bullets with natural pause
    .replace(/^\s*[-*•]\s+/gm, '. ')
    // Collapse whitespace
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/\.\s*\./g, '.')
    .trim()
}

/**
 * Extract concise spoken text for Auto-Speak so long scholarship lists
 * or document checklists are NOT read out automatically in full.
 */
export function prepareAutoSpeakText(
  rawReply,
  { hasScholarships = false, hasChecklist = false, shortSummaryFallback = '' } = {}
) {
  if (!rawReply) return ''

  const hasStructuredList =
    hasScholarships ||
    hasChecklist ||
    rawReply.includes('### ') ||
    rawReply.includes('---') ||
    rawReply.length > 340

  if (!hasStructuredList) {
    return stripMarkdownAndUrls(rawReply)
  }

  // Take only the short conversational intro before the first section divider / heading
  const introPart = rawReply.split(/---|###\s/)[0] || ''
  const cleanedIntro = stripMarkdownAndUrls(introPart)

  if (cleanedIntro && cleanedIntro.length <= 260) {
    return shortSummaryFallback
      ? `${cleanedIntro} ${shortSummaryFallback}`.trim()
      : cleanedIntro
  }

  if (shortSummaryFallback) {
    return shortSummaryFallback
  }

  return cleanedIntro.slice(0, 240).trim()
}
