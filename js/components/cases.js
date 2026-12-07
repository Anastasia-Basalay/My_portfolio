// БЛОКИ КЕЙСОВ внутри окна проекта: задание, документы, мини-игра, вопрос из опроса, «моя часть».

const mineHtml = (title, items) => `
  <div class="case mine"><h4>${title}</h4><ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul></div>`;

const assignmentHtml = (text) => `<div class="case"><div class="callout"><b>Суть задания</b>${text}</div></div>`;

const docsHtml = (docs) => `
  <div class="case"><h4>Документы</h4>
    <div class="docs">${docs.map((d) => `
      <article class="docitem"><span class="kind">${d.kind}</span><h5>${d.title}</h5><p>${d.text}</p>
        <ul>${d.items.map((i) => `<li>${i}</li>`).join("")}</ul></article>`).join("")}
    </div></div>`;

const questionHtml = (q) => `
  <div class="case"><h4>${q.title}</h4><p class="case-lead">${q.text}</p>
    <div class="bars">${q.bars.map((b) => `<div class="bar"><span>${b.l}</span><u><i style="--w:${b.v}%"></i></u><em>${b.t}</em></div>`).join("")}</div>
    <div class="callout"><b>Что значат проценты</b>${q.meaning}</div></div>`;

const whyHtml = (w) => `<div class="case"><div class="callout"><b>${w.title}</b>${w.text}</div></div>`;

// ---------- Мини-игра «Анализ пролитой жидкости»: можно пройти прямо в окне ----------
function walkthroughHtml() {
  return `
  <div class="case lq">
    <h4>Мини-игра «Анализ пролитой жидкости» <small>попробуй пройти</small></h4>
    <div class="lq-tabs">
      <button data-lq="1">1 · Роли</button><button data-lq="2">2 · Забор пробы</button>
      <button data-lq="3">3 · Реакция</button><button data-lq="4">4 · Итог</button>
    </div>
    <div class="lq-panel" id="lqPanel"></div>
    <div class="callout"><b>Почему так устроено</b>У ролей разное оборудование, поэтому улику нельзя пройти в одиночку: неверные роли получают подсказку обратиться к эксперту-биохимику. Мини-игра не даёт частичного результата: к выводу ведёт только точное попадание в зелёную зону шкалы и активная тряска.</div>
  </div>`;
}

function lqStepHtml(n) {
  if (n === 1) return `
    <div class="lq-roles">
      <div><b>Эксперт-биохимик (верная роль)</b><p>Флакон с реактивом, пипетка и пустая пробирка. Проходит две мини-игры: забор пробы со шкалой точности и реакцию с встряхиванием.</p></div>
      <div><b>Следователь, криминалист, судмедэксперт</b><p>Только пустая пробирка. Жидкость собирается без мини-игры, реакции нет. Система пишет: «Без реактива определить состав жидкости невозможно».</p></div>
    </div>`;
  if (n === 2) return `
    <div class="lq-s2">
      <div class="lq-scale"><i class="lq-marker" id="lqMarker"></i></div>
      <div class="lq-side">
        <button class="btn primary" id="lqPress">Нажать на пипетку</button>
        <p class="lq-out" id="lqOut">Нажми, когда стрелка будет в зелёной зоне.</p>
        <small>Шкала из пяти зон: красная, жёлтая, зелёная, жёлтая, красная. Любая ошибка снижает объём информации об улике.</small>
      </div>
    </div>`;
  if (n === 3) return `
    <div class="lq-s2">
      <div class="lq-tube"><i id="lqLiquid"></i></div>
      <div class="lq-side">
        <button class="btn primary" id="lqShake">Встряхнуть (нажимай часто)</button>
        <div class="lq-bar"><i id="lqProg"></i></div>
        <p class="lq-out" id="lqOut3">Нужна активная тряска 3–5 секунд.</p>
      </div>
    </div>`;
  return `
    <div class="lq-roles">
      <div><b>Верная роль</b><p>Показывается финальный, но ложный вывод: «Реакция подтверждает: на полу был пролит алкоголь». Он подкрепляет версию о случайном самоубийстве.</p></div>
      <div><b>Неверные роли</b><p>Улика помечается как «осмотрено». Подсказка: «Возможно, эту улику стоит показать эксперту-биохимику».</p></div>
    </div>`;
}

function initWalkthrough(root) {
  const panel = root.querySelector("#lqPanel");
  if (!panel) return;
  let timer = null;

  const zones = [ // доля высоты шкалы снизу вверх
    [0.2, "Образца слишком мало, попробуйте ещё раз."],
    [0.4, "Пробы недостаточно. Попробуйте ещё раз."],
    [0.6, "Образец собран идеально и переливается в пробирку."],
    [0.8, "Вы почти пролили пробу мимо пробирки. Попробуйте ещё раз."],
    [1.01, "Вы неаккуратно обошлись с уликой и пролили всё на пол!!! Объём информации снижается сильнее всего."]
  ];

  function show(n) {
    clearInterval(timer);
    panel.innerHTML = lqStepHtml(n);
    root.querySelectorAll("[data-lq]").forEach((b) => b.classList.toggle("on", +b.dataset.lq === n));

    if (n === 2) {
      const marker = panel.querySelector("#lqMarker"), scale = panel.querySelector(".lq-scale"), out = panel.querySelector("#lqOut");
      panel.querySelector("#lqPress").addEventListener("click", () => {
        const s = scale.getBoundingClientRect(), m = marker.getBoundingClientRect();
        const frac = Math.min(1, Math.max(0, (s.bottom - (m.top + m.height / 2)) / s.height));
        const [, text] = zones.find(([limit]) => frac < limit);
        const perfect = frac >= 0.4 && frac < 0.6;
        out.textContent = text;
        marker.style.animationPlayState = "paused";
        if (!perfect) setTimeout(() => { marker.style.animationPlayState = "running"; }, 1100);
      });
    }
    if (n === 3) {
      const liquid = panel.querySelector("#lqLiquid"), prog = panel.querySelector("#lqProg"), out = panel.querySelector("#lqOut3");
      let p = 0, touched = false, done = false;
      const paint = () => {
        prog.style.width = p * 100 + "%";
        liquid.style.background = `rgba(150,60,40,${(p * 0.9).toFixed(2)})`; // жидкость мутнеет и краснеет
      };
      panel.querySelector("#lqShake").addEventListener("click", () => {
        if (done) return;
        touched = true;
        p = Math.min(1, p + 0.12);
        paint();
        if (p >= 1) { done = true; out.textContent = "Реакция подтверждает: на полу был пролит алкоголь!!!"; }
      });
      timer = setInterval(() => { // без частых нажатий прогресс падает
        if (done || !touched) return;
        p = Math.max(0, p - 0.03);
        paint();
        if (p < 0.15) out.textContent = "Встряхивайте энергичнее!";
      }, 150);
    }
  }

  root.querySelector(".lq-tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-lq]");
    if (b) show(+b.dataset.lq);
  });
  root.addEventListener("close", () => clearInterval(timer), { once: true });
  show(1);
}


// ---------- Сюжет: коротко о мире, ход истории и три территории ----------
const storyHtml = (st) => `
  <div class="case story">
    <h4>Сюжет</h4>
    <p class="case-lead">${st.lead}</p>
    <ol class="story-steps">${st.steps.map((x) => `<li><b>${x.t}</b><span>${x.d}</span></li>`).join("")}</ol>
    <h4 class="sub">Три территории</h4>
    <div class="places">${st.places.map((x) => `
      <article class="docitem"><span class="kind">${x.who}</span><h5>${x.name}</h5><p>${x.d}</p><small>Награда: ${x.reward}</small></article>`).join("")}
    </div>
  </div>`;

// ---------- Механики и системы: параметры, реестр механик, пример ----------
const mechanicsHtml = (m) => `
  <div class="case mech">
    <h4>Механики и системы</h4>
    <p class="case-lead">${m.lead}</p>
    <div class="mech-params">${m.params.map((x) => `<div><small>${x.k}</small><b>${x.v}</b></div>`).join("")}</div>
    <div class="mech-groups">${m.groups.map((g) => `
      <article class="docitem"><span class="kind">${g.title}</span><ul>${g.items.map((i) => `<li>${i}</li>`).join("")}</ul></article>`).join("")}
    </div>
    <div class="mech-sys"><small>Связанные системы</small>${tagsHtml(m.systems)}</div>
    ${m.example ? `<div class="callout"><b>${m.example.title}</b>${m.example.text}</div>` : ""}
  </div>`;

// ---------- Схемы игры: вкладки, у каждой схема, вопрос, на который она отвечает, и короткое пояснение ----------
const schemesHtml = (p) => `
  <div class="case sch">
    <h4>Схемы игры <small>${p.schemes.length} схем · нажми на схему, чтобы увеличить</small></h4>
    <div class="sch-tabs">${p.schemes.map((x, i) => `<button data-sch="${i}">${i + 1} · ${x.short}</button>`).join("")}</div>
    <div class="sch-panel" id="schPanel"></div>
  </div>`;

function schemePanelHtml(p, i) {
  const x = p.schemes[i];
  const last = i === p.schemes.length - 1;
  return `
    <div class="sch-body${x.w === "narrow" ? " side" : ""}">
      <figure class="sch-fig" data-lbs="${p.slug}" data-i="${i}">
        <img src="${x.src}" alt="${x.title}" loading="lazy"><span class="sch-zoom">Увеличить</span>
      </figure>
      <div class="sch-text">
        <span class="sch-q">Отвечает на вопрос</span>
        <h5>${x.q}</h5>
        <p><b>${x.title}.</b> ${x.text}</p>
        <div class="sch-nav">
          ${i > 0 ? `<button class="btn" data-sch="${i - 1}">← Назад</button>` : ""}
          ${!last ? `<button class="btn" data-sch="${i + 1}">Дальше: ${p.schemes[i + 1].short} →</button>` : ""}
        </div>
      </div>
    </div>`;
}

function initSchemes(root, p) {
  const panel = root.querySelector("#schPanel");
  if (!panel) return;
  const show = (i) => {
    panel.innerHTML = schemePanelHtml(p, i);
    root.querySelectorAll(".sch-tabs [data-sch]").forEach((b) => b.classList.toggle("on", +b.dataset.sch === i));
  };
  root.querySelector(".sch").addEventListener("click", (e) => {
    const b = e.target.closest("[data-sch]");
    if (!b) return;
    show(+b.dataset.sch);
    if (b.closest(".sch-nav")) root.querySelector(".sch").scrollIntoView({ block: "start", behavior: "smooth" });
  });
  show(0);
}

// Все дополнительные блоки проекта в нужном порядке
function caseBlocks(p) {
  return [
    p.assignment ? assignmentHtml(p.assignment) : "",
    p.story ? storyHtml(p.story) : "",
    p.mechanics ? mechanicsHtml(p.mechanics) : "",
    p.schemes ? schemesHtml(p) : "",
    p.walkthrough ? walkthroughHtml() : "",
    p.docs ? docsHtml(p.docs) : "",
    p.question ? questionHtml(p.question) : "",
    p.why ? whyHtml(p.why) : "",
    p.mine ? mineHtml("Что сделала лично я", p.mine) : "",
    p.codeParts ? mineHtml("Что я сделала на C#", p.codeParts) : ""
  ].join("");
}
