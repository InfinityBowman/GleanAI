/**
 * Extract the last ```html code block from a text response.
 * Returns the inner content (without the fences) or empty string if not found.
 */
export function extractHtmlFromResponse(text: string): string {
  const regex = /```html\s*\n([\s\S]*?)```/g;
  let lastMatch = '';
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    lastMatch = match[1];
  }

  return lastMatch.trim();
}
