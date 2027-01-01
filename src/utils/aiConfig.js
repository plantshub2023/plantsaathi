// Central AI model configuration for PlantSaathi.
// Update CLAUDE_MODEL here if Anthropic retires/rotates a snapshot.
export const CLAUDE_MODEL = 'claude-sonnet-5-6'
export const CLAUDE_PROXY_URL = 'https://plantsaathi.com/api/claude-proxy.php'

// Claude 5.x adaptive-thinking responses place a { type: "thinking" } block at
// content[0] and the actual answer in a later { type: "text" } block. Extract
// all text blocks cleanly instead of reading content[0].text.
export function extractClaudeText(apiData) {
  const blocks = apiData?.content
  if (!Array.isArray(blocks)) return ''
  return blocks
    .filter(b => b && b.type === 'text' && typeof b.text === 'string')
    .map(b => b.text)
    .join('\n')
    .trim()
}
