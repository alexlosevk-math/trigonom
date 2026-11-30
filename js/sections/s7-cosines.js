/* Блок 7. Теорема косинусов: третья сторона, угол по трём сторонам, вид треугольника. */
(function () {
  "use strict";
  var h = UI.h, DEG = Math.PI / 180;

  function cosLab() {
    var a = 5, b = 4, ang = 60;
    var pic = h("div", { class: "figbox figbox--lab" }), calc = h("div", { class: "calc" });
    function draw() {
      var cs = K.cos(ang), c2 = a * a + b * b - 2 * a * b * cs, c = Math.sqrt(c2);
      var A = [b * Math.cos(ang * DEG), b * Math.sin(ang * DEG)];
      pic.innerHTML = Geo.figure({
        w: 440, h: 240, pad: 26, pts: { C: [0, 0], B: [a, 0], A: A, Z: [-4, 0], Y: [6, 4] }, hide: ["Z", "Y"],
        poly: ["CBA"], arcs: [["BCA", { label: ang + "°", color: "#7a55f0", fill: true }]],
        sides: [["CB", "a = " + UI.fmt(a, 1)], ["CA", "b = " + UI.fmt(b, 1)], ["AB", "c = " + UI.fmt(c, 2), { color: "#e23468" }]],
        lab: { C: [-1, 0.4], B: [1, 0.4] }
      });
      var kind = Math.abs(ang - 90) < 0.5 ? "<b>прямой</b>: cos 90° = 0, и это теорема Пифагора" :
        ang > 90 ? "<b>тупой</b>: cos C < 0, вычитаем отрицательное — c² больше, чем a² + b²" : "<b>острый</b>: cos C > 0, c² меньше, чем a² + b²";
      calc.innerHTML = '<div class="calc__row"><span class="m">c² = a² + b² − 2ab · cos C</span></div>' +
        '<div class="calc__row">c² = ' + UI.fmt(a * a, 2) + " + " + UI.fmt(b * b, 2) + " − 2 · " + UI.fmt(a, 1) + " · " + UI.fmt(b, 1) + " · (" + Geo.nice(cs) + ")</div>" +
        '<div class="calc__row">c² = <b>' + UI.fmt(c2, 2) + "</b>, c ≈ <b>" + UI.fmt(c, 2) + "</b></div>" +
        '<div class="calc__row muted">Угол C ' + kind + ".</div>";
    }
    var sa = UI.slider("a", 2, 8, 0.5, a, function (v) { a = v; draw(); });
    var sb = UI.slider("b", 2, 6, 0.5, b, function (v) { b = v; draw(); }, { color: "cyan" });
    var sc = UI.slider("∠C", 5, 175, 1, ang, function (v) { ang = v; draw(); }, { color: "purple" });
    draw();
    return h("div", { class: "split" }, h("div", { class: "sliders" }, sa, sb, sc, calc), pic);
  }

  /* «Какой треугольник?» — бесконечная мини-игра: три стороны → острый, прямой, тупой */
  function kindGame() {
    var el, need = 5, score = 0, cur;
    var card = h("div", { class: "game__prompt" }), dots = h("div", { class: "round-dots" }), fb = h("div", { class: "muted", style: "min-height:1.6em" });
    for (var i = 0; i < need; i++) dots.appendChild(h("span"));
    var TRI = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25]];
    function gen() {
      var t, k;
      do {
        if (Math.random() < 0.3) { t = UI.pick(TRI).slice(); }
        else { t = [2 + Math.floor(Math.random() * 9), 2 + Math.floor(Math.random() * 9), 2 + Math.floor(Math.random() * 12)]; }
        t.sort(function (x, y) { return x - y; });
      } while (t[0] + t[1] <= t[2]);
      var d = t[0] * t[0] + t[1] * t[1] - t[2] * t[2];
      k = d > 0 ? 0 : d === 0 ? 1 : 2;
      cur = { t: UI.shuffle(t), k: k, why: t[2] + "² = " + t[2] * t[2] + ", а " + t[0] + "² + " + t[1] + "² = " + (t[0] * t[0] + t[1] * t[1]) + "." };
      card.innerHTML = "Стороны треугольника: <b>" + cur.t.join(", ") + "</b>. Какой он?";
    }
    var btns = h("div", { class: "btns" }, ["остроугольный", "прямоугольный", "тупоугольный"].map(function (txt, i) {
      return h("button", { class: "btn btn--ghost", text: txt, onclick: function () {
        if (score >= need) return;
        if (i === cur.k) {
          dots.children[score].className = "is-ok"; score++;
          fb.innerHTML = '<span class="ok">Да!</span> ' + cur.why;
          if (score >= need) { card.innerHTML = "Пять из пяти!"; el.complete(); return; }
          gen();
        } else {
          fb.innerHTML = '<span class="bad">Нет.</span> ' + cur.why + " Сравни квадрат большей стороны с суммой квадратов двух других.";
        }
      } });
    }));
    gen();
    el = UI.task({ id: "cosines:game", kind: "action", badge: "Игра", level: 1, xp: 15,
      q: "<p>Определи вид треугольника по трём сторонам. Пять верных ответов — и задача засчитана.</p>",
      extra: h("div", { class: "game" }, card, btns, h("div", { class: "game__bar" }, dots, fb)) });
    return el;
  }

  App.register({
    id: "cosines", num: 7, color: "var(--pink)", tasks: 9,
    title: "Теорема косинусов", subtitle: "Теорема Пифагора для любого треугольника",
    render: function (root) {
      var s0 = UI.section("Формулировка");
      s0.appendChild(h("div", { class: "formula-bar", html: '<span class="m">c² = a² + b² − 2ab · cos C</span>' }));
      s0.appendChild(UI.theory("<p><b>Квадрат стороны треугольника равен сумме квадратов двух других сторон минус удвоенное произведение этих сторон на косинус угла между ними.</b></p>" +
        "<p>Если угол C прямой, <span class=\"m\">cos 90° = 0</span> и остаётся <span class=\"m\">c² = a² + b²</span> — теорема Пифагора. Теорема косинусов — её обобщение.</p>"));
      s0.appendChild(cosLab());
      root.appendChild(s0);

      var s1 = UI.section("Две главные задачи");
      s1.appendChild(K.cheat([
        ["c² = a² + b² − 2ab cos C", "<b>Даны две стороны и угол между ними</b> — найди третью сторону"],
        ["cos C = (a² + b² − c²) / 2ab", "<b>Даны три стороны</b> — найди угол. Знак косинуса сразу говорит, острый угол или тупой"]
      ]));
      s1.appendChild(UI.callout("tip", "<p><b>Вид треугольника без вычисления угла.</b> Возьми самую большую сторону c и сравни c² с a² + b²: меньше — остроугольный, равно — прямоугольный, больше — тупоугольный.</p>"));
      s1.appendChild(UI.callout("warn", "<p><b>Ловушка со знаком.</b> Если угол тупой, cos C отрицательный, и «минус на минус» даёт плюс: при C = 120° получается <span class=\"m\">c² = a² + b² + ab</span>.</p>"));
      s1.appendChild(kindGame());
      root.appendChild(s1);

      var s2 = UI.section("Задачи по теме");
      s2.appendChild(K.tasks([
        UI.task({ id: "cosines:t1", level: 1, xp: 10, kind: "number", q: "<p>Две стороны треугольника 3 и 8, угол между ними 60°. Найди третью сторону.</p>", answer: 7,
          hints: ["c² = 9 + 64 − 2 · 3 · 8 · ½."], solution: "c² = 9 + 64 − 24 = 49, c = 7." }),
        UI.task({ id: "cosines:t2", level: 2, xp: 15, kind: "number", q: "<p>Найди BC.</p>" +
            K.fig({ w: 320, h: 170, pts: { A: [0, 0], C: [5, 0], B: [-1.5, 1.5 * Math.sqrt(3)] }, poly: ["ABC"],
              arcs: [["CAB", { label: "120°", color: "#7a55f0" }]], sides: [["AC", "5"], ["AB", "3"]] }), answer: 7,
          hints: ["cos 120° = −1/2. Минус на минус — плюс."], solution: "BC² = 25 + 9 − 2 · 5 · 3 · (−½) = 34 + 15 = 49, BC = 7." }),
        UI.task({ id: "cosines:t3", level: 2, xp: 15, kind: "number", q: "<p>Стороны треугольника 5, 7 и 8. Найди угол, лежащий напротив стороны 7 (в градусах).</p>", answer: 60,
          hints: ["cos α = (5² + 8² − 7²) / (2 · 5 · 8)."], solution: "cos α = (25 + 64 − 49) / 80 = 40/80 = ½, α = 60°." }),
        UI.task({ id: "cosines:t4", level: 2, xp: 15, kind: "number", q: "<p>Стороны треугольника 3, 5 и 7. Найди его наибольший угол (в градусах).</p>", answer: 120,
          hints: ["Наибольший угол лежит напротив стороны 7."], solution: "cos α = (9 + 25 − 49) / 30 = −15/30 = −½, α = 120°." }),
        UI.task({ id: "cosines:t5", level: 1, xp: 10, kind: "choice", q: "<p>Стороны треугольника 5, 6 и 8. Какой это треугольник?</p>", options: ["остроугольный", "прямоугольный", "тупоугольный"], answer: 2,
          hints: ["Сравни 8² и 5² + 6²."], solution: "64 > 25 + 36 = 61, значит угол напротив стороны 8 тупой." }),
        UI.task({ id: "cosines:t6", level: 2, xp: 15, kind: "number", q: "<p>Стороны параллелограмма 3 и 5, острый угол 60°. Найди меньшую диагональ.</p>",
          check: K.exact(Math.sqrt(19), { example: "√19" }), placeholder: "например, √19",
          hints: ["Меньшая диагональ лежит напротив острого угла."], solution: "d² = 9 + 25 − 2 · 3 · 5 · ½ = 19, d = √19." }),
        UI.task({ id: "cosines:t7", level: 2, xp: 15, kind: "number", q: "<p>Стороны треугольника 4, 5 и 6. Найди косинус угла, лежащего напротив стороны 6.</p>", answer: 0.125,
          hints: ["cos α = (16 + 25 − 36) / 40."], solution: "cos α = 5/40 = 0,125. Косинус положительный — угол острый." }),
        UI.task({ id: "cosines:t8", level: 3, xp: 20, kind: "number", q: "<p>В треугольнике ABC: AB = 6, BC = 10, угол B равен 120°. Найди медиану BM, проведённую к стороне AC. Подсказка: сначала найди AC и cos A.</p>", answer: Math.sqrt(19),
          check: K.exact(Math.sqrt(19), { example: "√19" }), placeholder: "например, √19",
          hints: ["AC² = 36 + 100 + 60 = 196, AC = 14.", "cos A = (36 + 196 − 100) / (2 · 6 · 14).", "BM² = AB² + AM² − 2 · AB · AM · cos A, AM = 7."],
          solution: "AC = 14. cos A = 132/168 = 11/14. BM² = 36 + 49 − 2 · 6 · 7 · 11/14 = 85 − 66 = 19, BM = √19." })
      ]));
      root.appendChild(s2);
    }
  });
})();
