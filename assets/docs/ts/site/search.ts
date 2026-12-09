// Search popover (the popover itself is in layouts/_partials/docs/top-header.html).
// layouts/_partials/docs/footer/flexsearch.html builds the search index and
// passes its URL, the URL of FlexSearch, the search settings, and the texts
// through the params of js.Build.
import {
  cache,
  flexSearchIntegrity,
  flexSearchSrc,
  maxResult,
  minQueryChar,
  searchIndexURL,
  textError,
  textNoResults,
  tokenize,
} from "@params";
import { required } from "../lib/dom.ts";

interface SearchDoc {
  id: number;
  href: string;
  title: string;
  description: string;
  content: string;
}

const suggestions = required(document, "#suggestions");
const search = required<HTMLInputElement>(document, "#flexsearch");
const flexsearchContainer = required(document, "#FlexSearchCollapse");
const hideFlexsearchBtn = required(document, "#hideFlexsearch");
const topHeader = required(document, "#top-header");
const searchButton = document.getElementById("flexsearch-button");
const searchPanel = flexsearchContainer.querySelector<HTMLElement>(".search-popover-panel");

// The search field is in a form for its role; Enter must not submit it.
search.form?.addEventListener("submit", (event) => event.preventDefault());

const collapse = new window.Collapse(flexsearchContainer, { toggle: false }); // initialized with no keyboard

// Ctrl+/ opens and closes the search; Escape closes it.
document.addEventListener("keydown", (event) => {
  if (event.ctrlKey && event.key === "/") {
    event.preventDefault();
    collapse.toggle();
  }
  if (event.key === "Escape" && flexsearchContainer.classList.contains("show")) {
    collapse.hide();
    searchButton?.focus();
  }
});
flexsearchContainer.addEventListener("shown.bs.collapse", () => search.focus());

// A click outside the popover (except the top header) closes it.
document.addEventListener("click", (event) => {
  const target = event.target as Node | null;
  if (!flexsearchContainer.contains(target) && !topHeader.contains(target)) collapse.hide();
});
hideFlexsearchBtn.addEventListener("click", () => collapse.hide());

// The panel closes when the focus leaves it, so it never covers the link that
// has the focus (WCAG 2.4.11). A click outside is handled above.
flexsearchContainer.addEventListener("focusout", (event) => {
  const next = event.relatedTarget as Node | null;
  if (next && flexsearchContainer.classList.contains("show") && !flexsearchContainer.contains(next)) {
    collapse.hide();
  }
});

// Put the panel under the search field (on narrow screens it spans the width
// of the screen).
flexsearchContainer.addEventListener("show.bs.collapse", () => {
  if (!searchButton || !searchPanel || window.innerWidth < 576) {
    searchPanel?.style.removeProperty("margin-left");
    return;
  }
  const field = searchButton.getBoundingClientRect();
  // The popover is still hidden here, so measure the toolbar.
  const header = topHeader.getBoundingClientRect();
  const width = Math.min(640, header.width - 16);
  const left = Math.min(Math.max(field.left - header.left - 8, 0), header.width - 16 - width);
  searchPanel.style.marginLeft = `${left}px`;
});

flexsearchContainer.addEventListener("hidden.bs.collapse", () => search.setAttribute("aria-expanded", "false"));

// Arrow keys move through the results; ArrowUp on the first goes back to the
// search field (https://dev.to/shubhamprakash/trap-focus-using-javascript-6a3).
document.addEventListener("keydown", (event) => {
  if (!flexsearchContainer.classList.contains("show")) return;
  if (suggestions.classList.contains("d-none")) return;
  const options = [...suggestions.querySelectorAll<HTMLElement>('[role="option"]')];
  if (options.length === 0) return;
  const index = options.indexOf(document.activeElement as HTMLElement);
  if (event.key === "ArrowDown") {
    event.preventDefault();
    options[index + 1 < options.length ? index + 1 : index]?.focus();
  } else if (event.key === "ArrowUp" && index !== -1) {
    event.preventDefault();
    if (index === 0) search.focus();
    else options[index - 1]?.focus();
  }
});

// The focused result is the selected option.
suggestions.addEventListener("focusin", (event) => {
  suggestions.querySelectorAll('[role="option"]').forEach((option) => {
    option.setAttribute("aria-selected", String(option === event.target));
  });
});

// The search index is built the first time a visitor searches (or opens the
// search box), not on page load: FlexSearch and the search index are loaded
// then. That keeps page loads fast. See
// https://github.com/nextapps-de/flexsearch#index-documents-field-search
let index: FlexSearchDocument<SearchDoc> | null = null;
let indexPromise: Promise<void> | null = null;

function loadFlexSearch(): Promise<void> {
  if (window.FlexSearch) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = flexSearchSrc;
    if (flexSearchIntegrity) {
      script.integrity = flexSearchIntegrity;
      script.crossOrigin = "anonymous";
    }
    script.onload = () => resolve();
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function ensureIndex(): Promise<void> {
  if (indexPromise) return indexPromise;
  indexPromise = Promise.all([
    loadFlexSearch(),
    fetch(searchIndexURL).then((response) => response.json() as Promise<SearchDoc[]>),
  ])
    .then(([, docs]) => {
      const FlexSearch = window.FlexSearch;
      if (!FlexSearch) throw new Error("FlexSearch did not load");
      const newIndex = new FlexSearch.Document<SearchDoc>({
        // FlexSearch 0.8 removes repeated letters by default (so "ssh" also
        // finds "sh"). Keep the default Latin normalisation without that.
        encoder: new FlexSearch.Encoder(FlexSearch.Charset.LatinDefault, { dedupe: false }),
        tokenize,
        minlength: minQueryChar,
        cache,
        document: {
          id: "id",
          store: ["href", "title", "description"],
          index: ["title", "description", "content"],
        },
      });
      for (const doc of docs) newIndex.add(doc);
      index = newIndex;
    })
    .catch((error: unknown) => {
      indexPromise = null;
      throw error;
    });
  return indexPromise;
}

// Start loading as soon as the visitor shows interest in searching.
const preload = () => {
  ensureIndex().catch(() => {});
};
search.addEventListener("focus", preload, { once: true });
searchButton?.addEventListener("click", preload, { once: true });
flexsearchContainer.addEventListener("show.bs.collapse", preload, { once: true });

// Flatten the per-field results of index.search() into one Map keyed by href,
// which also removes duplicates. The Map keeps the ranking order.
function flattenResults(results: FlexSearchResult<SearchDoc>[]): Map<string, SearchDoc> {
  const flat = new Map<string, SearchDoc>();
  for (const result of results.flatMap((r) => r.result)) {
    if (!flat.has(result.doc.href)) flat.set(result.doc.href, result.doc);
  }
  return flat;
}

// FlexSearch 0.8 ranks documents that match only some of the words in a query.
// Keep the ranking, but only return documents that match all words.
const searchLimit = 100000;

function searchDocuments(current: FlexSearchDocument<SearchDoc>, query: string): Map<string, SearchDoc> {
  const ranked = flattenResults(current.search(query, { limit: searchLimit, enrich: true }));
  const terms = query.split(/\s+/).filter(Boolean);
  if (terms.length > 1) {
    for (const term of terms) {
      const matches = flattenResults(current.search(term, { limit: searchLimit, enrich: true }));
      for (const href of [...ranked.keys()]) {
        if (!matches.has(href)) ranked.delete(href);
      }
    }
  }
  return ranked;
}

// A row that is not a result (an error or a hint), read as a disabled option.
function message(...content: (Node | string)[]): void {
  const row = document.createElement("div");
  row.append(...content);
  row.classList.add("suggestion__no-results");
  row.setAttribute("role", "option");
  row.setAttribute("aria-disabled", "true");
  suggestions.appendChild(row);
}

function showResults(): void {
  if (!index) {
    // Show the results when the index is ready.
    ensureIndex()
      .then(showResults)
      .catch(() => {
        suggestions.replaceChildren();
        suggestions.classList.remove("d-none");
        message(textError);
      });
    return;
  }
  // The query is only searched and shown as text (textContent), never parsed
  // as HTML, so it needs no escaping.
  const searchQuery = search.value.trim();
  const flatResults = searchDocuments(index, searchQuery);

  suggestions.replaceChildren();
  suggestions.classList.toggle("d-none", searchQuery.length === 0);
  search.setAttribute("aria-expanded", String(searchQuery.length > 0));
  if (searchQuery.length === 0) return;

  // The query is shorter than the minimum length.
  if (searchQuery.length < minQueryChar) {
    const minCount = document.createElement("strong");
    minCount.textContent = String(minQueryChar);
    message("Please type at least ", minCount, " characters");
    return;
  }
  // No results.
  if (flatResults.size === 0) {
    const queryText = document.createElement("strong");
    queryText.textContent = searchQuery;
    message(`${textNoResults} "`, queryText, '"');
    return;
  }

  for (const [href, doc] of flatResults) {
    const entry = document.createElement("div");
    entry.setAttribute("role", "presentation");
    const a = document.createElement("a");
    a.href = href;
    a.setAttribute("role", "option");
    a.setAttribute("aria-selected", "false");
    entry.appendChild(a);

    const title = document.createElement("span");
    title.textContent = doc.title;
    title.classList.add("suggestion__title");
    a.appendChild(title);

    const description = document.createElement("span");
    description.textContent = doc.description;
    description.classList.add("suggestion__description");
    a.appendChild(description);

    suggestions.appendChild(entry);
    if (suggestions.childElementCount === maxResult) break;
  }
}

search.addEventListener("input", showResults, true);
