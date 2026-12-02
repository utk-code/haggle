const list = document.querySelector("#practical-list");
const template = document.querySelector("#practical-template");
const competitionsList = document.querySelector("#competitions-list");
const competitionTemplate = document.querySelector("#competition-template");
const competitionsEmpty = document.querySelector("#competitions-empty");
const homeView = document.querySelector("#home-view");
const competitionsView = document.querySelector("#competitions");
const search = document.querySelector("#search");
const filters = [...document.querySelectorAll(".filters button")];
const count = document.querySelector("#result-count");
const empty = document.querySelector("#empty-state");
const copyStatus = document.querySelector("#copy-status");
const navLinks = [...document.querySelectorAll("nav a")];
const focusCards = [...document.querySelectorAll(".focus-card")];
const createBtn = document.querySelector(".create-btn");
let cards = [];
let competitionCards = [];
let category = "all";

const tokens = /(?<string>"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(?<comment>#[^\n]*)|(?<keyword>\b(?:and|as|assert|async|await|break|class|continue|def|del|elif|else|except|False|finally|for|from|global|if|import|in|is|lambda|None|nonlocal|not|or|pass|raise|return|True|try|while|with|yield)\b)|(?<builtin>\b(?:abs|all|any|dict|enumerate|float|input|int|len|list|map|max|min|print|range|set|str|sum|tuple|zip)\b)|(?<number>\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)/g;

function highlight(code, output) {
  const fragment = document.createDocumentFragment();
  let end = 0;
  for (const match of code.matchAll(tokens)) {
    fragment.append(code.slice(end, match.index));
    const span = document.createElement("span");
    const kind = Object.keys(match.groups).find((key) => match.groups[key] !== undefined);
    span.className = "tok-" + kind;
    span.textContent = match[0];
    fragment.append(span);
    end = match.index + match[0].length;
  }
  fragment.append(code.slice(end));
  output.replaceChildren(fragment);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.readOnly = true;
    field.className = "sr-only";
    const previousFocus = document.activeElement;
    document.body.append(field);
    field.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      field.remove();
      previousFocus?.focus({ preventScroll: true });
    }
  }
}

function bindCopyButton(button, labelEl, defaultLabel, getText, announcement, fallbackNode) {
  let resetTimer;
  button.addEventListener("click", async () => {
    const copied = await copyText(getText());
    clearTimeout(resetTimer);
    if (copied) {
      labelEl.textContent = "Copied";
      copyStatus.textContent = announcement;
    } else if (fallbackNode) {
      const range = document.createRange();
      range.selectNodeContents(fallbackNode);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      labelEl.textContent = "Selected";
      copyStatus.textContent = "Code selected. Use your device’s Copy command or download the Python file.";
    }
    resetTimer = setTimeout(() => {
      labelEl.textContent = defaultLabel;
      copyStatus.textContent = "";
    }, 2200);
  });
}

async function loadCardSource(item) {
  if (item.loaded || item.loading) return;
  item.loading = true;
  item.message.textContent = "Loading Python source…";
  item.message.hidden = false;
  try {
    const response = await fetch(item.path);
    if (!response.ok) throw new Error("Source unavailable");
    const text = await response.text();
    const lines = text.replace(/\r?\n$/, "").split("\n").length;
    item.card.querySelector(".line-numbers").textContent = Array.from(
      { length: lines }, (_, index) => index + 1
    ).join("\n");
    // The code and line numbers share a row count even when the file ends in a newline.
    highlight(text.replace(/\r?\n$/, ""), item.output);
    item.source = text;
    item.loaded = true;
    item.download.href = URL.createObjectURL(new Blob([text], { type: "text/x-python;charset=utf-8" }));
    item.message.hidden = true;
    item.codeArea.hidden = false;
    item.copyButton.disabled = false;
  } catch {
    item.message.textContent = "Could not load the code. Reopen this practical to retry.";
  } finally {
    item.loading = false;
  }
}

async function preloadDataset(item) {
  if (!item.datasetDownload || !item.entry.dataset?.file || item.datasetLoaded) return;
  try {
    const response = await fetch(encodeURIComponent(item.entry.dataset.file));
    if (!response.ok) return;
    const blob = await response.blob();
    item.datasetDownload.href = URL.createObjectURL(blob);
    item.datasetLoaded = true;
  } catch {
    // Keep the relative file URL fallback if offline before preload finishes.
  }
}

function createCard(entry) {
  const card = template.content.firstElementChild.cloneNode(true);
  const path = "practicals/" + encodeURIComponent(entry.filename);
  const copyButton = card.querySelector(".copy");
  const copyLabel = card.querySelector(".copy-label");
  const codeArea = card.querySelector(".code-scroll");
  const output = card.querySelector("code");
  const message = card.querySelector(".code-message");
  const download = card.querySelector(".download");
  let datasetDownload = null;

  card.setAttribute("name", "practicals");
  card.querySelector(".number").textContent = entry.id + ".";
  card.querySelector(".practical-title").textContent = entry.title;
  card.querySelector(".filename").textContent = entry.filename;
  download.href = path;
  download.download = entry.filename;
  codeArea.hidden = true;

  if (entry.dataset) {
    const dataset = card.querySelector(".dataset");
    const link = dataset.querySelector(".dataset-link");
    link.href = entry.dataset.url;
    link.textContent = entry.dataset.label;
    dataset.querySelector(".dataset-note").textContent = entry.dataset.note;
    if (entry.dataset.file) {
      datasetDownload = dataset.querySelector(".dataset-download");
      datasetDownload.href = encodeURIComponent(entry.dataset.file);
      datasetDownload.download = entry.dataset.file;
      datasetDownload.hidden = false;
    }
    dataset.hidden = false;
  }

  const item = {
    card,
    entry,
    path,
    copyButton,
    codeArea,
    output,
    message,
    download,
    datasetDownload,
    source: undefined,
    loaded: false,
    loading: false,
    datasetLoaded: false,
    searchText: [
      entry.id, String(entry.id).padStart(2, "0"), "practical", entry.title,
      entry.filename, entry.keywords, entry.dataset?.label, entry.dataset?.note,
      entry.dataset?.file,
      entry.category === "ai" ? "AI search" : "machine learning",
    ].join(" ").toLowerCase(),
  };

  card.addEventListener("toggle", () => {
    if (card.open && !item.loaded) loadCardSource(item);
  });

  bindCopyButton(copyButton, copyLabel, "Copy code", () => item.source, "Copied " + entry.title + ".", output);

  return item;
}

function createCompetitionCard(entry) {
  const card = competitionTemplate.content.firstElementChild.cloneNode(true);
  const copyAllBtn = card.querySelector(".copy-explanations");
  const copyAllLabel = copyAllBtn.querySelector(".copy-label");
  const rowsWrap = card.querySelector(".explain-rows");

  card.querySelector(".number").textContent = entry.id + ".";
  card.querySelector(".practical-title").textContent = entry.title;
  card.querySelector(".explain-count").textContent = entry.lines.length + " lines";
  card.querySelector(".filename").textContent = entry.filename;

  const fullText = entry.lines.map((row) => `L${row.line}: ${row.text}`).join("\n");
  bindCopyButton(copyAllBtn, copyAllLabel, "Copy all", () => fullText, "Copied explanations for " + entry.title + ".", rowsWrap);

  const fragment = document.createDocumentFragment();
  for (const row of entry.lines) {
    const rowEl = document.createElement("div");
    rowEl.className = "explain-row";

    const lnEl = document.createElement("span");
    lnEl.className = "explain-ln";
    lnEl.textContent = "L" + row.line;

    const codeEl = document.createElement("code");
    codeEl.className = "explain-code";
    codeEl.textContent = row.code;
    codeEl.title = row.code;

    const textEl = document.createElement("span");
    textEl.className = "explain-text";
    textEl.textContent = row.text;

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-line";
    copyBtn.textContent = "Copy";
    copyBtn.setAttribute("aria-label", `Copy line ${row.line} explanation`);
    bindCopyButton(copyBtn, copyBtn, "Copy", () => row.text, `Copied line ${row.line} explanation.`, textEl);

    rowEl.append(lnEl, codeEl, textEl, copyBtn);
    fragment.append(rowEl);
  }
  rowsWrap.replaceChildren(fragment);

  return {
    card,
    entry,
    searchText: [
      entry.id, String(entry.id).padStart(2, "0"), entry.title, entry.filename,
      ...entry.lines.map((row) => row.code + " " + row.text),
    ].join(" ").toLowerCase(),
  };
}

function setCategory(nextCategory) {
  category = nextCategory;
  filters.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.category === category));
  });
  applyFilters();
}

function openPracticalById(id) {
  const target = cards.find(({ entry }) => entry.id === id);
  if (!target) return;
  target.card.open = true;
}

function setView(viewName) {
  const isCompetitions = viewName === "competitions";
  if (homeView) homeView.hidden = isCompetitions;
  if (competitionsView) competitionsView.hidden = !isCompetitions;
}

function applyFilters() {
  const query = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const visible = [];
  for (const { card, entry, searchText } of cards) {
    const matchesCategory = category === "all" || category === entry.category;
    const matchesQuery = query.every((word) => {
      if (/^\d+$/.test(word)) return Number(word) === entry.id;
      return searchText.includes(word);
    });
    card.hidden = !matchesCategory || !matchesQuery;
    if (card.hidden) card.open = false;
    else visible.push(card);
  }
  if (visible.length && !visible.some((card) => card.open)) visible[0].open = true;
  const label = cards.length + " practicals";
  count.textContent = visible.length === cards.length ? label : visible.length + " of " + label;
  empty.hidden = visible.length !== 0;

  if (competitionCards.length) {
    const visibleComp = [];
    for (const { card, entry, searchText } of competitionCards) {
      const matchesQuery = query.every((word) => {
        if (/^\d+$/.test(word)) return Number(word) === entry.id;
        return searchText.includes(word);
      });
      card.hidden = !matchesQuery;
      if (card.hidden) card.open = false;
      else visibleComp.push(card);
    }
    if (visibleComp.length && !visibleComp.some((card) => card.open)) visibleComp[0].open = true;
    if (competitionsEmpty) competitionsEmpty.hidden = visibleComp.length !== 0;
  }
}

function setActiveNav(activeAnchor) {
  navLinks.forEach((anchor) => {
    if (anchor === activeAnchor) anchor.setAttribute("aria-current", "location");
    else anchor.removeAttribute("aria-current");
  });
}

function setNavigation() {
  const selected = window.location.hash || "#home";
  setView(selected === "#competitions" ? "competitions" : "home");
  const match = navLinks.find((anchor) => anchor.hash === selected);
  if (match) setActiveNav(match);
}

function setupMenu() {
  const menu = document.querySelector(".menu-toggle");
  const sidebar = document.querySelector("#sidebar");
  const mobile = window.matchMedia("(max-width: 740px)");
  function setExpanded(expanded) {
    sidebar.hidden = !expanded;
    document.body.classList.toggle("sidebar-collapsed", !expanded);
    menu.setAttribute("aria-expanded", String(expanded));
  }
  setExpanded(!mobile.matches);
  mobile.addEventListener("change", ({ matches }) => setExpanded(!matches));
  menu.addEventListener("click", () => setExpanded(sidebar.hidden));
  sidebar.querySelectorAll("nav a, .create-btn").forEach((anchor) => {
    anchor.addEventListener("click", () => {
      if (anchor.dataset.view) setView(anchor.dataset.view);
      if (anchor.dataset.filter) setCategory(anchor.dataset.filter);
      if (anchor.dataset.openId) openPracticalById(Number(anchor.dataset.openId));
      if (anchor.matches("nav a")) setActiveNav(anchor);
      if (mobile.matches) {
        setExpanded(false);
        menu.focus({ preventScroll: true });
      }
    });
  });
  sidebar.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobile.matches) {
      setExpanded(false);
      menu.focus();
    }
  });
}

async function init() {
  setupMenu();
  setNavigation();
  window.addEventListener("hashchange", setNavigation);
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  focusCards.forEach((card) => {
    card.addEventListener("click", () => {
      setView("home");
      setCategory(card.dataset.focus);
      document.querySelector("#practicals")?.scrollIntoView({ behavior: "smooth" });
    });
  });
  createBtn?.addEventListener("click", () => {
    setView("home");
    setCategory("all");
    openPracticalById(1);
  });
  try {
    const [practicalsRes, explanationsRes] = await Promise.all([
      fetch("practicals.json"),
      fetch("explanations.json"),
    ]);
    if (!practicalsRes.ok) throw new Error("Index unavailable");
    cards = (await practicalsRes.json()).map(createCard);
    list.replaceChildren(...cards.map(({ card }) => card));

    if (explanationsRes.ok && competitionsList && competitionTemplate) {
      competitionCards = (await explanationsRes.json()).map(createCompetitionCard);
      competitionsList.replaceChildren(...competitionCards.map(({ card }) => card));
    } else if (competitionsList) {
      document.querySelector("#competitions-error").hidden = false;
    }

    search.disabled = false;
    search.addEventListener("input", applyFilters);
    filters.forEach((button) => {
      button.disabled = false;
      button.addEventListener("click", () => setCategory(button.dataset.category));
    });
    applyFilters();
    // Preload all 14 scripts first, then all CSV datasets into Blob URLs for offline use.
    await Promise.allSettled(cards.map(loadCardSource));
    await Promise.allSettled(cards.map(preloadDataset));
  } catch {
    count.textContent = "";
    document.querySelector("#load-error").hidden = false;
  }
}

init();
