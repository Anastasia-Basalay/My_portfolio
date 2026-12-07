// ПОВЕДЕНИЕ: полоса прокрутки, кнопка «наверх», подгонка имени, клики.

// Кнопка «наверх» и линия под шапкой (чтобы вкладки не терялись на контенте)
function initScrollBar() {
  let queued = false;
  addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { // не чаще одного раза за кадр
      $("toTop").classList.toggle("show", scrollY > 400);
      document.querySelector("nav").classList.toggle("scrolled", scrollY > 8);
      queued = false;
    });
  }, { passive: true });
  $("toTop").onclick = () => scrollTo({ top: 0, behavior: "smooth" });
}

// Подгоняет размер имени под доступную ширину, чтобы любое имя помещалось целиком
function fitName() {
  const h1 = $("name");
  if (!h1) return;
  const box = h1.parentElement;
  const limit = box.clientWidth;
  if (limit <= 0) return; // вкладка сейчас скрыта
  const widest = () => Math.max(...[...h1.children].map((line) => line.offsetWidth));
  h1.style.fontSize = "";
  let size = parseFloat(getComputedStyle(h1).fontSize);
  while (widest() > limit && size > 18) {
    size -= 2;
    h1.style.fontSize = size + "px";
  }
}

function initNameFit() {
  fitName();
  document.fonts?.ready.then(fitName);
  addEventListener("resize", fitName);
}

function initMenu() {
  $("burger").onclick = () => {
    const open = $("menu").classList.toggle("open");
    $("burger").setAttribute("aria-expanded", open);
  };
}

function toast(text = "Скопировано") {
  const el = $("toast");
  el.textContent = text;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 1800);
}

// Копирование: сначала современный способ, затем запасной (работает и при открытии файла двойным щелчком)
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* пробуем запасной способ */ }
  const area = document.createElement("textarea");
  area.value = text;
  area.style.cssText = "position:fixed;opacity:0";
  document.body.append(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { ok = false; }
  area.remove();
  return ok;
}

// Все клики страницы в одном месте (делегирование)
function initClicks() {
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (t.closest("#contactBtn, [data-contact]")) return openContact();
    if (t.closest("#phoneBtn")) return revealPhone(t.closest("#phoneBtn"));
    if (t.closest("[data-close]") || t.tagName === "DIALOG") return t.closest("dialog").close();

    // раздел «Мои работы»
    const cat = t.closest("[data-cat]");
    if (cat) { setHash("works"); return setWorksCategory(cat.dataset.cat); }
    const pick = t.closest("[data-pick]");
    if (pick) { const [kind, i] = pick.dataset.pick.split(":"); return pickShowcase(kind, +i); }
    const ribbonScroll = t.closest("[data-rbscroll]");
    if (ribbonScroll) {
      const ribbon = $("ribbon");
      if (ribbon) ribbon.scrollBy({ left: Number(ribbonScroll.dataset.rbscroll) * Math.max(220, ribbon.clientWidth * 0.72), behavior: "smooth" });
      return;
    }
    const mode = t.closest("[data-mode3d]");
    if (mode) return set3dMode(mode.dataset.mode3d);
    const tool = t.closest("[data-vtool]");
    if (tool) return tool3d(tool.dataset.vtool, tool);
    const step = t.closest("[data-sl]");
    if (step) return slideStep(worksCategory, +step.dataset.sl);
    const go = t.closest("[data-slgo]");
    if (go) return slideGo(worksCategory, +go.dataset.slgo);
    const zoom = t.closest("[data-slzoom]");
    if (zoom) return zoomSlide(zoom.dataset.slzoom);
    const play = t.closest("[data-play]");
    if (play) { const view = $("slView"); if (view) view.innerHTML = `<iframe src="${play.dataset.play}" allowfullscreen allow="fullscreen; gamepad"></iframe>`; return; }

    // курсовая: «Ознакомиться подробнее» и «Кратко о курсовой»
    const more = t.closest("[data-course-more]");
    if (more) return showCourse(projects.bySlug(more.dataset.courseMore), "full");
    const back = t.closest("[data-course-back]");
    if (back) return showCourse(projects.bySlug(back.dataset.courseBack), "summary");

    if (t.closest("[data-copymail]")) {
      copyText(profile.contacts.email).then((ok) => toast(ok ? "Почта скопирована" : "Не удалось скопировать"));
      return;
    }
    const copy = t.closest("[data-copylink]");
    if (copy) {
      copyText(location.href.split("#")[0] + "#" + copy.dataset.copylink).then((ok) => toast(ok ? "Ссылка скопирована" : "Не удалось скопировать"));
      return;
    }

    // кейс: нажатие на кнопку «Открыть кейс»
    const project = t.closest("[data-project]");
    if (project) return openProject(project.dataset.project, project);

    // картинки: документы, кадры 3D и Unity, экраны 2D, листание
    const gallery = t.closest("[data-gallery-kind]");
    if (gallery?.dataset.galleryKind === "3d") return zoom3d(gallery.dataset.gallerySrc);
    const still = t.closest("[data-still],[data-image]");
    if (still) return openLightbox([still.dataset.still || still.dataset.image], 0, still.dataset.caption || "");
    const scheme = t.closest("[data-lbs]");
    if (scheme) {
      const p = projects.bySlug(scheme.dataset.lbs);
      return openLightbox(p.schemes.map((s) => s.src), +scheme.dataset.i, p.schemes.map((s) => s.cap));
    }
    const screen = t.closest("[data-lbx]");
    if (screen) {
      const [slug, i] = screen.dataset.lbx.split(":");
      const p = projects.bySlug(slug);
      return openLightbox(p.screens.map((s) => s.src), +i, p.title);
    }
    const lb = t.closest("[data-lb]");
    if (lb) return lbStep(+lb.dataset.lb);
  });

  // После закрытия кейса адрес возвращается к вкладке, а фокус на кнопку, из которой его открыли
  $("modal").addEventListener("close", () => {
    setHash(document.body.dataset.page || "about");
    modalOpener?.focus();
    modalOpener = null;
  });

  // В листалке фото и видео (Unity, 2D) тоже работают стрелки, когда фокус внутри неё
  addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key) || document.querySelector("dialog[open]")) return;
    if (!document.activeElement?.closest(".slider, .sl-thumbs") || !$("slider")) return;
    e.preventDefault();
    slideStep(worksCategory, e.key === "ArrowRight" ? 1 : -1);
  });

  // В просмотре картинок листаем стрелками клавиатуры
  addEventListener("keydown", (e) => {
    if (!$("docDialog").open || lightbox.images.length < 2) return;
    if (e.key === "ArrowRight") lbStep(1);
    if (e.key === "ArrowLeft") lbStep(-1);
  });
}
