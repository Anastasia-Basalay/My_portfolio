// КУРСОВАЯ: сначала короткий экран (что за работа, что требовалось, какая игра, что сделано),
// потом кнопка «Ознакомиться подробнее» открывает полный разбор: сюжет, механики, схемы.

function courseSummaryHtml(p) {
  const c = p.course;
  const loop = p.schemes?.[0];
  return `
    <div class="m-body course">
      <span class="badge-main">Курсовая работа</span>
      <h3>${p.title}</h3>
      <p class="m-sum">${c.intro}</p>

      <section class="cs">
        <h4>Что от меня требовалось <small>${c.tasks.length} задач, все выполнены</small></h4>
        <ol class="tasks6">${c.tasks.map((t, i) => `
          <li><span class="n">${i + 1}</span><div><b>${t.t}</b><span>${t.d}</span></div><i class="ok" title="Выполнено" aria-label="Выполнено">✓</i></li>`).join("")}
        </ol>
      </section>

      <section class="cs">
        <h4>Какую игру я придумала</h4>
        <div class="cg">
          ${loop ? `<figure class="sch-fig" data-lbs="${p.slug}" data-i="0"><img src="${loop.src}" alt="${loop.title}"><span class="sch-zoom">Увеличить</span><figcaption>Схема: ${loop.title.toLowerCase()}</figcaption></figure>` : ""}
          <div class="cg-text">
            <span class="sch-q">${c.game.genre}</span>
            <h5>«${p.title}»</h5>
            <p>${c.game.pitch}</p>
            <div class="tools-row">${c.game.chips.map((x) => `<i>${x}</i>`).join("")}</div>
          </div>
        </div>
      </section>

      <section class="cs">
        <h4>Что я для неё сделала</h4>
        <ul class="points">${c.made.map((x) => `<li>${x}</li>`).join("")}</ul>
        ${p.facts?.length ? `<div class="facts-row">${p.facts.map((f) => `<div class="fk"><b>${f.v}</b>${f.l}</div>`).join("")}</div>` : ""}
      </section>

      <div class="btns m-actions">
        <button class="btn primary" data-course-more="${p.slug}">Ознакомиться подробнее →</button>
        <button class="btn" data-close>Закрыть</button>
      </div>
    </div>`;
}

// view: "summary" (коротко) или "full" (подробно)
function showCourse(p, view) {
  if (view === "full") {
    paintModal(`<div class="course-bar"><button class="btn" data-course-back="${p.slug}">← Кратко о курсовой</button><span>Подробный разбор игры</span></div>${projectBodyHtml(p)}`, p);
  } else {
    paintModal(courseSummaryHtml(p), p);
  }
}
