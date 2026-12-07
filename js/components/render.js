// ОТРИСОВКА страниц из данных js/data/. Раздел 3D собирается в works3d.js.

let worksCategory = "design";

function renderBrand() {
  $("brandName").textContent = profile.brand;
  $("brandSub").textContent = profile.brandSub;
  document.title = `${profile.name} — ${profile.role}`;
}

// Верх карточки: картинка или спокойная панель с цифрами
function coverHtml(p) {
  if (p.cover) return `<div class="cover" style="background-image:url('${p.cover}')"></div>`;
  const facts = (p.facts || []).slice(0, 3).map((f) => `<div><b>${f.v}</b><small>${f.l}</small></div>`).join("");
  return `<div class="cover panel">${facts || `<b class="art-letter">${p.title[0]}</b>`}</div>`;
}

function featuredCard(p) {
  return `
    <article class="card">
      ${coverHtml(p)}
      <div class="card-body">
        <span class="status">${p.status}</span><h3>${p.title}</h3><p>${p.summary}</p>
        <button class="btn" data-project="${p.title}">Открыть кейс</button>
      </div>
    </article>`;
}

// Крупная карточка главного кейса: схема core loop на светлой плашке, коротко о проекте, кнопка
function mainFeaturedCard(p) {
  const loop = p.schemes?.[0];
  const facts = (p.facts || []).slice(0, 3).map((f) => `<div><b>${f.v}</b><small>${f.l}</small></div>`).join("");
  return `
    <article class="card main-card">
      ${loop ? `<div class="main-art"><img src="${loop.src}" alt="${loop.title}"></div>` : ""}
      <div class="card-body">
        <span class="badge-main">Главный кейс</span>
        <span class="status">${p.status}</span><h3>${p.title}</h3><p>${p.summary}</p>
        ${facts ? `<div class="main-facts">${facts}</div>` : ""}
        <button class="btn primary" data-project="${p.title}">О курсовой</button>
      </div>
    </article>`;
}

// Фото в арочной рамке с тонким смещённым контуром, без надписей
function portraitHtml() {
  return `
    <div class="pf">
      <span class="pf-ring"></span>
      <div class="pf-img" id="photoBox"><i class="pf-shade"></i></div>
    </div>`;
}

const arrowSvg = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 12L12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function contactsHtml() {
  const c = profile.contacts;
  const links = [["Telegram", "написать в личные", c.telegram], ["Instagram", "посмотреть профиль", c.instagram], ["GitHub", "код моих игр", c.github]];
  return `
    <section class="contacts" id="contacts">
      <div class="ct-card">
        <i class="ct-glow a"></i><i class="ct-glow b"></i>
        <span class="ct-deco" aria-hidden="true">LET'S PLAY</span>
        <i class="ct-px p1"></i><i class="ct-px p2"></i><i class="ct-px p3"></i><i class="ct-px p4"></i>
        <div class="ct-in">
          <span class="eyebrow">Контакты</span>
          <h2>Давайте работать вместе</h2>
          <p class="ct-lead">Ищу стажировку в геймдизайне. Напишите мне на почту или в Telegram, расскажу о своих проектах и пришлю резюме.</p>
          <button class="mail-big" data-copymail>${c.email}</button>
          <p class="copy-note">Нажми на почту, чтобы скопировать</p>
          <div class="ct-links">${links.map(([n, d, h]) => `
            <a class="ct-link" href="${h}" target="_blank" rel="noreferrer"><span><b>${n}</b><small>${d}</small></span>${arrowSvg}</a>`).join("")}
          </div>
          <div class="btns"><a class="btn primary" href="${profile.resume}" download>Скачать резюме (PDF)</a></div>
        </div>
      </div>
    </section>`;
}

function renderHome() {
  const s = profile.seeking;
  const featured = featuredSlugs.map((x) => projects.bySlug(x)).filter(Boolean);
  const mainProject = featured.find((p) => p.main);
  const second = featured.find((p) => !p.main);
  $("homeRoot").innerHTML = `
    <section class="hero">
      <div class="hero-text">
        <p class="role"><b>${profile.heroRole}</b><span class="seek">${profile.heroSeek}</span></p>
        <h1 id="name"><span>${profile.firstName}</span><span class="out">${profile.lastName}</span></h1>
        <p class="statement">${profile.intro}</p>
        <p class="uni">${profile.uni}</p>
        <div class="tools-row">${profile.tools.map((t) => `<i>${t}</i>`).join("")}</div>
        <div class="btns">${mainProject ? `<button class="btn primary" data-project="${mainProject.title}">Курсовой проект</button>` : ""}${second ? `<button class="btn" data-project="${second.title}">Кейс ${second.title}</button>` : ""}<a class="btn" href="#works" data-go="works">Мои работы</a></div>
      </div>
      <div class="hero-photo">${portraitHtml()}</div>
    </section>

    <section class="seeking">
      <div><span class="eyebrow">Открыта к предложениям</span><h2>${s.title}</h2><p>${s.text}</p></div>
      <div><span class="eyebrow">${s.tasksTitle}</span><ul class="tasks">${s.tasks.map((t) => `<li>${t}</li>`).join("")}</ul></div>
    </section>

    <section class="featured">
      <span class="eyebrow">Избранные кейсы</span><h2>С чего начать</h2>
      <div class="feat-grid${mainProject ? " has-main" : ""}">${featured.map((p) => (p.main ? mainFeaturedCard(p) : featuredCard(p))).join("")}</div>
    </section>

    ${contactsHtml()}`;

  const img = new Image();
  img.alt = profile.name;
  img.src = profile.photo;
  img.onerror = () => { // если фото нет, показывается спокойная заглушка
    const stub = document.createElement("div");
    stub.className = "ph";
    stub.textContent = profile.firstName[0];
    img.replaceWith(stub);
  };
  $("photoBox").prepend(img);
}

// ---------- Мои работы ----------
function renderWorks() {
  $("worksRoot").innerHTML = `
    <span class="eyebrow">Мои работы</span><h2>Работы</h2>
    <div class="seg" id="seg" role="group" aria-label="Категория">${workCategories.map(([key, label]) => `<button data-cat="${key}">${label}</button>`).join("")}</div>
    <div id="worksPanel"></div>`;
  paintWorks();
}

function paintWorks() {
  stopShowcase();
  document.querySelectorAll("#seg button").forEach((b) => {
    b.classList.toggle("on", b.dataset.cat === worksCategory);
    b.setAttribute("aria-pressed", b.dataset.cat === worksCategory);
  });
  $("worksPanel").innerHTML = worksCategory === "design" ? designHtml() : showcaseHtml(worksCategory);
  if (worksCategory !== "design") mountShowcase(worksCategory);
}

function setWorksCategory(cat) {
  worksCategory = cat;
  paintWorks();
}

// Геймдизайн: у каждого проекта коротко и по делу: что это, моя роль, результат
function designHtml() {
  return `<div class="briefs">${projects.byTab("design").map((p) => `
    <article class="brief${p.main ? " main" : ""}">
      <div class="brief-head">
        ${p.main ? `<span class="badge-main">Главный кейс</span>` : ""}
        <h3>${p.title}</h3><span class="status">${p.status}</span>${tagsHtml(p.tools)}
        <button class="btn" data-project="${p.title}">${p.course ? "О курсовой" : "Открыть кейс"}</button>
      </div>
      <dl>
        <dt>О проекте</dt><dd>${p.brief.what}</dd>
        <dt>Моя роль</dt><dd>${p.brief.role}</dd>
        <dt>Результат</dt><dd>${p.brief.result}</dd>
      </dl>
    </article>`).join("")}</div>`;
}

function renderExperience() {
  $("experienceRoot").innerHTML = `
    <span class="eyebrow">Опыт</span><h2>Опыт и образование</h2>
    <div class="tl">${experience.map((e) => `
      <div class="tl-item${e.featured ? " featured" : ""}"><div class="tl-card">
        ${e.featured ? `<span class="now-tag">${e.badge}</span>` : ""}
        <span class="tl-when">${e.when}</span><h3>${e.title}</h3>
        ${e.where ? `<div class="tl-where">${e.where}</div>` : ""}<p>${e.text}</p>
        ${e.image ? `<button class="btn" data-image="${e.image}" data-caption="${e.imageCaption || ""}">${e.imageLabel || "Смотреть"}</button>` : ""}
      </div></div>`).join("")}
    </div>`;
}
