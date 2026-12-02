const list = document.querySelector("#practical-list");
const template = document.querySelector("#practical-template");
const search = document.querySelector("#search");
const filters = [...document.querySelectorAll(".filters button")];
const count = document.querySelector("#result-count");
const empty = document.querySelector("#empty-state");
const copyStatus = document.querySelector("#copy-status");
const navLinks = [...document.querySelectorAll("nav a")];
const focusCards = [...document.querySelectorAll(".focus-card")];
const createBtn = document.querySelector(".create-btn");
let cards = [];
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

function createCard(entry) {
  const card = template.content.firstElementChild.cloneNode(true);
  const path = "practicals/" + encodeURIComponent(entry.filename);
  const copyButton = card.querySelector(".copy");
  const copyLabel = card.querySelector(".copy-label");
  const codeArea = card.querySelector(".code-scroll");
  const output = card.querySelector("code");
  const message = card.querySelector(".code-message");
  const download = card.querySelector(".download");
  let source;
  let loading = false;
  let resetTimer;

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
      const downloadDataset = dataset.querySelector(".dataset-download");
      downloadDataset.href = encodeURIComponent(entry.dataset.file);
      downloadDataset.download = entry.dataset.file;
      downloadDataset.hidden = false;
    }
    dataset.hidden = false;
  }

  card.addEventListener("toggle", async () => {
    if (!card.open || loading || source !== undefined) return;
    loading = true;
    message.textContent = "Loading Python source…";
    message.hidden = false;
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error("Source unavailable");
      const text = await response.text();
      const lines = text.replace(/\r?\n$/, "").split("\n").length;
      card.querySelector(".line-numbers").textContent = Array.from(
        { length: lines }, (_, index) => index + 1
      ).join("\n");
      // The code and line numbers share a row count even when the file ends in a newline.
      highlight(text.replace(/\r?\n$/, ""), output);
      source = text;
      message.hidden = true;
      codeArea.hidden = false;
      copyButton.disabled = false;
    } catch {
      message.textContent = "Could not load the code. Reopen this practical to retry.";
    } finally {
      loading = false;
    }
  });

  copyButton.addEventListener("click", async () => {
    const copied = await copyText(source);
    clearTimeout(resetTimer);
    if (copied) {
      copyLabel.textContent = "Copied";
      copyStatus.textContent = "Copied " + entry.title + ".";
    } else {
      const range = document.createRange();
      range.selectNodeContents(output);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copyLabel.textContent = "Selected";
      copyStatus.textContent = "Code selected. Use your device’s Copy command or download the Python file.";
    }
    resetTimer = setTimeout(() => {
      copyLabel.textContent = "Copy code";
      copyStatus.textContent = "";
    }, 2200);
  });

  const searchText = [
    entry.id, String(entry.id).padStart(2, "0"), "practical", entry.title,
    entry.filename, entry.keywords, entry.dataset?.label, entry.dataset?.note,
    entry.dataset?.file,
    entry.category === "ai" ? "AI search" : "machine learning",
  ].join(" ").toLowerCase();

  return { card, entry, searchText };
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
}

function setActiveNav(activeAnchor) {
  navLinks.forEach((anchor) => {
    if (anchor === activeAnchor) anchor.setAttribute("aria-current", "location");
    else anchor.removeAttribute("aria-current");
  });
}

function setNavigation() {
  const selected = window.location.hash || "#home";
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
  focusCards.forEach((card) => {
    card.addEventListener("click", () => {
      setCategory(card.dataset.focus);
      document.querySelector("#practicals")?.scrollIntoView({ behavior: "smooth" });
    });
  });
  createBtn?.addEventListener("click", () => {
    setCategory("all");
    openPracticalById(1);
  });
  try {
    const response = await fetch("practicals.json");
    if (!response.ok) throw new Error("Index unavailable");
    cards = (await response.json()).map(createCard);
    list.replaceChildren(...cards.map(({ card }) => card));
    search.disabled = false;
    search.addEventListener("input", applyFilters);
    filters.forEach((button) => {
      button.disabled = false;
      button.addEventListener("click", () => setCategory(button.dataset.category));
    });
    applyFilters();
  } catch {
    count.textContent = "";
    document.querySelector("#load-error").hidden = false;
  }
}

init();
