// ВКЛАДКИ и ссылки на кейсы: index.html#works, index.html#works/sledak (откроет вкладку и сам кейс).

const pages = ["home", "works", "experience"];
// Старые адреса продолжают работать: #about и #contacts теперь ведут на «Главную»
const pageAlias = { about: "home", contacts: "home" };

function showPage(name) {
  name = pageAlias[name] || name;
  if (!pages.includes(name)) name = "home";
  const previous = document.body.dataset.page;
  document.querySelectorAll(".page").forEach((p) => p.classList.toggle("active", p.dataset.page === name));
  document.querySelectorAll("[data-go]").forEach((a) => {
    a.classList.toggle("current", a.dataset.go === name);
    a.toggleAttribute("aria-current", a.dataset.go === name);
  });
  if (!location.hash.startsWith("#" + name)) location.hash = name;
  $("menu").classList.remove("open");
  document.body.dataset.page = name;
  if (previous !== name) scrollTo(0, 0);
  if (previous === "works" && name !== "works") stopShowcase();
  if (name === "works" && previous !== "works") startShowcase();
  if (name === "home") fitName();
}

// Читает адрес: вкладка и, если есть, кейс или работа (#works/sledak, #works/goose, #contacts)
function route() {
  const [page, slug] = location.hash.slice(1).split("/");
  showPage(page);
  if (page === "contacts") { $("contacts")?.scrollIntoView(); return; }
  const project = slug && projects.bySlug(slug);
  if (!project || (pageAlias[page] || page) !== "works") return;
  if (projects.hasCase(project)) {
    if (project.tab !== worksCategory) setWorksCategory(project.tab);
    openProject(project.title);
  } else {
    selectBySlug(project); // 3D, Unity, 2D: открываем работу на странице
    if (project.tab !== worksCategory) setWorksCategory(project.tab); else paintWorks();
  }
}

function initRouter() {
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-go]");
    if (!link) return;
    e.preventDefault();
    showPage(link.dataset.go);
  });
  addEventListener("hashchange", route);
  // Подгружаем 3D заранее, когда курсор подошёл к вкладке работ
  document.addEventListener("pointerover", (e) => {
    if (e.target.closest('[data-go="works"]')) window.loadThree?.().catch(() => {});
  });
  route();

  // Клавиши 1–3 открывают вкладки
  addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]") || e.metaKey || e.ctrlKey || e.altKey || e.target.closest("input,textarea")) return;
    if (/^[1-3]$/.test(e.key)) showPage(pages[+e.key - 1]);
  });
}
