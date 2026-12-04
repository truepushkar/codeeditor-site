/* Code Editor — interaction layer.
   Everything here mirrors a behaviour the app actually has. */

(function () {
  "use strict";

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ---------------------------------------------------------- palettes */
  // Straight from Theme.kt — Palette(name, dark, bg, surface, surface2, text,
  // sub, accent, gutter, band, divider, sel, kw, str, num, cmt, typ)
  const PALETTES = {
    midnight: {
      name: "Midnight", dark: true,
      bg: "#0f1117", surface: "#151823", surface2: "#222838", text: "#d5dae8",
      sub: "#7c869c", accent: "#7aa2f7", gutter: "#454d63", band: "#171b28",
      divider: "#232838", sel: "rgba(122,162,247,.25)",
      kw: "#bb9af7", str: "#9ece6a", num: "#ff9e64", cmt: "#949dbb", typ: "#7dcfff"
    },
    paper: {
      name: "Paper", dark: false,
      bg: "#fbfaf7", surface: "#f2f0eb", surface2: "#e2dfd6", text: "#2b2d3a",
      sub: "#80869a", accent: "#3b5bdb", gutter: "#b8bbc8", band: "#f3f1ea",
      divider: "#e4e1d9", sel: "rgba(59,91,219,.25)",
      kw: "#8250df", str: "#2e7d32", num: "#c2570c", cmt: "#6c7286", typ: "#0b7285"
    },
    amoled: {
      name: "AMOLED", dark: true,
      bg: "#000000", surface: "#0a0a0a", surface2: "#1c1c1e", text: "#e6e6e6",
      sub: "#7a7a80", accent: "#7aa2f7", gutter: "#3a3a40", band: "#111114",
      divider: "#1c1c1e", sel: "rgba(122,162,247,.25)",
      kw: "#bb9af7", str: "#9ece6a", num: "#ff9e64", cmt: "#6d7686", typ: "#7dcfff"
    },
    dracula: {
      name: "Dracula", dark: true,
      bg: "#282a36", surface: "#21222c", surface2: "#343746", text: "#f8f8f2",
      sub: "#9aa0c0", accent: "#bd93f9", gutter: "#5a6080", band: "#2f3140",
      divider: "#343746", sel: "rgba(189,147,249,.25)",
      kw: "#ff79c6", str: "#f1fa8c", num: "#ffb86c", cmt: "#6272a4", typ: "#8be9fd"
    },
    nord: {
      name: "Nord", dark: true,
      bg: "#2e3440", surface: "#3b4252", surface2: "#434c5e", text: "#d8dee9",
      sub: "#8d97ab", accent: "#88c0d0", gutter: "#5b667c", band: "#333a47",
      divider: "#434c5e", sel: "rgba(136,192,208,.25)",
      kw: "#81a1c1", str: "#a3be8c", num: "#b48ead", cmt: "#616e88", typ: "#8fbcbb"
    },
    monokai: {
      name: "Monokai", dark: true,
      bg: "#272822", surface: "#1e1f1a", surface2: "#3e3d32", text: "#f8f8f2",
      sub: "#90908a", accent: "#a6e22e", gutter: "#5a5a50", band: "#2f302a",
      divider: "#3e3d32", sel: "rgba(166,226,46,.25)",
      kw: "#f92672", str: "#e6db74", num: "#ae81ff", cmt: "#75715e", typ: "#66d9ef"
    },
    solardark: {
      name: "Solarized Dark", dark: true,
      bg: "#002b36", surface: "#073642", surface2: "#0f4452", text: "#93a1a1",
      sub: "#657b83", accent: "#268bd2", gutter: "#586e75", band: "#053642",
      divider: "#0f4452", sel: "rgba(38,139,210,.25)",
      kw: "#859900", str: "#2aa198", num: "#d33682", cmt: "#586e75", typ: "#b58900"
    },
    solarlight: {
      name: "Solarized Light", dark: false,
      bg: "#fdf6e3", surface: "#eee8d5", surface2: "#ddd6c1", text: "#586e75",
      sub: "#93a1a1", accent: "#268bd2", gutter: "#93a1a1", band: "#f5eeda",
      divider: "#e3dcc6", sel: "rgba(38,139,210,.25)",
      kw: "#859900", str: "#2aa198", num: "#d33682", cmt: "#93a1a1", typ: "#b58900"
    }
  };

  /* ------------------------------------------------------------- files */
  // Sample files live in files.js so they can be edited on their own.
  const FILES = window.CE_FILES;

  /* ------------------------------------------------------------ render */
  /* Per-character kind map for a line, so a highlight can split across tokens
     without producing two fragments. */
  function kindMap(text, tokens) {
    const kinds = new Array(text.length).fill("");
    if (tokens.length === 1 && Array.isArray(tokens[0]) && tokens[0].length === 1) {
      kinds.fill(tokens[0][0]);
      return kinds;
    }
    tokens.forEach(([s, e, kind]) => {
      for (let i = Math.max(0, s); i < Math.min(e, text.length); i++) kinds[i] = kind;
    });
    return kinds;
  }

  /* Render a line as runs of equal (kind, highlighted) state.
     `hits` is a list of [start, end] in line-local coordinates. */
  function renderLine(ln, text, tokens, hits) {
    const kinds = kindMap(text, tokens);
    const mark = new Array(text.length).fill(false);
    (hits || []).forEach(([s, e]) => {
      for (let i = Math.max(0, s); i < Math.min(e, text.length); i++) mark[i] = true;
    });
    if (!text) {
      ln.appendChild(document.createTextNode("\u200b"));
      return;
    }
    let i = 0;
    while (i < text.length) {
      const k = kinds[i];
      const h = mark[i];
      let j = i + 1;
      // inside a highlight, extend to the end of the highlight whatever the token
      while (j < text.length && (h ? mark[j] : (mark[j] === false && kinds[j] === k))) j++;
      const slice = text.slice(i, j);
      if (k || h) {
        const sp = document.createElement("span");
        sp.className = [k ? "t-" + k : "", h ? "t-hit" : ""].filter(Boolean).join(" ");
        sp.textContent = slice;
        ln.appendChild(sp);
      } else {
        ln.appendChild(document.createTextNode(slice));
      }
      i = j;
    }
  }

  function renderInto(codeEl, spec, opts) {
    const frag = document.createDocumentFragment();
    const byLine = (opts && opts.hitsByLine) || {};
    spec.lines.forEach(([text, tokens], idx) => {
      const ln = document.createElement("span");
      ln.className = "ln" + (opts && opts.hotLine === idx ? " hot" : "");
      renderLine(ln, text, tokens, byLine[idx]);
      frag.appendChild(ln);
    });
    codeEl.textContent = "";
    codeEl.appendChild(frag);
    return spec.lines.length;
  }

  function gutterFor(el, count) {
    let out = "";
    for (let i = 1; i <= count; i++) out += i + "\n";
    el.textContent = out.trimEnd();
  }

  /* ------------------------------------------------------- theme apply */
  const ED_VARS = ["bg", "surface", "surface2", "text", "sub", "accent", "gutter", "band", "divider", "sel", "kw", "str", "num", "cmt", "typ"];
  const VAR_MAP = {
    bg: "--ed-bg", surface: "--ed-surface", surface2: "--ed-surface2", text: "--ed-text",
    sub: "--ed-sub", accent: "--ed-accent", gutter: "--ed-gutter", band: "--ed-band",
    divider: "--ed-divider", sel: "--ed-sel", kw: "--ed-kw", str: "--ed-str",
    num: "--ed-num", cmt: "--ed-cmt", typ: "--ed-typ"
  };

  function applyTheme(key) {
    const p = PALETTES[key];
    if (!p) return;
    document.documentElement.dataset.edTheme = key;
    document.documentElement.dataset.edDark = p.dark ? "1" : "0";
    // set on the editor windows so the page's own tokens stay brand-coloured
    $$(".ed, .studio-win").forEach((el) => {
      ED_VARS.forEach((k) => el.style.setProperty(VAR_MAP[k], p[k]));
    });
    $$(".themes .sw, .fswatch .chipset, .fswatch .cap").forEach((n) => {});
    $$("[data-theme]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.theme === key ? "true" : "false"));
    const t = $("#st-title");
    if (t) t.textContent = "LineIndex.kt · " + p.name;
    const pal = $("#st-pal");
    if (pal) pal.textContent = p.name;
    try { localStorage.setItem("ce-theme", key); } catch (e) {}
  }

  /* --------------------------------------------------------- the editor */
  const state = {
    active: "code-1",
    theme: "midnight"
  };

  function setActiveTab(id) {
    state.active = id;
    $$(".ed-tab").forEach((b) => {
      const on = b.getAttribute("aria-controls") === id;
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
    });
    const panel = $("#code-scroll");
    if (panel) panel.setAttribute("aria-labelledby", "tab-" + id.replace("code-", ""));
    const spec = FILES[id];
    const codeEl = $("#editor-code");
    if (codeEl && spec) {
      const n = renderInto(codeEl, spec);
      gutterFor($("#gutter"), n);
      const sc = $("#code-scroll");
      if (sc) sc.scrollTop = 0;
    }
    const langEl = $(".ed-status span");
    if (langEl) langEl.textContent = spec.lang;
    const cnt = $("#stat-count");
    if (cnt) cnt.textContent = spec.lines.length + " lines";
  }

  function buildEditor() {
    setActiveTab(state.active);
    $$(".ed-tab").forEach((b) => {
      b.addEventListener("click", () => setActiveTab(b.getAttribute("aria-controls")));
      b.addEventListener("keydown", (e) => {
        const tabs = $$(".ed-tab");
        const i = tabs.indexOf(b);
        let next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (next) {
          e.preventDefault();
          next.focus();
          setActiveTab(next.getAttribute("aria-controls"));
        }
      });
    });
  }

  /* ------------------------------------------------------- find/replace */
  const fq = $("#fq"), fr = $("#fr");
  const flags = { case: false, word: false, regex: false };
  let matches = [];
  let cursor = 0;

  function currentText() {
    const spec = FILES[state.active];
    return spec.lines.map((l) => l[0]).join("\n");
  }

  function buildMatchers() {
    const q = fq.value;
    if (!q) return [];
    if (flags.regex) {
      try {
        const re = new RegExp(q, flags.case ? "g" : "gi");
        const text = currentText();
        const out = [];
        let m;
        let guard = 0;
        while ((m = re.exec(text)) !== null && guard++ < 500) {
          if (m[0] === "") { re.lastIndex++; continue; }
          out.push([m.index, m.index + m[0].length]);
        }
        return out;
      } catch (e) {
        return [];
      }
    }
    const text = flags.case ? currentText() : currentText().toLowerCase();
    const need = flags.case ? q : q.toLowerCase();
    const out = [];
    let from = 0;
    while (true) {
      const at = text.indexOf(need, from);
      if (at < 0) break;
      if (flags.word) {
        const before = text.slice(0, at).match(/[A-Za-z0-9_]$/);
        const after = text.slice(at + need.length).match(/^[A-Za-z0-9_]/);
        if (before || after) { from = at + 1; continue; }
      }
      out.push([at, at + need.length]);
      from = at + Math.max(1, need.length);
    }
    return out;
  }

  function paintMatches() {
    const codeEl = document.getElementById("editor-code");
    if (!codeEl) return;
    const spec = FILES[state.active];
    const count = $("#fcount");

    if (!fq.value) {
      matches = [];
      renderInto(codeEl, spec);
      count.textContent = "0/0";
      return;
    }

    matches = buildMatchers();
    count.textContent = (matches.length ? cursor + 1 : 0) + "/" + matches.length;

    // Map absolute offsets onto line-local ranges before rendering, so one match
    // is always exactly one highlight even when it crosses two tokens.
    const starts = [];
    let acc = 0;
    spec.lines.forEach((l) => { starts.push(acc); acc += l[0].length + 1; });

    const hitsByLine = {};
    matches.forEach(([s, e]) => {
      let li = 0;
      for (let k = 0; k < starts.length; k++) if (starts[k] <= s) li = k;
      const lineStart = starts[li];
      const len = spec.lines[li][0].length;
      const colS = s - lineStart;
      const colE = Math.min(e - lineStart, len);
      if (colS >= len) return;
      (hitsByLine[li] = hitsByLine[li] || []).push([colS, colE]);
    });

    renderInto(codeEl, spec, { hitsByLine: hitsByLine });
  }


  function openFind(withReplace) {
    const bar = $("#findbar");
    bar.hidden = false;
    fq.focus();
    fq.select();
    if (withReplace) fr.focus();
    paintMatches();
  }

  function closeFind() {
    $("#findbar").hidden = true;
    fq.value = "";
    fr.value = "";
    matches = [];
    cursor = 0;
    const codeEl = document.getElementById("editor-code");
    if (codeEl) renderInto(codeEl, FILES[state.active]);
    $("#fcount").textContent = "0/0";
  }

  function stepMatch(dir) {
    if (!matches.length) return;
    cursor = (cursor + dir + matches.length) % matches.length;
    $("#fcount").textContent = (cursor + 1) + "/" + matches.length;
  }

  function replaceAll() {
    if (!matches.length) return;
    const spec = FILES[state.active];
    const text = currentText();
    let out = "";
    let prev = 0;
    matches.forEach(([s, e]) => {
      out += text.slice(prev, s) + fr.value.replace(/\\n/g, "\n").replace(/\\t/g, "\t");
      prev = e;
    });
    out += text.slice(prev);
    const lines = out.split("\n").map((t) => [t, []]);
    FILES[state.active] = { lang: spec.lang, lines: lines };
    renderInto(document.getElementById("editor-code"), FILES[state.active]);
    gutterFor($("#gutter"), lines.length);
    $("#stat-count").textContent = lines.length + " lines";
    matches = [];
    cursor = 0;
    $("#fcount").textContent = "0/0";
    fq.value = "";
  }

  if (fq) {
    fq.addEventListener("input", () => { cursor = 0; paintMatches(); });
    fq.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); stepMatch(e.shiftKey ? -1 : 1); }
      if (e.key === "Escape") { e.preventDefault(); closeFind(); }
    });
    fr.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); replaceAll(); }
      if (e.key === "Escape") { e.preventDefault(); closeFind(); }
    });

    [["fcase", "case"], ["fword", "word"], ["fregex", "regex"]].forEach(([id, key]) => {
      const b = document.getElementById(id);
      if (!b) return;
      b.addEventListener("click", () => {
        flags[key] = !flags[key];
        b.setAttribute("aria-pressed", String(flags[key]));
        cursor = 0;
        paintMatches();
      });
    });
    $("#fprev").addEventListener("click", () => stepMatch(-1));
    $("#fnext").addEventListener("click", () => stepMatch(1));
    $("#fall").addEventListener("click", replaceAll);
  }

  /* --------------------------------------------- keyboard shortcuts */
  document.addEventListener("keydown", (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (!mod) {
      if (e.key === "F3") { e.preventDefault(); openFind(false); }
      return;
    }
    const k = e.key.toLowerCase();
    if (k === "f") { e.preventDefault(); openFind(false); }
    if (k === "h") { e.preventDefault(); openFind(true); }
    if (k === "s") {
      e.preventDefault();
      const n = document.getElementById("stat-count");
      if (n) { n.textContent = "saved to the device"; setTimeout(() => {
        n.textContent = FILES[state.active].lines.length + " lines";
      }, 1600); }
    }
  });

  /* ------------------------------------------------------ symbol bar */
  $$(".symbar button").forEach((b) => {
    b.addEventListener("click", () => {
      const code = document.getElementById("editor-code");
      if (!code) return;
      const ch = b.textContent;
      // append to the last line so the demo visibly reacts
      const spec = FILES[state.active];
      const last = spec.lines[spec.lines.length - 1];
      last[0] += ch === "⇥" ? "    " : ch === "→" ? "  " : ch;
      renderInto(code, spec);
      gutterFor($("#gutter"), spec.lines.length);
    });
  });

  /* --------------------------------------------------- theme buttons */
  $$("[data-theme]").forEach((b) => {
    b.addEventListener("click", () => {
      state.theme = b.dataset.theme;
      applyTheme(state.theme);
    });
  });

  /* --------------------------------------------------- theme studio */
  (function studio() {
    const codeEl = $("#st-code");
    if (!codeEl) return;
    const n = renderInto(codeEl, FILES["studio"]);
    gutterFor($("#st-gutter"), n);
  })();

  /* --------------------------------------------------------- download */
  (function dlmenu() {
    const btn = $("#dlmore");
    const menu = $("#dlmenu");
    if (!btn || !menu) return;
    const close = () => {
      menu.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    };
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = menu.hidden;
      menu.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("pointerdown", (e) => {
      if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.hidden) { close(); btn.focus(); }
    });
  })();

  /* ------------------------------------------------------------- misc */
  $$(".menu > nav a").forEach((a) => {
    a.addEventListener("click", () => { $(".menu").open = false; });
  });

  // The hero entrance is CSS only: it needs no script to complete.

  /* ----------------------------------------------------------- startup */
  try {
    const saved = localStorage.getItem("ce-theme");
    if (saved && PALETTES[saved]) state.theme = saved;
  } catch (e) {}
  buildEditor();
  applyTheme(state.theme);

  // caret position readout that tracks the pointer, like the app's status row
  (function caret() {
    const pos = $("#stat-pos");
    const scroll = $("#code-scroll");
    if (!pos || !scroll) return;
    scroll.addEventListener("pointermove", (e) => {
      const rect = scroll.getBoundingClientRect();
      const row = Math.max(0, Math.floor((e.clientY - rect.top + scroll.scrollTop - 12) / 21));
      const col = Math.max(0, Math.round((e.clientX - rect.left) / 7.8));
      pos.textContent = "ln " + (row + 1) + ", col " + (col + 1);
    });
  })();
})();
