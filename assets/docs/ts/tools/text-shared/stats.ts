// Text statistics of the Text Diff and the Text Converter, without the DOM.
// Tested by tests/unit/text_diff.test.ts.

export interface Stats {
  characters: number;
  words: number;
  lines: number;
  bytes: number;
}

// Characters are Unicode code points, so an emoji counts as one. Words are
// runs of characters other than spaces. Bytes are the size in UTF-8.
export function stats(text: string): Stats {
  return {
    characters: Array.from(text).length,
    words: text.match(/\S+/g)?.length ?? 0,
    lines: text === "" ? 0 : text.split(/\r\n|\r|\n/).length,
    bytes: new TextEncoder().encode(text).length,
  };
}
