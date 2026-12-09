// Text helpers without the DOM, so the unit tests can run them in Node.js.

// Replace {name} placeholders in a template; an unknown name stays as it is.
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = values[name];
    return value === undefined ? match : String(value);
  });
}

// "a, b, and c" in the language of the page. Intl.ListFormat is Safari 14.1+;
// older browsers get a plain comma list.
export function listFormat(lang: string): { format(items: string[]): string } {
  return typeof Intl.ListFormat === "function"
    ? new Intl.ListFormat(lang, { style: "long", type: "conjunction" })
    : { format: (items) => items.join(", ") };
}
