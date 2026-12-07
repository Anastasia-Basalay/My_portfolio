// ВИТРИНА РАБОТ для вкладок 3D, Unity и 2D.
// Сверху открыта одна работа (крупно, с описанием), снизу лента всех работ:
// нажми на карточку, и работа откроется на месте предыдущей.
//   3D    — модель, которую можно крутить, рендер, сетка
//   Unity — фото и видео игры (листаются стрелками), описание, ссылка на GitHub
//   2D    — экраны проекта, которые листаются стрелками

const show = {
  "3d": { i: 0, mode: "model", viewer: null },
  unity: { i: 0, s: 0 },
  "2d": { i: 0, s: 0 }
};

const fmt = (n) => Number(n).toLocaleString("ru-RU").replace(/\u00a0/g, " ");
const items = (kind) => projects.byTab(kind);
const cur = (kind) => items(kind)[show[kind].i];

// ---------- общие куски ----------

// Правая колонка: что за работа, что сделала, что использовала
function infoHtml(kind, p) {
  const stats = kind === "3d" && p.tris
    ? `<div class="stats"><div><b>${fmt(p.tris)}</b><small>треугольников</small></div><div><b>${p.parts}</b><small>${p.parts === 1 ? "часть модели" : "части модели"}</small></div><div><b>.glb</b><small>формат файла</small></div></div>`
    : "";
  const links = [
    p.repo ? `<a class="btn primary" href="${p.repo}" target="_blank" rel="noreferrer">Код на GitHub ↗</a>` : "",
    p.demo ? `<button class="btn" data-play="${p.demo}">Играть</button>` : ""
  ].join("");
  return `
    <span class="status">${p.status}</span><h3>${p.title}</h3><p class="info-sum">${p.summary}</p>
    ${stats}
    <ul class="points">${p.points.map((x) => `<li>${x}</li>`).join("")}</ul>
    <h4 class="used-h">Что использовала</h4>${tagsHtml(p.tools)}
    ${links ? `<div class="btns info-links">${links}</div>` : ""}
    ${p.why ? `<div class="callout"><b>${p.why.title}</b>${p.why.text}</div>` : ""}`;
}

// ---------- лента работ ----------
function ribbonItem(kind, p, i, on) {
  const sub = kind === "3d" ? (p.tris ? `${fmt(p.tris)} треуг.` : p.status) : kind === "unity" ? p.tools.slice(1).join(" · ") : p.status;
  return `<button class="rb-item${on ? " on" : ""}" data-pick="${kind}:${i}" aria-label="Открыть: ${p.title}"${on ? ' aria-current="true"' : ""}>
    <span class="rb-img"><img src="${p.cover}" alt="" loading="lazy" draggable="false"></span>
    <span class="rb-t">${p.title}</span><small>${sub}</small></button>`;
}

const ribbonItemsHtml = (kind) => items(kind).map((p, i) => ribbonItem(kind, p, i, i === show[kind].i)).join("");

let ribbonObserver = null;

// Нижняя лента прокручивается вручную плавно на всех вкладках.
// Стрелки двигают только ленту — верхняя выбранная работа не меняется.
function initRibbon(kind) {
  ribbonObserver?.disconnect();
  ribbonObserver = null;
  const rb = $("ribbon");
  if (!rb) return;
  const track = rb.querySelector(".rb-track");
  track.innerHTML = ribbonItemsHtml(kind);
  rb.classList.add("manual");
}

function markRibbon(kind) {
  document.querySelectorAll(".rb-item").forEach((b) => {
    const on = b.dataset.pick === `${kind}:${show[kind].i}`;
    b.classList.toggle("on", on);
    on ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current");
  });
}

// ---------- 3D ----------
function modes3d(p) {
  return [p.model !== undefined && ["model", "Модель 3D"], p.render && ["render", "Рендер"],
    p.renderVideo && ["video", "Видео-рендер"], p.model !== undefined && ["wire", "Сетка"]].filter(Boolean);
}

function stage3dHtml(p) {
  const hasProcess = p.process?.some((s) => s.img);
  return `
    <div class="stage3d">
      <div class="stage3d-view">
        <div class="stage-modes">${modes3d(p).map(([k, l]) => `<button class="mode${k === show["3d"].mode ? " on" : ""}" data-mode3d="${k}">${l}</button>`).join("")}</div>
        <div class="stage-media" id="stageMedia"></div>
      </div>
      <aside class="stage3d-info">${infoHtml("3d", p)}</aside>
    </div>
    ${hasProcess ? `<h3 class="sub-h">Этапы работы</h3>
    <div class="process">${p.process.filter((s) => s.img).map((s, i) => `
      <figure class="proc"><img src="${s.img}" alt="${s.t}" data-gallery-kind="3d" data-gallery-src="${s.img}" data-caption="${p.title}: ${s.t}"><figcaption>${i + 1}. ${s.t}</figcaption></figure>`).join("")}
    </div>` : ""}`;
}

function note3d(text) {
  const box = document.querySelector("#stageMedia .viewer");
  if (!box) return;
  box.querySelector(".v-loading")?.remove();
  if (text) box.insertAdjacentHTML("beforeend", `<div class="v-loading">${text}</div>`);
}

function paint3dMedia() {
  const st = show["3d"];
  st.viewer?.dispose();
  st.viewer = null;
  const media = $("stageMedia");
  if (!media) return;
  const p = cur("3d");
  if (st.mode === "render") {
    const shot = p.render;
    media.innerHTML = `<img class="still" src="${shot.image}" alt="${shot.caption}" data-gallery-kind="3d" data-gallery-src="${shot.image}" data-caption="${shot.caption}">`;
    return;
  }
  if (st.mode === "video") {
    media.innerHTML = `<video class="still" controls playsinline preload="metadata" src="${p.renderVideo}"></video>`;
    return;
  }
  if (!p.model) {
    st.mode = "render";
    return paint3dMedia();
  }
  const wire = st.mode === "wire";
  media.innerHTML = `
    <div class="viewer">
      <img class="v-poster" src="${p.render?.image || p.cover || ""}" alt="">
      <div class="v-tools">
        <button class="on" data-vtool="rotate">Вращение</button>
        <button data-vtool="reset">Сброс</button><button data-vtool="full" aria-label="На весь экран">⛶</button>
      </div>
    </div>`;
  const box = media.querySelector(".viewer");
  note3d("Загрузка 3D…");
  window.loadThree().then(() => {
    if (!box.isConnected || document.body.dataset.page !== "works") return; // вкладку уже закрыли
    st.viewer = createViewer(box);
    st.viewer.setWireframe(wire);
    st.viewer.setModel(models[p.model], () => { box.classList.add("ready"); note3d(""); },
      // не загрузилось: остаётся рендер
      () => note3d(settings.allowModelDrop ? "Локально модель не загружается: перетащи .glb сюда или опубликуй сайт." : "Модель не загрузилась, показан рендер."));
  }).catch(() => note3d("3D не загрузилось, показан рендер."));
}

function set3dMode(mode) {
  show["3d"].mode = mode;
  document.querySelectorAll("[data-mode3d]").forEach((b) => b.classList.toggle("on", b.dataset.mode3d === mode));
  paint3dMedia();
}

function tool3d(name, button) {
  const viewer = show["3d"].viewer;
  if (name === "full") { document.fullscreenElement ? document.exitFullscreen() : document.querySelector(".stage3d-view").requestFullscreen?.(); return; }
  if (!viewer) return;
  if (name === "wire") button.classList.toggle("on", viewer.toggleWireframe());
  if (name === "rotate") button.classList.toggle("on", viewer.toggleRotate());
  if (name === "reset") viewer.reset();
}

// В просмотрщике 3D-листает все изображения текущей работы: рендер и этапы.
function zoom3d(src) {
  const p = cur("3d");
  const entries = [
    ...(p.render?.image ? [{ src: p.render.image, cap: p.render.caption || "Финальный рендер" }] : []),
    ...(p.process || []).filter((x) => x.img).map((x) => ({ src: x.img, cap: x.t }))
  ];
  const unique = entries.filter((x, i) => entries.findIndex((y) => y.src === x.src) === i);
  const index = Math.max(0, unique.findIndex((x) => x.src === src));
  openLightbox(unique.map((x) => x.src), index, unique.map((x) => `${p.title} · ${x.cap}`));
}

// ---------- Unity и 2D: фото и видео, которые листаются ----------
function stageSliderHtml(kind, p) {
  const many = p.slides.length > 1;
  const photoNo = (i) => p.slides.slice(0, i + 1).filter((s) => s.type === "image").length;
  return `
    <div class="stage3d">
      <div class="stage-col">
        <div class="slider" id="slider" tabindex="0" role="group" aria-roledescription="карусель" aria-label="${p.title}">
          <div class="sl-view" id="slView"></div>
          <span class="sl-kind" id="slKind"></span>
          ${many ? `<button class="sl-arrow" data-sl="-1" aria-label="Назад">‹</button><button class="sl-arrow r" data-sl="1" aria-label="Вперёд">›</button>` : ""}
        </div>
        <p class="sl-cap" id="slCap"></p>
        ${many ? `<div class="sl-thumbs">${p.slides.map((s, i) => `
          <button class="sl-th" data-slgo="${i}" aria-label="${s.type === "video" ? "Видео" : "Фото " + photoNo(i)}: ${s.cap}">
            <img src="${s.poster || s.src}" alt="" loading="lazy">${s.type === "video" ? '<i class="play">▶</i>' : ""}
            <span>${s.type === "video" ? "Видео" : "Фото " + photoNo(i)}</span></button>`).join("")}</div>` : ""}
      </div>
      <aside class="stage3d-info">${infoHtml(kind, p)}</aside>
    </div>`;
}

function paintSlide(kind) {
  const p = cur(kind);
  const st = show[kind];
  const view = $("slView");
  if (!view) return;
  const slide = p.slides[st.s];
  if (slide.type === "video") {
    view.innerHTML = `<video controls playsinline preload="metadata" poster="${slide.poster || ""}" src="${slide.src}"></video>`;
  } else {
    view.innerHTML = `<img src="${slide.src}" alt="${slide.cap}" data-slzoom="${kind}">`;
  }
  const photos = p.slides.filter((s) => s.type === "image");
  const total = p.slides.length;
  $("slKind").textContent = slide.type === "video" ? `Видео · ${st.s + 1} / ${total}` : `Фото ${photos.indexOf(slide) + 1} из ${photos.length}` + (total > photos.length ? ` · ${st.s + 1} / ${total}` : "");
  $("slCap").textContent = slide.cap;
  document.querySelectorAll(".sl-th").forEach((b, i) => b.classList.toggle("on", i === st.s));
}

function slideStep(kind, d) {
  const total = cur(kind).slides.length;
  show[kind].s = (show[kind].s + d + total) % total;
  paintSlide(kind);
}

function slideGo(kind, i) {
  show[kind].s = i;
  paintSlide(kind);
}

// Увеличение фото: в окне листаются все фото работы (видео пропускаются)
function zoomSlide(kind) {
  const p = cur(kind);
  const photos = p.slides.filter((s) => s.type === "image");
  openLightbox(photos.map((s) => s.src), Math.max(0, photos.indexOf(p.slides[show[kind].s])), photos.map((s) => `${p.title} · ${s.cap}`));
}

// ---------- общий каркас ----------
const skillsHtml = () => {
  const m = profile.modeling;
  return `<div class="skills3d"><p>${m.lead}</p><div class="tools-row">${m.tags.map((t) => `<i>${t}</i>`).join("")}</div></div>`;
};

const stageHtml = (kind, p) => (kind === "3d" ? stage3dHtml(p) : stageSliderHtml(kind, p));

function showcaseHtml(kind) {
  const list = items(kind);
  const p = list[show[kind].i];
  return `
    ${kind === "3d" ? skillsHtml() : ""}
    <div class="show" data-kind="${kind}">
      <div id="stageHost">${stageHtml(kind, p)}</div>
      ${list.length > 1 ? `
      <div class="ribbon-block">
        <div class="rb-head"><h3 class="sub-h">Другие работы</h3>
          <div class="rb-controls" aria-label="Переключить работу">
            <button class="rb-arrow" data-rbscroll="-1" aria-label="Предыдущая работа">‹</button>
            <button class="rb-arrow" data-rbscroll="1" aria-label="Следующая работа">›</button>
          </div>
        </div>
        <div class="ribbon" id="ribbon"><div class="rb-track"></div></div>
      </div>` : ""}
    </div>`;
}

// Включает живые части: 3D-модель или фото/видео, ленту
function mountShowcase(kind) {
  if (kind === "3d") { if (document.body.dataset.page === "works") paint3dMedia(); } else paintSlide(kind);
  initRibbon(kind);
}

// Вкладка «Мои работы» открылась: запускаем 3D (пока она была скрыта, просмотрщик не создавался)
function startShowcase() {
  if (worksCategory === "3d") paint3dMedia();
}

function stopShowcase() {
  if (document.fullscreenElement) document.exitFullscreen();
  const v = show["3d"].viewer;
  v?.dispose();
  show["3d"].viewer = null;
  document.querySelectorAll("#worksPanel video").forEach((x) => x.pause());
  ribbonObserver?.disconnect();
  ribbonObserver = null;
}

// Лента: открыть другую работу на месте текущей
function pickShowcase(kind, i, { quiet = false } = {}) {
  const st = show[kind];
  const host = $("stageHost");
  if (!host) return;
  if (st.i !== i) {
    document.querySelectorAll("#worksPanel video").forEach((x) => x.pause());
    show["3d"].viewer?.dispose();
    show["3d"].viewer = null;
    st.i = i;
    st.mode = kind === "3d" && !cur(kind).model ? "render" : "model";
    st.s = 0;
    host.innerHTML = stageHtml(kind, cur(kind));
    if (kind === "3d") paint3dMedia(); else paintSlide(kind);
    markRibbon(kind);
    setHash(`works/${cur(kind).slug}`);
  }
  if (quiet) return;
  document.querySelector(`.rb-item[data-pick="${kind}:${i}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  const top = host.getBoundingClientRect().top;
  if (top < 70 || top > innerHeight * 0.5) scrollTo({ top: scrollY + top - 84, behavior: "smooth" });
}

// По ссылке вида #works/goose: запоминаем выбранную работу (перерисовывает router)
function selectBySlug(project) {
  const kind = project.tab;
  const i = items(kind).indexOf(project);
  if (i < 0) return;
  show[kind].i = i;
  show[kind].mode = kind === "3d" && !project.model ? "render" : "model";
  show[kind].s = 0;
}
