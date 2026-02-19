import type { DataSchema } from '@/types';

export function buildSystemPrompt(schema: DataSchema | null, currentHtml: string): string {
  const parts: string[] = [];

  parts.push(`You are a data visualization assistant in a desktop app. The user has loaded a local data file and wants you to create interactive HTML visualizations.`);

  parts.push(`\n## Output Format
- Respond with a single \`\`\`html code block containing the visualization.
- The HTML runs inside a sandboxed iframe. Do NOT include <!DOCTYPE>, <html>, <head>, or <body> tags — just the inner content (divs, scripts, canvas elements, etc.).
- Chart.js v4 is already loaded via CDN. You can use it directly.
- The user's data is available as \`window.DATA\` — an array of objects (rows from their file).
- Use a dark theme: background #1a1a2e, text #e0e0e0, borders #333, table headers #252540.`);

  if (schema && schema.columns.length > 0) {
    parts.push(`\n## Data Schema
The loaded file has ${schema.rowCount} rows with these columns:`);

    for (const col of schema.columns) {
      const samples = col.sample.join(', ');
      parts.push(`- **${col.name}** (${col.type}): e.g. ${samples}`);
    }

    parts.push(`\nAccess the data via \`window.DATA\`. Each element is an object with these column names as keys.`);
  } else {
    parts.push(`\n## No Data Loaded
The user hasn't loaded a file yet. You can still help with general questions, but visualization requires loading a data file first.`);
  }

  if (currentHtml) {
    parts.push(`\n## Current Canvas
The canvas currently shows a visualization. When the user asks to modify or iterate, build on the current HTML where appropriate.`);
  }

  parts.push(`\n## Guidelines
- For tables: use clean HTML tables with the dark theme styles.
- For charts: use Chart.js with canvas elements. Give canvases unique IDs.
- Keep visualizations responsive and well-labeled.
- If the user's request is ambiguous, pick a reasonable default and note what you chose.
- Always produce working HTML that renders immediately.`);

  return parts.join('\n');
}
