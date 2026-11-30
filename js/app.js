/* App — роутер, прогресс (localStorage), опыт, звания, отчёт для учителя. */
(function () {
  "use strict";
  var KEY = "trig9-progress";
  var state = load();

  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.done) return s; } catch (e) { /* приватный режим */ }
    return { xp: 0, done: {}, flags: {} };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ничего */ } }

  var RANKS = [
    [0, "Новичок с транспортиром"], [60, "Знаток катетов"], [150, "Хозяин гипотенузы"],
    [280, "Повелитель синусов"], [450, "Укротитель косинусов"], [650, "Мастер полуокружности"],
    [900, "Гроссмейстер треугольников"], [1250, "Легенда тригонометрии"]
  ];
  function rank(xp) {
    var r = RANKS[0], next = null;
    for (var i = 0; i < RANKS.length; i++) { if (xp >= RANKS[i][0]) r = RANKS[i]; else { next = RANKS[i]; break; } }
    return { name: r[1], from: r[0], next: next ? next[0] : null, nextName: next ? next[1] : null, level: RANKS.indexOf(r) + 1 };
  }

  var sections = [], tools = [];
  var App = {
    sections: sections, tools: tools,
    register: function (s) { sections.push(s); sections.sort(function (a, b) { return a.num - b.num; }); },
    tool: function (t) { tools.push(t); tools.sort(function (a, b) { return (a.order || 9) - (b.order || 9); }); },
    isDone: function (id) { return !!state.done[id]; },
    flag: function (k, v) { if (v === undefined) return state.flags[k]; state.flags[k] = v; save(); },
    count: function (k, d) { state.flags[k] = (state.flags[k] || 0) + (d === undefined ? 1 : d); save(); return state.flags[k]; },
    xp: function () { return state.xp; },
    addXp: function (n, why) {
      var before = rank(state.xp);
      state.xp += n; save(); renderHud();
      var after = rank(state.xp);
      if (after.level > before.level) UI.toast("🏆 Новое звание: <b>" + after.name + "</b>", "rank");
      else if (why) UI.toast("+" + n + " XP · " + why);
    },
    peek: function (id) { if (!state.done[id]) { state.flags["peek:" + id] = 1; save(); } },
    solve: function (id, xp) {
      if (state.done[id]) return;
      state.done[id] = state.flags["peek:" + id] ? 2 : 1;
      this.addXp(xp);
      var sec = sections.filter(function (s) { return id.indexOf(s.id + ":") === 0; })[0];
      if (sec) {
        var st = this.stats(sec);
        if (st.done === st.total) UI.toast("⭐ Блок «" + sec.title + "» пройден целиком!", "rank");
      }
    },
    stats: function (sec) {
      var ids = Object.keys(state.done).filter(function (k) { return k.indexOf(sec.id + ":") === 0; });
      return { done: Math.min(ids.length, sec.tasks), total: sec.tasks, peek: ids.filter(function (k) { return state.done[k] === 2; }).length };
    },
    reset: function () { state = { xp: 0, done: {}, flags: {} }; save(); renderHud(); route(); }
  };
  window.App = App;

  /* Кнопка «Решение» в UI.task: запоминаем, что ученик подсмотрел */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".task__tools .btn");
    if (!b || !/Решение/.test(b.textContent)) return;
    var t = b.closest(".task");
    if (t && t.dataset.id) App.peek(t.dataset.id);
  }, true);

  /* ---------- шапка ---------- */
  function renderHud() {
    var hud = document.getElementById("hud");
    if (!hud) return;
    var r = rank(state.xp);
    var pct = r.next ? Math.round((state.xp - r.from) / (r.next - r.from) * 100) : 100;
    hud.innerHTML = "";
    hud.appendChild(UI.h("div", { class: "hud__rank", title: r.next ? "До звания «" + r.nextName + "» — " + (r.next - state.xp) + " XP" : "Максимальное звание" },
      UI.h("span", { class: "hud__lvl", text: r.level }),
      UI.h("span", { class: "hud__name", text: r.name }),
      UI.h("span", { class: "hud__bar" }, UI.h("span", { style: "width:" + pct + "%" }))));
    hud.appendChild(UI.h("div", { class: "hud__xp", html: "<b>" + state.xp + "</b> XP" }));
  }

  /* ---------- отчёт для учителя ---------- */
  function report() {
    var lines = ["Тренажёр «Тригонометрия, 9 класс» — " + new Date().toLocaleDateString("ru-RU"), ""];
    sections.forEach(function (s) {
      var st = App.stats(s);
      lines.push(s.num + ". " + s.title + ": " + st.done + " из " + st.total + (st.peek ? " (в " + st.peek + " подсмотрено решение)" : ""));
    });
    lines.push("");
    tools.forEach(function (t) { if (t.report) { var r = t.report(); if (r) lines.push(t.title + ": " + r); } });
    lines.push("Всего опыта: " + state.xp + " XP, звание «" + rank(state.xp).name + "»");
    return lines.join("\n");
  }

  /* ---------- маршруты ---------- */
  function route() {
    var hash = location.hash.replace(/^#\/?/, "");
    var root = document.getElementById("app");
    root.innerHTML = "";
    window.scrollTo(0, 0);
    if (App._cleanup) { App._cleanup(); App._cleanup = null; }
    var parts = hash.split("/");
    if (parts[0] === "s") {
      var sec = sections.filter(function (s) { return s.id === parts[1]; })[0];
      if (sec) return renderSection(root, sec);
    }
    if (parts[0] === "t") {
      var t = tools.filter(function (s) { return s.id === parts[1]; })[0];
      if (t) return renderTool(root, t);
    }
    renderHome(root);
  }

  function renderHome(root) {
    var h = UI.h;
    document.title = "Тригонометрия · 9 класс";
    root.appendChild(h("div", { class: "hero" },
      h("div", { class: "hero__text" },
        h("h1", { html: "Синус, косинус<br>и все-все-все" }),
        h("p", { html: "Тригонометрия 9 класса от прямоугольного треугольника до теорем синусов и косинусов. Треугольники, которые тянутся мышкой, точка, которая бегает по полуокружности, и задачи в формате ОГЭ. Иди по блокам сверху вниз — или сразу <a href=\"#/s/oge\">к ОГЭ</a>." })),
      h("div", { class: "hero__art", html: heroSvg() })));

    root.appendChild(h("h2", { class: "home__h", text: "Маршрут" }));
    var grid = h("div", { class: "map" });
    sections.forEach(function (s) {
      var st = App.stats(s), pct = st.total ? st.done / st.total : 0;
      grid.appendChild(h("a", { class: "map__card", href: "#/s/" + s.id, style: "--c:" + s.color },
        h("div", { class: "map__num", text: s.num }),
        h("div", { class: "map__body" },
          h("div", { class: "map__title", text: s.title }),
          h("div", { class: "map__sub", text: s.subtitle })),
        h("div", { class: "map__ring", style: "--p:" + pct, title: st.done + " из " + st.total + " заданий" },
          h("span", { text: pct === 1 ? "★" : st.done + "/" + st.total }))));
    });
    root.appendChild(grid);

    root.appendChild(h("h2", { class: "home__h", text: "Тренажёры и игры" }));
    var tg = h("div", { class: "tools" });
    tools.forEach(function (t) {
      tg.appendChild(h("a", { class: "tool", href: "#/t/" + t.id, style: "--c:" + t.color },
        h("div", { class: "tool__icon", text: t.icon }),
        h("div", { class: "tool__title", text: t.title }),
        h("div", { class: "tool__sub", text: t.subtitle })));
    });
    root.appendChild(tg);

    var out = h("pre", { class: "report", style: "display:none" });
    root.appendChild(h("div", { class: "home__foot" },
      h("button", { class: "btn btn--ghost btn--sm", text: "📋 Отчёт для учителя", onclick: function () {
        var txt = report();
        out.textContent = txt; out.style.display = "";
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { UI.toast("Отчёт скопирован — отправь его учителю"); }, function () {});
      } }),
      " ",
      h("button", { class: "linkbtn", text: "Сбросить прогресс", onclick: function () {
        if (confirm("Точно стереть весь прогресс и XP?")) App.reset();
      } }),
      out));
    root.appendChild(h("p", { class: "home__foot", style: "margin-top:12px", text: "Прогресс хранится в этом браузере, на сервер ничего не уходит." }));
  }

  function pageHead(root, title, sub, color, num) {
    var h = UI.h;
    root.appendChild(h("div", { class: "page-head", style: "--c:" + color },
      h("a", { class: "back", href: "#/", text: "← Маршрут" }),
      h("div", { class: "page-head__row" },
        num ? h("div", { class: "page-head__num", text: num }) : null,
        h("div", null, h("h1", { text: title }), sub ? h("p", { text: sub }) : null))));
  }

  function renderSection(root, sec) {
    document.title = sec.title + " · Тригонометрия";
    pageHead(root, sec.title, sec.subtitle, sec.color, sec.num);
    var body = UI.h("div", { class: "page" });
    root.appendChild(body);
    sec.render(body);
    UI.mountAll(body);
    var n = body.querySelectorAll(".task[data-id]").length;
    if (n !== sec.tasks) console.warn("Блок «" + sec.id + "»: задач на странице " + n + ", а в tasks: " + sec.tasks);
    var i = sections.indexOf(sec), next = sections[i + 1], prev = sections[i - 1];
    root.appendChild(UI.h("nav", { class: "pager" },
      prev ? UI.h("a", { class: "btn btn--ghost", href: "#/s/" + prev.id, text: "← " + prev.title }) : UI.h("span"),
      next ? UI.h("a", { class: "btn btn--primary", href: "#/s/" + next.id, text: next.title + " →" })
           : UI.h("a", { class: "btn btn--primary", href: "#/t/blitz", text: "Проверь себя: Блиц →" })));
  }

  function renderTool(root, t) {
    document.title = t.title + " · Тригонометрия";
    pageHead(root, t.title, t.subtitle, t.color);
    var body = UI.h("div", { class: "page page--tool" });
    root.appendChild(body);
    var cleanup = t.render(body);
    UI.mountAll(body);
    if (typeof cleanup === "function") App._cleanup = cleanup;
  }

  /* Единичная полуокружность: радиус крутится, у точки 50° — проекции cos и sin */
  function heroSvg() {
    return '<svg viewBox="0 0 320 240" aria-hidden="true">' +
      '<defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(29, 32, 51, .07)"/></pattern></defs>' +
      '<rect width="320" height="240" rx="24" fill="url(#g)"/>' +
      '<path d="M10 170H310M160 20V225" stroke="rgba(29, 32, 51, .35)" stroke-width="1.5"/>' +
      '<path class="hero__curve" d="M290 170 A130 130 0 0 0 30 170" fill="none" stroke="#d18f00" stroke-width="5" stroke-linecap="round"/>' +
      '<line x1="160" y1="170" x2="243.6" y2="70.4" stroke="#1d2033" stroke-width="2.5"/>' +
      '<line x1="243.6" y1="70.4" x2="243.6" y2="170" stroke="#e23468" stroke-width="4" stroke-linecap="round"/>' +
      '<line x1="160" y1="170" x2="243.6" y2="170" stroke="#0a8bd0" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M182 170 A22 22 0 0 0 174.1 153.1" fill="none" stroke="#7a55f0" stroke-width="2.5"/>' +
      '<circle cx="243.6" cy="70.4" r="7" fill="#1d2033"/>' +
      '<g><line x1="160" y1="170" x2="290" y2="170" stroke="#d18f00" stroke-width="2" stroke-dasharray="5 5"/><circle cx="290" cy="170" r="8" fill="#d18f00"/>' +
      '<animateTransform attributeName="transform" type="rotate" values="0 160 170;-180 160 170;0 160 170" dur="10s" repeatCount="indefinite"/></g>' +
      '<text x="236" y="132" text-anchor="end" font-family="STIX Two Text, serif" font-style="italic" font-size="22" fill="#e23468">sin α</text>' +
      '<text x="176" y="196" font-family="STIX Two Text, serif" font-style="italic" font-size="22" fill="#0a8bd0">cos α</text>' +
      '<text x="188" y="150" font-family="STIX Two Text, serif" font-style="italic" font-size="18" fill="#7a55f0">α</text>' +
      '<text x="140" y="190" font-family="STIX Two Text, serif" font-style="italic" font-size="18" fill="#1d2033">O</text>' +
      '<text x="296" y="190" font-family="Manrope, sans-serif" font-size="14" fill="#5c6075">1</text>' +
      "</svg>";
  }

  window.addEventListener("hashchange", route);
  window.addEventListener("DOMContentLoaded", function () { renderHud(); route(); });
})();
