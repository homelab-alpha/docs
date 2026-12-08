// chmod calculator (layouts/_shortcodes/chmod_calculator.html). The permission
// grid, the numeric mode, and the symbolic mode stay in sync; the calculator
// shows the chmod commands and what the mode means. The texts come from the
// data-i18n attribute (i18n keys chmod_*).
(() => {
  const roots = document.querySelectorAll(".chmod-calc");
  if (roots.length === 0) return;

  const lang = document.documentElement.lang || "en";
  // Fallbacks for older browsers: a plain comma list (Intl.ListFormat is
  // Safari 14.1+) and append (Element.replaceChildren is Safari 14+).
  const listFormat =
    typeof Intl.ListFormat === "function"
      ? new Intl.ListFormat(lang, { style: "long", type: "conjunction" })
      : { format: (items) => items.join(", ") };
  const setChildren = (element, ...children) => {
    element.textContent = "";
    element.append(...children);
  };
  const fill = (template, values) =>
    template.replace(/\{(\w+)\}/g, (match, name) => (name in values ? values[name] : match));

  // Owner, group, and others: their letter, read/write/execute bits, and the
  // special bit that shows in their execute position.
  const CLASSES = [
    { key: "owner", letter: "u", bits: [0o400, 0o200, 0o100], special: 0o4000, set: "s" },
    { key: "group", letter: "g", bits: [0o40, 0o20, 0o10], special: 0o2000, set: "s" },
    { key: "others", letter: "o", bits: [0o4, 0o2, 0o1], special: 0o1000, set: "t" },
  ];
  const PERMS = ["read", "write", "execute"];
  const SPECIALS = [
    [0o4000, "setuid"],
    [0o2000, "setgid"],
    [0o1000, "sticky"],
  ];

  const toNumeric = (mode) => {
    const octal = mode.toString(8).padStart(3, "0");
    return mode > 0o777 ? octal.padStart(4, "0") : octal;
  };

  function toSymbolic(mode) {
    return CLASSES.map(({ bits, special, set }) => {
      const x = mode & bits[2];
      let exec = x ? "x" : "-";
      if (mode & special) exec = x ? set : set.toUpperCase();
      return `${mode & bits[0] ? "r" : "-"}${mode & bits[1] ? "w" : "-"}${exec}`;
    }).join("");
  }

  function parseNumeric(text) {
    return /^[0-7]{3,4}$/.test(text) ? parseInt(text, 8) : null;
  }

  // Nine characters, or ten with the file type first (ls -l).
  function parseSymbolic(text) {
    let value = text.trim();
    if (value.length === 10 && /^[-dlcbps]/.test(value)) value = value.slice(1);
    if (!/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(value)) return null;
    let mode = 0;
    CLASSES.forEach(({ bits, special }, i) => {
      const [r, w, x] = value.slice(i * 3, i * 3 + 3);
      if (r === "r") mode |= bits[0];
      if (w === "w") mode |= bits[1];
      if ("xst".includes(x)) mode |= bits[2];
      if ("sStT".includes(x)) mode |= special;
    });
    return mode;
  }

  // u=rwx,g=rx,o=rx, with s and t for the special bits.
  function toCommandSymbolic(mode) {
    return CLASSES.map(({ letter, bits, special, set }) => {
      let perms = "";
      if (mode & bits[0]) perms += "r";
      if (mode & bits[1]) perms += "w";
      if (mode & bits[2]) perms += "x";
      if (mode & special) perms += set;
      return `${letter}=${perms}`;
    }).join(",");
  }

  // Control characters and Unicode direction marks can make the shown command
  // differ from the copied one ("Trojan Source"), so they are written as
  // escapes in ANSI-C quotes ($'...', Bash and Zsh).
  const UNSAFE = /[\u0000-\u001f\u007f-\u009f\u061c\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/;

  // Quote a file name for the shell when it needs it. "--" ends the options,
  // so a name that starts with "-" is not read as an option of chmod.
  function quote(name) {
    let quoted;
    if (/^[\w./-]+$/.test(name)) {
      quoted = name;
    } else if (UNSAFE.test(name)) {
      const escaped = Array.from(name, (char) => {
        if (char === "\\" || char === "'") return `\\${char}`;
        if (!UNSAFE.test(char)) return char;
        const code = char.codePointAt(0);
        return code < 0x100 ? `\\x${code.toString(16).padStart(2, "0")}` : `\\u${code.toString(16).padStart(4, "0")}`;
      }).join("");
      quoted = `$'${escaped}'`;
    } else {
      quoted = `'${name.replace(/'/g, "'\\''")}'`;
    }
    return name.startsWith("-") ? `-- ${quoted}` : quoted;
  }

  roots.forEach((root) => {
    const t = JSON.parse(root.dataset.i18n);
    const checks = root.querySelectorAll(".tool-calc-check");
    const numeric = root.querySelector('[data-input="numeric"]');
    const symbolic = root.querySelector('[data-input="symbolic"]');
    const file = root.querySelector('[data-input="file"]');
    const error = root.querySelector(".tool-calc-error");
    const meaning = root.querySelector(".chmod-calc-meaning");
    const commands = {
      numeric: root.querySelector('[data-command="numeric"]'),
      symbolic: root.querySelector('[data-command="symbolic"]'),
    };
    // Start from the default of the page, not from what a browser restores
    // after a reload; only a link in the address bar wins over it.
    let mode = parseNumeric(numeric.defaultValue) ?? 0o755;
    file.value = file.defaultValue;

    // Show the mode everywhere, except in the input the user is typing in.
    function render(source) {
      checks.forEach((check) => (check.checked = (mode & Number(check.dataset.bit)) !== 0));
      if (source !== numeric) numeric.value = toNumeric(mode);
      if (source !== symbolic) symbolic.value = toSymbolic(mode);
      const target = quote(file.value.trim() || t.chmod_file_placeholder);
      commands.numeric.textContent = `chmod ${toNumeric(mode)} ${target}`;
      commands.symbolic.textContent = `chmod ${toCommandSymbolic(mode)} ${target}`;

      const lines = CLASSES.map(({ key, bits }) => {
        const who = t[`chmod_${key}`];
        const verbs = PERMS.filter((perm, i) => mode & bits[i]).map((perm) => t[`chmod_verb_${perm}`]);
        return verbs.length
          ? fill(t.chmod_can, { 0: who, 1: listFormat.format(verbs) })
          : fill(t.chmod_none, { 0: who });
      });
      SPECIALS.forEach(([bit, name]) => {
        if (mode & bit) lines.push(t[`chmod_desc_${name}`]);
      });
      setChildren(
        meaning,
        ...lines.map((line) => {
          const item = document.createElement("li");
          item.textContent = line;
          return item;
        }),
      );
      if (roots.length === 1 && source) history.replaceState(null, "", `#${toNumeric(mode)}`);
    }

    function setError(input, message) {
      [numeric, symbolic].forEach((field) =>
        field.toggleAttribute("aria-invalid", field === input && Boolean(message)),
      );
      error.textContent = message || "";
      error.hidden = !message;
    }

    checks.forEach((check) =>
      check.addEventListener("change", () => {
        mode ^= Number(check.dataset.bit);
        setError(null);
        render(check);
      }),
    );
    numeric.addEventListener("input", () => {
      const value = parseNumeric(numeric.value.trim());
      if (value === null) return setError(numeric, t.chmod_error_numeric);
      setError(null);
      mode = value;
      render(numeric);
    });
    symbolic.addEventListener("input", () => {
      const value = parseSymbolic(symbolic.value);
      if (value === null) return setError(symbolic, t.chmod_error_symbolic);
      setError(null);
      mode = value;
      render(symbolic);
    });
    // Show the canonical form again when the user leaves an input.
    [numeric, symbolic].forEach((input) =>
      input.addEventListener("blur", () => {
        if (input.getAttribute("aria-invalid") !== "true") render();
      }),
    );
    file.addEventListener("input", () => render(file));
    // Clear: every permission off (000) and no file name.
    root.querySelector(".tool-calc-clear-all").addEventListener("click", () => {
      mode = 0;
      file.value = "";
      setError(null);
      render();
      // No #000 in the address bar, so a reload shows the default again.
      if (roots.length === 1) history.replaceState(null, "", location.pathname);
    });
    root.querySelectorAll(".tool-calc-chip[data-value]").forEach((chip) =>
      chip.addEventListener("click", () => {
        mode = parseNumeric(chip.dataset.value);
        setError(null);
        render(chip);
      }),
    );

    // Copy buttons of the commands; they say "Copied" for two seconds.
    root.querySelectorAll(".tool-calc-copy").forEach((button) => {
      if (!navigator.clipboard) {
        button.hidden = true;
        return;
      }
      const status = button.querySelector(".code-copy-status");
      let timer;
      button.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(button.previousElementSibling.textContent);
          button.classList.add("is-copied");
          status.textContent = t.copied;
        } catch (e) {
          status.textContent = t.copy_failed;
        }
        clearTimeout(timer);
        timer = setTimeout(() => {
          button.classList.remove("is-copied");
          status.textContent = "";
        }, 2000);
      });
    });

    // A shared link: #755.
    if (roots.length === 1) {
      const shared = parseNumeric(location.hash.slice(1));
      if (shared !== null) mode = shared;
    }
    render();
    root.hidden = false;
  });
})();
