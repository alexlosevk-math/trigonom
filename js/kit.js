/* Kit — общие помощники учебных блоков: рисунки в задачах, проверка пар чисел, таблица значений. */
(function () {
  "use strict";
  var h = UI.h, DEG = Math.PI / 180;

  /* Рисунок в условии */
  function fig(spec, cls) { return '<div class="figbox' + (cls ? " " + cls : "") + '">' + Geo.figure(spec) + "</div>"; }

  /* Точное значение с корнем для показа: K.v("sqrt3/2") → <span class="m">√3/2</span> */
  function frac(num, den) { return '<span class="frac"><span>' + num + "</span><span>" + den + "</span></span>"; }

  /* Проверка «по порядку»: (−2; 2√3) */
  function pair(want, opts) {
    opts = opts || {};
    return function (v) {
      var s = String(v).replace(/[()\[\]{}]/g, " ");
      var arr = UI.parseNumbers(s);
      if (arr.length !== want.length || arr.some(isNaN)) return "Нужно " + want.length + " числа через точку с запятой, по порядку: " + (opts.example || "x; y");
      return arr.every(function (x, i) { return Math.abs(x - want[i]) < 1e-6; });
    };
  }

  /* Число, но принимаем и приближение с подсказкой: ученик ввёл 0,87 вместо √3/2 */
  function exact(want, opts) {
    opts = opts || {};
    return function (v) {
      var n = UI.parseNumber(v);
      if (isNaN(n)) return "Нужно число. Корень можно так: √3 или sqrt3, дробь — 1/2";
      if (Math.abs(n - want) < 1e-6) return true;
      if (Math.abs(n - want) < 0.02 && !/√|sqrt|корень/.test(String(v).toLowerCase())) return "Похоже на приближённое значение. Запиши точно, с корнем: например, " + (opts.example || "√3/2");
      return false;
    };
  }

  /* sin, cos, tg угла в градусах, «без хвостов» 1e-17 */
  function clean(v) { return Math.abs(v - Math.round(v)) < 1e-12 ? Math.round(v) : v; }
  function sin(a) { return clean(Math.sin(a * DEG)); }
  function cos(a) { return clean(Math.cos(a * DEG)); }
  function tg(a) { return Math.abs(cos(a)) < 1e-12 ? NaN : clean(Math.tan(a * DEG)); }

  /* Шпаргалка-карточки: [[заголовок-формула, текст], …] */
  function cheat(items) {
    return h("div", { class: "cheat" }, items.map(function (it) {
      return h("div", { class: "cheat__item", html: '<span class="m">' + it[0] + "</span>" + it[1] });
    }));
  }

  /* Обёртка списка задач */
  function tasks(list) { return h("div", { class: "tasks" }, list); }

  /* Тег темы у задачи в ДЗ */
  function badge(topic) { return topic; }

  window.K = { fig: fig, frac: frac, pair: pair, exact: exact, sin: sin, cos: cos, tg: tg, cheat: cheat, tasks: tasks, badge: badge, DEG: DEG };
})();
