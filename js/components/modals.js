// ОКНА: кейс проекта, просмотр картинок, окно «Связаться».

let lightbox = { images: [], i: 0, caption: "" };
let modalOpener = null; // кнопка, из которой открыли кейс: после закрытия фокус вернётся на неё

// Адрес кейса в строке браузера, например index.html#works/sledak (можно отправить вместе с резюме)
function setHash(value) {
  try { history.replaceState(null, "", "#" + value); } catch { /* некоторые браузеры запрещают это для файлов */ }
}

// Тело окна кейса (одно и то же для всех геймдизайн-проектов и для подробного разбора курсовой)
function projectBodyHtml(p) {
  const links = p.links || [];
  const proof = p.proof
    ? `<button class="proof-card" data-image="${p.proof.image}" data-caption="${p.proof.caption}"><b>${p.proof.label}</b><small>Нажми, чтобы открыть документ</small></button>`
    : "";
  const brief = p.brief
    ? `<dl class="m-brief"><dt>О проекте</dt><dd>${p.brief.what}</dd><dt>Моя роль</dt><dd>${p.brief.role}</dd><dt>Результат</dt><dd>${p.brief.result}</dd></dl>`
    : "";
  return `
    <div class="m-body">
      <span class="status">${p.status}</span>
      <h3>${p.title}</h3><p class="m-sum">${p.summary}</p>
      ${brief}${proof}
      ${p.facts?.length ? `<div class="facts-row">${p.facts.map((f) => `<div class="fk"><b>${f.v}</b>${f.l}</div>`).join("")}</div>` : ""}
      ${caseBlocks(p)}
      ${p.stages ? `<div class="stages">${p.stages.map((x) => `<span class="st ${x.done ? "done" : "wip"}">${x.done ? "Готово" : "В плане"}: ${x.t}</span>`).join("")}</div>` : ""}
      ${p.points.length ? `<ul class="points">${p.points.map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}
      ${tagsHtml(p.tools)}
      <div class="btns m-actions">
        ${links.map((l) => `<a class="btn" href="${l.href}" target="_blank" rel="noreferrer">${l.label}</a>`).join("")}
        <button class="btn" data-close>Закрыть</button>
      </div>
    </div>`;
}

// Показывает html в окне кейса и подключает живые части (мини-игра, схемы)
function paintModal(html, p) {
  $("modal").innerHTML = html;
  if (!$("modal").open) $("modal").showModal();
  $("modal").scrollTop = 0; // браузер мог прокрутить окно к первой ссылке
  if (p?.walkthrough) initWalkthrough($("modal"));
  if (p?.schemes) initSchemes($("modal"), p);
  if (p) setHash(`works/${p.slug}`);
}

function openProject(title, opener) {
  const p = projects.findByTitle(title);
  if (!p) return;
  modalOpener = opener || document.activeElement;
  if (p.course) return showCourse(p, "summary"); // курсовая: сначала коротко, потом «Ознакомиться подробнее»
  paintModal(projectBodyHtml(p), p);
}

// Просмотр картинок в рамке; несколько картинок листаются стрелками
function openLightbox(images, index = 0, caption = "") {
  lightbox = { images, i: index, caption };
  const many = images.length > 1;
  $("docDialog").innerHTML = `
    <div class="doc"><div class="doc-in">
      <div class="doc-stage">
        ${many ? `<button class="lb-arrow" data-lb="-1" aria-label="Назад">‹</button>` : ""}
        <img id="lbImg" src="${images[index]}" alt="">
        ${many ? `<button class="lb-arrow r" data-lb="1" aria-label="Вперёд">›</button>` : ""}
      </div>
      <p class="doc-cap" id="lbCap"></p>
      <button class="btn" data-close>Закрыть</button>
    </div></div>`;
  paintLightbox();
  if (!$("docDialog").open) $("docDialog").showModal();
}

function paintLightbox() {
  const { images, i, caption } = lightbox;
  $("lbImg").src = images[i];
  const text = Array.isArray(caption) ? caption[i] : caption; // подпись одна на все или своя для каждой
  $("lbCap").textContent = text + (images.length > 1 ? ` · ${i + 1} / ${images.length}` : "");
}

function lbStep(d) {
  lightbox.i = (lightbox.i + d + lightbox.images.length) % lightbox.images.length;
  paintLightbox();
}

function openContact() {
  const c = profile.contacts;
  $("contactDialog").innerHTML = `
    <h3>Связаться со мной</h3>
    <div class="c-list">
      <a class="c-item" href="${c.telegram}" target="_blank" rel="noreferrer"><span>Telegram</span><small>написать</small></a>
      <a class="c-item" href="mailto:${c.email}"><span>Email</span><small>${c.email}</small></a>
      <button class="c-item" id="phoneBtn"><span>Телефон</span><small id="phoneVal">показать номер</small></button>
      <a class="c-item" href="${c.instagram}" target="_blank" rel="noreferrer"><span>Instagram</span><small>открыть</small></a>
      <a class="c-item" href="${c.github}" target="_blank" rel="noreferrer"><span>GitHub</span><small>открыть</small></a>
      <a class="c-item" href="${profile.resume}" download><span>Резюме</span><small>скачать PDF</small></a>
    </div>
    <button class="btn" data-close>Закрыть</button>`;
  $("contactDialog").showModal();
  $("contactDialog").scrollTop = 0;
}

// Номер скрыт: первое нажатие показывает его, второе открывает звонок
function revealPhone(button) {
  if (button.dataset.shown) { location.href = "tel:" + profile.contacts.phone.replace(/[^\d+]/g, ""); return; }
  button.dataset.shown = "1";
  $("phoneVal").textContent = profile.contacts.phone;
}
