const search = document.getElementById("project-search");
const stage = document.getElementById("stage-filter");
const filters = document.getElementById("catalog-filters");
const categories = Array.from(filters.querySelectorAll("[data-category]"));
const resultCount = document.getElementById("results-count");
const emptyState = document.getElementById("no-results");
const reset = document.getElementById("reset-filters");

function normalize(text) {
  return text.normalize("NFKD")
    .toLowerCase()
    .replace(/\p{Mark}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const catalog = Array.from(document.querySelectorAll(".project-group"), (group) => ({
  group,
  count: group.querySelector("[data-group-count]"),
  projects: Array.from(group.querySelectorAll("[data-project]"), (project) => ({
    project,
    searchText: normalize(project.textContent + " " + project.dataset.keywords)
  }))
}));

let category = "";

function updateCatalog() {
  const terms = normalize(search.value).split(" ").filter(Boolean);
  let total = 0;
  for (const {group, count, projects} of catalog) {
    const categoryMatches = !category || group.id === category;
    let visible = 0;
    for (const {project, searchText} of projects) {
      const matches = categoryMatches &&
        (!stage.value || stage.value === project.dataset.stage) &&
        terms.every((term) => searchText.includes(term));
      project.hidden = !matches;
      visible += Number(matches);
    }
    group.hidden = visible === 0;
    count.textContent = String(visible);
    total += visible;
  }
  resultCount.textContent = total === 1 ? "1 project" : total + " projects";
  emptyState.hidden = total > 0;
}

function selectCategory(value) {
  category = value;
  for (const button of categories) {
    button.setAttribute("aria-pressed", String(button.dataset.category === category));
  }
  updateCatalog();
}

function clearFilters() {
  search.value = "";
  stage.value = "";
  selectCategory("");
}

for (const button of categories) {
  button.addEventListener("click", () => selectCategory(button.dataset.category));
}
search.addEventListener("input", updateCatalog);
stage.addEventListener("change", updateCatalog);
reset.addEventListener("click", () => {
  clearFilters();
  search.focus();
});
for (const link of document.querySelectorAll("[data-catalog-jump]")) {
  link.addEventListener("click", clearFilters);
}
filters.hidden = false;

const fieldTabs = Array.from(document.querySelectorAll('.field [role="tab"]'));
const tabKeys = ["ArrowLeft", "ArrowRight", "Home", "End"];

function selectFieldTab(tab, moveFocus) {
  for (const item of fieldTabs) {
    const active = item === tab;
    item.setAttribute("aria-selected", String(active));
    item.tabIndex = active ? 0 : -1;
    document.getElementById(item.getAttribute("aria-controls")).hidden = !active;
  }
  if (moveFocus) tab.focus();
}

fieldTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectFieldTab(tab, false));
  tab.addEventListener("keydown", (event) => {
    if (!tabKeys.includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === "ArrowLeft") next = (index - 1 + fieldTabs.length) % fieldTabs.length;
    if (event.key === "ArrowRight") next = (index + 1) % fieldTabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = fieldTabs.length - 1;
    selectFieldTab(fieldTabs[next], true);
  });
});

const dialog = document.getElementById("media-dialog");
const title = document.getElementById("media-title");
const close = document.getElementById("media-close");
const video = document.getElementById("demo-video");
const audio = document.getElementById("demo-audio");
let currentMedia;
let opener;

if (typeof dialog.showModal === "function") {
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-media]");
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();

    opener = link;
    title.textContent = link.dataset.title;
    currentMedia = link.dataset.media === "audio" ? audio : video;
    if (currentMedia === video) video.poster = link.dataset.poster;
    currentMedia.src = link.href;
    currentMedia.hidden = false;
    dialog.showModal();
    close.focus();
    currentMedia.play().catch(() => {});
  });
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (!currentMedia) return;
    currentMedia.pause();
    currentMedia.removeAttribute("src");
    currentMedia.load();
    currentMedia.hidden = true;
    opener?.focus();
    currentMedia = undefined;
    opener = undefined;
  });
}
