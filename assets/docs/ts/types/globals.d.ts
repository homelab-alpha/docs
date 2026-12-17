// Types of the vendored libraries (.github/vendored_assets.json) and of the
// Bootstrap modules, as far as the scripts of this site use them. The libraries
// are loaded as separate scripts and are globals; they are not imported.

interface BootstrapComponent {
  hide(): void;
  show(): void;
  toggle(): void;
}

interface BootstrapComponentConstructor {
  new (element: Element, config?: Record<string, unknown>): BootstrapComponent;
}

interface DayjsDate {
  fromNow(): string;
}

interface Dayjs {
  (date?: string | null): DayjsDate;
  extend(plugin: unknown): void;
}

interface FlexSearchResult<T> {
  field: string;
  result: { id: number; doc: T }[];
}

interface FlexSearchDocument<T> {
  add(doc: T): void;
  search(query: string, options: { limit: number; enrich: true }): FlexSearchResult<T>[];
}

interface FlexSearchStatic {
  Document: new <T>(options: Record<string, unknown>) => FlexSearchDocument<T>;
  Encoder: new (charset: unknown, options: Record<string, unknown>) => unknown;
  Charset: { LatinDefault: unknown };
}

interface KatexDelimiter {
  left: string;
  right: string;
  display: boolean;
}

interface Window {
  Collapse: BootstrapComponentConstructor;
  Tooltip: BootstrapComponentConstructor;
  FlexSearch?: FlexSearchStatic;
  dayjs_plugin_relativeTime: unknown;
  plausible?: ((...args: unknown[]) => void) & { q?: unknown[] };
}

declare const dayjs: Dayjs;

declare const mermaid: {
  initialize(config: Record<string, unknown>): void;
  run(options: { nodes: NodeListOf<Element> }): Promise<void>;
};

declare function scrollSpy(id: string, options: { sectionClass: string; offset: number }): void;

declare function renderMathInElement(
  element: HTMLElement | null,
  options: { delimiters: KatexDelimiter[]; throwOnError: boolean },
): void;

// The Bootstrap sources come from the Hugo module hugo-mod-bootstrap-scss,
// mounted in assets/js/bootstrap/.
declare module "js/bootstrap/src/*" {
  const component: BootstrapComponentConstructor;
  export default component;
}

declare module "js/bootstrap/src/dom/selector-engine" {
  const SelectorEngine: {
    findOne(this: unknown, selector: string, element?: Element): Element | null;
  };
  export default SelectorEngine;
}
