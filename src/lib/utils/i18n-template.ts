export function parseTemplate(template: string) {
  const parts: Array<string | { tag: string; content: string }> = [];
  const regex = /<(\w+)>(.*?)<\/\1>/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(template)) !== null) {
    if (match.index > lastIndex) {
      parts.push(template.slice(lastIndex, match.index));
    }
    parts.push({
      tag: match[1],
      content: match[2],
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < template.length) {
    parts.push(template.slice(lastIndex));
  }

  return parts;
}
