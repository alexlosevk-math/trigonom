/* Блок 1. Синус, косинус, тангенс острого угла прямоугольного треугольника (повторение 8 класса). */
(function () {
  "use strict";
  var h = UI.h, DEG = Math.PI / 180;

  /* --- интерактив: размер меняется, отношения — нет --- */
  function ratioLab() {
    var ang = 37, size = 5;
    var pic = h("div", { class: "figbox figbox--lab" }), read = h("div", { class: "readout" });
    function draw() {
      var a = ang * DEG, AC = size * Math.cos(a), BC = size * Math.sin(a);
      pic.innerHTML = Geo.figure({
        w: 420, h: 260, pad: 34,
        pts: { A: [0, 0], C: [AC, 0], B: [AC, BC], Z: [8, 0], Y: [0, 5.2] }, hide: ["Z", "Y"],
        poly: ["ACB"], right: ["ACB"], arcs: [["CAB", { label: ang + "°", color: "#7a55f0", fill: true }]],
        sides: [["AB", UI.fmt(size, 1)], ["AC", UI.fmt(AC, 1), { color: "#0a8bd0" }], ["BC", UI.fmt(BC, 1), { color: "#e23468" }]],
        lab: { A: [-1, 0.4], C: [1, 0.5], B: [1, -0.4] }
      });
      read.innerHTML =
        '<div>sin A = <span class="hl-p">BC</span> / AB<b>' + UI.fmt(Math.sin(a), 3) + "</b></div>" +
        '<div>cos A = <span class="hl-c">AC</span> / AB<b>' + UI.fmt(Math.cos(a), 3) + "</b></div>" +
        '<div>tg A = <span class="hl-p">BC</span> / <span class="hl-c">AC</span><b>' + UI.fmt(Math.tan(a), 3) + "</b></div>";
    }
    var s1 = UI.slider("∠A", 5, 85, 1, ang, function (v) { ang = v; draw(); }, { color: "purple" });
    var s2 = UI.slider("AB", 1, 8, 0.1, size, function (v) { size = v; draw(); });
    draw();
    return h("div", { class: "split" },
      h("div", { class: "sliders" }, s1, s2, read,
        UI.callout("fun", "<p>Двигай <b>AB</b>: треугольник растёт, а все три числа стоят на месте. Двигай <b>угол</b> — числа меняются. Значит, синус, косинус и тангенс зависят <b>только от угла</b>.</p>")),
      pic);
  }

  /* --- игра «Ткни в сторону» --- */
  var LETTERS = ["ABC", "MNK", "PQR", "DEF", "KLM", "XYZ", "STU"];
  function sideGame() {
    var need = 6, score = 0, round = null, el;
    var pic = h("div", { class: "figbox figbox--game" });
    var prompt = h("div", { class: "game__prompt" });
    var status = h("div", { class: "round-dots" });
    var fb = h("div", { class: "muted", style: "min-height:1.6em" });
    for (var i = 0; i < need; i++) status.appendChild(h("span"));

    function newRound() {
      var L = UI.pick(LETTERS).split(""), r = L[0], p = L[1], q = L[2]; // r — прямой угол
      var rot = Math.random() * 360, flip = Math.random() < 0.5 ? -1 : 1, ang = 25 + Math.random() * 40;
      var leg1 = 4, leg2 = 4 * Math.tan(ang * DEG);
      var raw = {}; raw[p] = [0, 0]; raw[r] = [leg1, 0]; raw[q] = [leg1, leg2 * flip];
      var c = Math.cos(rot * DEG), s = Math.sin(rot * DEG), pts = {};
      Object.keys(raw).forEach(function (k) { var v = raw[k]; pts[k] = [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; });
      var target = UI.pick([p, q]), other = target === p ? q : p;
      var kind = UI.pick(["opp", "adj", "hyp", "opp", "adj"]);
      var ans = kind === "hyp" ? p + q : kind === "opp" ? r + other : r + target;
      var text = kind === "hyp" ? "гипотенузу" : kind === "opp" ? "катет, <b>противолежащий</b> углу " + target : "катет, <b>прилежащий</b> к углу " + target;
      round = { pts: pts, ans: ans, r: r, target: target, kind: kind };
      pic.innerHTML = Geo.figure({
        w: 340, h: 260, pad: 36, pts: pts, poly: [p + r + q], right: [p + r + q],
        arcs: kind === "hyp" ? [] : [[other + target + r, { color: "#7a55f0", fill: true }]],
        extra: function (S) {
          return [p + r, r + q, q + p].map(function (sd) {
            var a = S[sd[0]], b = S[sd[1]];
            return '<line class="hit" data-s="' + sd + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>';
          }).join("");
        }
      });
      prompt.innerHTML = "Ткни в " + text;
    }
    function same(a, b) { return a === b || a === b.split("").reverse().join(""); }
    pic.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest(".hit");
      if (!t || !round || score >= need) return;
      var s = t.getAttribute("data-s");
      if (same(s, round.ans)) {
        status.children[score].className = "is-ok";
        score++;
        t.classList.add("is-ok");
        fb.innerHTML = '<span class="ok">Да, это ' + round.ans + ".</span>";
        if (score >= need) { prompt.innerHTML = "Готово! Стороны ты различаешь 👌"; el.complete(); return; }
        setTimeout(newRound, 550);
      } else {
        t.classList.add("is-bad");
        var why = round.kind === "hyp" ? "Гипотенуза лежит напротив прямого угла " + round.r + "." :
          round.kind === "opp" ? "Противолежащий катет не касается угла " + round.target + ": он «смотрит» на угол с другой стороны." :
          "Прилежащий катет выходит из вершины " + round.target + " и упирается в прямой угол.";
        fb.innerHTML = '<span class="bad">Нет, это ' + s + ".</span> " + why;
      }
    });
    newRound();
    el = UI.task({
      id: "right:game", kind: "action", badge: "Игра", level: 1, xp: 15,
      q: "<p>Треугольник каждый раз поворачивается и меняет буквы. Найди нужную сторону шесть раз подряд — и задача засчитана.</p>",
      extra: h("div", { class: "game" }, prompt, pic, h("div", { class: "game__bar" }, status, fb))
    });
    return el;
  }

  var T = { A: [0, 0], C: [4, 0], B: [4, 3] };

  App.register({
    id: "right", num: 1, color: "var(--yellow)", tasks: 9,
    title: "Острый угол прямоугольного треугольника", subtitle: "Синус, косинус, тангенс и котангенс: повторяем 8 класс",
    render: function (root) {
      var s0 = UI.section("Три стороны и острый угол");
      s0.appendChild(h("div", { class: "split split--even" },
        UI.theory(
          "<p>В прямоугольном треугольнике самая длинная сторона лежит напротив прямого угла. Это <b>гипотенуза</b>. Две другие стороны — <b>катеты</b>.</p>" +
          "<p>Если смотреть из острого угла A, катеты различаются:</p>" +
          "<ul><li><b class=\"hl-p\">противолежащий</b> катет лежит напротив угла A и его не касается;</li>" +
          "<li><b class=\"hl-c\">прилежащий</b> катет выходит из вершины A.</li></ul>" +
          "<p>Для угла B всё наоборот: противолежащим станет AC, прилежащим — BC.</p>"),
        h("div", { html: K.fig({ w: 480, h: 230, pts: T, poly: ["ACB"], right: ["ACB"], arcs: [["CAB", { label: "α", color: "#7a55f0", fill: true }]],
          sides: [["AB", "гипотенуза", { color: "#1d2033" }], ["AC", "прилежащий", { color: "#0a8bd0" }], ["BC", "противолежащий", { color: "#e23468" }]] }) })));
      root.appendChild(s0);

      var s1 = UI.section("Четыре отношения", "Каждое — дробь из двух сторон. Запомни, кто стоит в числителе.");
      s1.appendChild(K.cheat([
        ["sin A = BC / AB", "<b>Синус</b> — противолежащий катет делить на гипотенузу"],
        ["cos A = AC / AB", "<b>Косинус</b> — прилежащий катет делить на гипотенузу"],
        ["tg A = BC / AC", "<b>Тангенс</b> — противолежащий катет делить на прилежащий"],
        ["ctg A = AC / BC", "<b>Котангенс</b> — прилежащий делить на противолежащий. Это перевёрнутый тангенс"]
      ]));
      s1.appendChild(UI.callout("tip", "<p><b>Как не перепутать.</b> В синусе и косинусе внизу всегда гипотенуза, поэтому они <b>меньше 1</b>: катет короче гипотенузы. Тангенс и котангенс — отношение двух катетов, они бывают любыми положительными: и 0,2, и 5.</p>"));
      s1.appendChild(ratioLab());
      root.appendChild(s1);

      var s2 = UI.section("Как найти сторону", "Отношение превращается в формулу для стороны. Это главный приём задания 15 из ОГЭ.");
      s2.appendChild(K.cheat([
        ["BC = AB · sin A", "противолежащий катет = гипотенуза · синус"],
        ["AC = AB · cos A", "прилежащий катет = гипотенуза · косинус"],
        ["BC = AC · tg A", "противолежащий катет = прилежащий · тангенс"],
        ["AB = BC / sin A", "гипотенуза = катет, делённый на синус противолежащего угла"]
      ]));
      s2.appendChild(UI.callout("fun", "<p><b>Пример.</b> Угол C = 90°, AB = 20, sin A = 0,3. Тогда BC = AB · sin A = 20 · 0,3 = 6. Если в задаче дан косинус, а найти просят противолежащий катет — сначала найди второй катет через косинус, потом третий по теореме Пифагора.</p>"));
      s2.appendChild(UI.callout("warn", "<p><b>Связь двух острых углов.</b> A + B = 90°, и противолежащий катет для A — прилежащий для B. Поэтому <span class=\"m\">sin A = cos B</span>, <span class=\"m\">cos A = sin B</span>, <span class=\"m\">tg A = ctg B</span>.</p>"));
      root.appendChild(s2);

      var s3 = UI.section("Игра: ткни в сторону");
      s3.appendChild(sideGame());
      root.appendChild(s3);

      var s4 = UI.section("Задачи по теме", "Если ответ — дробь, пиши её как 3/5 или 0,6. Корень — как √3 или sqrt3.");
      var pic = K.fig({ w: 300, h: 200, pts: T, poly: ["ACB"], right: ["ACB"], sides: [["AC", "4"], ["BC", "3"], ["AB", "5"]] });
      s4.appendChild(K.tasks([
        UI.task({ id: "right:t1", level: 1, xp: 10, kind: "number", q: "<p>Найди sin A.</p>" + pic, answer: 0.6,
          hints: ["Синус — противолежащий катет делить на гипотенузу. Какой катет не касается угла A?"],
          solution: "Противолежащий катет — BC = 3, гипотенуза AB = 5. sin A = 3/5 = 0,6." }),
        UI.task({ id: "right:t2", level: 1, xp: 10, kind: "number", q: "<p>В том же треугольнике найди tg A и cos B. В ответ запиши их сумму.</p>" + pic, answer: 0.75 + 0.6,
          hints: ["tg A = противолежащий / прилежащий = BC / AC.", "Для угла B прилежащий катет — BC."],
          solution: "tg A = 3/4 = 0,75. cos B = BC/AB = 3/5 = 0,6. Сумма 1,35." }),
        UI.task({ id: "right:t3", level: 1, xp: 10, kind: "choice", q: "<p>В треугольнике ABC угол C прямой. Чему равен <span class=\"m\">cos B</span>?</p>",
          options: ["BC / AB", "AC / AB", "AC / BC", "BC / AC"], answer: 0,
          hints: ["Косинус — прилежащий катет делить на гипотенузу. Какой катет выходит из вершины B?"],
          solution: "Из вершины B выходит катет BC — он прилежащий. Гипотенуза AB. cos B = BC/AB." }),
        UI.task({ id: "right:t4", level: 1, xp: 10, kind: "number", badge: "Как в ОГЭ", q: "<p>В треугольнике ABC угол C равен 90°, AB = 15, <span class=\"m\">sin A = 0,4</span>. Найди BC.</p>", answer: 6,
          hints: ["BC — противолежащий катет для угла A. Противолежащий = гипотенуза · синус."],
          solution: "BC = AB · sin A = 15 · 0,4 = 6." }),
        UI.task({ id: "right:t5", level: 2, xp: 15, kind: "number", badge: "Как в ОГЭ", q: "<p>В треугольнике ABC угол C равен 90°, AC = 8, <span class=\"m\">cos A = 0,8</span>. Найди AB.</p>", answer: 10,
          hints: ["cos A = AC / AB. Подставь, что знаешь: 0,8 = 8 / AB."],
          solution: "cos A = AC/AB, значит AB = AC / cos A = 8 / 0,8 = 10." }),
        UI.task({ id: "right:t6", level: 2, xp: 15, kind: "number", badge: "Как в ОГЭ", q: "<p>В треугольнике ABC угол C равен 90°, BC = 12, <span class=\"m\">tg A = 1,5</span>. Найди AC.</p>", answer: 8,
          hints: ["tg A = BC / AC (противолежащий на прилежащий)."],
          solution: "tg A = BC/AC, значит AC = BC / tg A = 12 / 1,5 = 8." }),
        UI.task({ id: "right:t7", level: 2, xp: 15, kind: "number", q: "<p>Здесь прямой угол — при вершине B. Найди cos A.</p>" +
            K.fig({ w: 300, h: 210, pts: { A: [0, 0], B: [5, 0], C: [5, 12] }, poly: ["ABC"], right: ["ABC"], sides: [["AB", "5"], ["BC", "12"], ["AC", "13"]] }),
          answer: 5 / 13, placeholder: "дробью, например 2/7",
          hints: ["Гипотенуза — напротив прямого угла B. Это AC.", "Прилежащий к A катет — AB."],
          solution: "Гипотенуза AC = 13, прилежащий к A катет AB = 5. cos A = 5/13." }),
        UI.task({ id: "right:t8", level: 2, xp: 15, kind: "multi", q: "<p>Угол C прямой. Какие утверждения верны? Отметь все.</p>",
          options: ["sin A = cos B", "tg A · tg B = 1", "sin A может быть больше 1", "tg A может быть больше 1", "cos A = AB / AC"], answer: [0, 1, 3],
          hints: ["Противолежащий катет для A — прилежащий для B.", "В синусе внизу гипотенуза, а она длиннее катета."],
          solution: "sin A = BC/AB = cos B — верно. tg A · tg B = (BC/AC)·(AC/BC) = 1 — верно. sin A < 1, потому что катет короче гипотенузы. tg A > 1, когда BC > AC, то есть когда угол A больше 45°. cos A = AC/AB, а не AB/AC." })
      ]));
      root.appendChild(s4);
    }
  });
})();
