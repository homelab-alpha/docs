// The values that a template passes to a script with the "params" option of
// js.Build. Each script imports only its own; the template that builds it sets
// them. See layouts/_partials/docs/footer/flexsearch.html (search) and
// layouts/docs/single.html (mermaid-loader), and
// layouts/_shortcodes/password_strength.html (password-strength).
declare module "@params" {
  // search.ts
  export const flexSearchSrc: string;
  export const flexSearchIntegrity: string;
  export const searchIndexURL: string;
  export const tokenize: string;
  export const minQueryChar: number;
  export const cache: number;
  export const maxResult: number;
  export const textError: string;
  export const textNoResults: string;

  // mermaid_loader.ts
  export const mermaidSrc: string;
  export const mermaidIntegrity: string;

  // password_strength.ts: the SecLists word list, one password per line
  // (layouts/_shortcodes/password_strength.html)
  export const commonPasswords: string;
}
