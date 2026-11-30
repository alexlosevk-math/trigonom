/* Блок 4. Синус, косинус, тангенс угла от 0° до 180°: единичная полуокружность, формулы приведения. */
(function () {
  "use strict";
  var h = UI.h, DEG = Math.PI / 180;
  var NICE_ANG = [0, 30, 45, 60, 90, 120, 135, 150, 180];

  /* Доска с полуокружностью. opts: { start, mirror, onChange(angle), snapNice } */
  function semicircle(opts) {
    opts = opts || {};
    var W = 420, H = 260, O = [210, 222], R = 170, ang = opts.start === undefined ? 50 : opts.start, mirror = !!opts.mirror;
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("class", "geo geo--board");
    function P(a, r) { return [O[0] + (r || R) * Math.cos(a * DEG), O[1] - (r || R) * Math.sin(a * DEG)]; }
    function draw() {
      var c = K.cos(ang), s = K.sin(ang), M = P(ang), out = "";
      // клетки и оси
      var g = "";
      for (var x = O[0] - 2 * R; x <= W; x += R / 4) g += "M" + x + " 0V" + H;
      for (var y = O[1]; y >= 0; y -= R / 4) g += "M0 " + y + "H" + W;
      out += '<path d="' + g + '" stroke="rgba(29, 32, 51, .06)"/>';
      out += '<path d="M8 ' + O[1] + "H" + (W - 8) + "M" + O[0] + " " + (H - 4) + "V10" + '" stroke="rgba(29, 32, 51, .5)" stroke-width="1.5"/>';
      out += Geo.text([W - 14, O[1] - 12], "x", { size: 16 }) + Geo.text([O[0] + 14, 16], "y", { size: 16 });
      out += Geo.text([O[0] + R, O[1] + 16], "1", { italic: false, size: 14, color: "#5c6075" }) + Geo.text([O[0] - R, O[1] + 16], "−1", { italic: false, size: 14, color: "#5c6075" });
      out += Geo.text([O[0] - 12, O[1] - R], "1", { italic: false, size: 14, color: "#5c6075" });
      out += '<path d="M' + (O[0] + R) + " " + O[1] + "A" + R + " " + R + " 0 0 0 " + (O[0] - R) + " " + O[1] + '" fill="none" stroke="#d18f00" stroke-width="3"/>';
      if (mirror && ang !== 90) {
        var M2 = P(180 - ang);
        out += Geo.line(O, M2, { color: "#9aa0b4", width: 1.8, dash: true }) + Geo.line(M2, [M2[0], O[1]], { color: "#9aa0b4", width: 1.5, dash: true });
        out += Geo.line([M2[0], M[1]], M, { color: "#9aa0b4", width: 1, dash: true });
        out += Geo.dot(M2, { r: 6, color: "#9aa0b4" }) + Geo.text([M2[0] + (M2[0] < O[0] ? -16 : 16), M2[1] - 12], "M′", { color: "#5c6075" });
      }
      // проекции
      out += Geo.line(M, [M[0], O[1]], { color: "#e23468", width: 1.5, dash: true }) + Geo.line(M, [O[0], M[1]], { color: "#0a8bd0", width: 1.5, dash: true });
      out += Geo.line(O, [M[0], O[1]], { color: "#0a8bd0", width: 6 });
      out += Geo.line([O[0], O[1]], [O[0], M[1]], { color: "#e23468", width: 6 });
      out += Geo.line(O, M, { width: 2.5 });
      if (ang > 0.5) out += Geo.arc([O[0] + 10, O[1]], O, M, { r: 30, color: "#7a55f0", label: ang + "°", lr: 18 });
      out += Geo.dot(O, { r: 3.5 }) + Geo.text([O[0] - 12, O[1] + 14], "O", { size: 15 });
      out += '<circle cx="' + M[0] + '" cy="' + M[1] + '" r="11" fill="#1d2033" stroke="#fff" stroke-width="3"/>';
      out += Geo.text([M[0] + (ang > 90 ? -18 : 18), M[1] - 16], "M", {});
      svg.innerHTML = out;
      if (opts.onChange) opts.onChange(ang);
    }
    Geo.drag(svg, function () { return [P(ang)]; }, function (_, x, y) {
      var a = Math.atan2(O[1] - y, x - O[0]) / DEG;
      if (a < 0) a = x < O[0] ? 180 : 0;
      a = Math.round(a);
      if (opts.snapNice !== false) NICE_ANG.forEach(function (n) { if (Math.abs(a - n) <= 2) a = n; });
      if (a !== ang) { ang = a; draw(); }
    });
    // клавиатура
    svg.setAttribute("tabindex", "0");
    svg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") { ang = Math.min(180, ang + 1); draw(); e.preventDefault(); }
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { ang = Math.max(0, ang - 1); draw(); e.preventDefault(); }
    });
    draw();
    return {
      el: svg,
      set: function (a) { ang = a; draw(); },
      mirror: function (v) { mirror = v; draw(); },
      get: function () { return ang; }
    };
  }

  function circleLab() {
    var read = h("div", { class: "readout" }), note = h("div", { class: "muted", style: "font-size:15px;min-height:3em" });
    var mirrorBox = h("input", { type: "checkbox" });
    var board = semicircle({
      start: 50, onChange: function (a) {
        var c = K.cos(a), s = K.sin(a), t = K.tg(a);
        read.innerHTML = "<div>угол α<b>" + a + "°</b></div>" +
          '<div><span class="hl-c">cos α</span> = x<b>' + Geo.nice(c) + "</b></div>" +
          '<div><span class="hl-p">sin α</span> = y<b>' + Geo.nice(s) + "</b></div>" +
          "<div>tg α = y / x<b>" + (isNaN(t) ? "нет" : Geo.nice(t)) + "</b></div>";
        note.innerHTML = a === 90 ? "При 90° точка M на оси y: x = 0, на ноль делить нельзя — <b>tg 90° не существует</b>." :
          a > 90 ? "Угол <b>тупой</b>: точка слева от оси y, поэтому x < 0 — <b>косинус и тангенс отрицательные</b>. Синус по-прежнему положительный." :
          a === 0 || a === 180 ? "Точка на оси x: y = 0, значит синус равен 0." : "Угол острый: и x, и y положительные — всё как в прямоугольном треугольнике.";
        if (mirrorBox.checked) note.innerHTML += " Точка M′ для угла " + (180 - a) + "° — зеркальная: тот же y, противоположный x.";
      }
    });
    mirrorBox.addEventListener("change", function () { board.mirror(mirrorBox.checked); });
    var btns = h("div", { class: "btns" }, NICE_ANG.map(function (a) {
      return h("button", { class: "chip", text: a + "°", onclick: function () { board.set(a); } });
    }));
    return h("div", { class: "split" },
      h("div", { class: "sliders" }, read, note, btns,
        h("label", { class: "check" }, mirrorBox, " показать точку M′ для угла 180° − α")),
      h("div", { class: "figbox figbox--board" }, board.el, h("div", { class: "muted figcap", text: "Тащи чёрную точку. Стрелки на клавиатуре — по градусу." })));
  }

  /* Задача-действие: поставь точку так, чтобы… */
  function targetTask(id, q, want, xp) {
    var el, fb = h("div", { class: "muted" });
    var board = semicircle({
      start: 30, onChange: function (a) {
        if (!el) return;
        if (want(a)) { fb.innerHTML = '<span class="ok">Угол ' + a + "° — подходит!</span>"; el.complete(); }
        else fb.textContent = "Сейчас " + a + "°.";
      }
    });
    el = UI.task({ id: id, kind: "action", badge: "Поставь точку", level: 2, xp: xp || 15, q: q,
      extra: h("div", { class: "figbox figbox--board figbox--small" }, board.el, fb) });
    return el;
  }

  App.register({
    id: "circle", num: 4, color: "var(--purple)", tasks: 11,
    title: "Угол от 0° до 180°", subtitle: "Единичная полуокружность, тупые углы и формулы приведения",
    render: function (root) {
      var s0 = UI.section("Зачем новое определение", "В прямоугольном треугольнике острые углы меньше 90°. А у треугольника бывает тупой угол — и для теоремы косинусов нужен его косинус.");
      s0.appendChild(UI.theory("<p>Возьмём полуокружность радиуса 1 с центром в начале координат. Отложим от луча Ox угол α против часовой стрелки — получится точка M на полуокружности.</p>" +
        "<p><b>Определение.</b> <span class=\"m\">cos α</span> — абсцисса точки M (её x), <span class=\"m\">sin α</span> — ордината (её y), <span class=\"m\">tg α = sin α / cos α</span>.</p>" +
        "<p>Для острых углов это то же самое, что в прямоугольном треугольнике: гипотенуза OM = 1, катеты — как раз x и y.</p>"));
      s0.appendChild(circleLab());
      root.appendChild(s0);

      var s1 = UI.section("Что важно запомнить");
      s1.appendChild(K.cheat([
        ["M(cos α; sin α)", "Координаты точки на единичной полуокружности"],
        ["0 ≤ sin α ≤ 1", "Точка выше оси x или на ней: синус не бывает отрицательным при 0° ≤ α ≤ 180°"],
        ["−1 ≤ cos α ≤ 1", "Для тупого угла cos α < 0, при 90° cos α = 0"],
        ["tg 90° — нет", "cos 90° = 0, делить на ноль нельзя"],
        ["sin² α + cos² α = 1", "Тождество верно для всех углов: OM = 1, теорема Пифагора"]
      ]));
      var tbl = '<table class="vtable vtable--trig vtable--show"><tr><th>α</th>' + NICE_ANG.map(function (a) { return "<th>" + a + "°</th>"; }).join("") + "</tr>" +
        [["sin α", K.sin], ["cos α", K.cos], ["tg α", K.tg]].map(function (r) {
          return '<tr><th><span class="m">' + r[0] + "</span></th>" + NICE_ANG.map(function (a) { var v = r[1](a); return '<td><span class="m">' + (isNaN(v) ? "—" : Geo.nice(v)) + "</span></td>"; }).join("") + "</tr>";
        }).join("") + "</table>";
      s1.appendChild(h("div", { class: "scroll-x", html: tbl }));
      root.appendChild(s1);

      var s2 = UI.section("Формулы приведения", "Тупой угол сводим к острому. Включи на доске выше точку M′ — и увидишь, откуда они.");
      s2.appendChild(K.cheat([
        ["sin(180° − α) = sin α", "Зеркальные точки на одной высоте"],
        ["cos(180° − α) = −cos α", "x меняет знак"],
        ["tg(180° − α) = −tg α", "Следует из двух предыдущих"],
        ["sin(90° − α) = cos α", "И cos(90° − α) = sin α: острые углы прямоугольного треугольника"]
      ]));
      s2.appendChild(UI.callout("fun", "<p><b>Пример.</b> <span class=\"m\">cos 150° = cos(180° − 30°) = −cos 30° = −√3/2</span>. <span class=\"m\">sin 135° = sin 45° = √2/2</span>.</p>"));
      s2.appendChild(UI.callout("tip", "<p><b>Координаты точки на луче.</b> Если точка A лежит на луче под углом α к оси Ox и OA = r, то <span class=\"m\">A(r · cos α; r · sin α)</span>. Это та же точка M, растянутая в r раз.</p>"));
      root.appendChild(s2);

      var s3 = UI.section("Задачи по теме");
      s3.appendChild(K.tasks([
        targetTask("circle:a1", "<p>Перетащи точку так, чтобы <span class=\"m\">cos α = −1/2</span>.</p>", function (a) { return a === 120; }),
        targetTask("circle:a2", "<p>Найди угол, у которого <span class=\"m\">sin α = √2/2</span> и <span class=\"m\">tg α < 0</span>.</p>", function (a) { return a === 135; }),
        UI.task({ id: "circle:t1", level: 1, xp: 10, kind: "number", q: "<p>Найди <span class=\"m\">sin 150°</span>.</p>", answer: 0.5,
          hints: ["sin(180° − α) = sin α."], solution: "sin 150° = sin(180° − 30°) = sin 30° = 1/2." }),
        UI.task({ id: "circle:t2", level: 1, xp: 10, kind: "number", q: "<p>Найди <span class=\"m\">cos 120°</span>.</p>", answer: -0.5,
          hints: ["cos(180° − α) = −cos α."], solution: "cos 120° = −cos 60° = −1/2." }),
        UI.task({ id: "circle:t3", level: 1, xp: 10, kind: "number", q: "<p>Найди <span class=\"m\">tg 135°</span>.</p>", answer: -1,
          hints: ["tg(180° − α) = −tg α."], solution: "tg 135° = −tg 45° = −1." }),
        UI.task({ id: "circle:t4", level: 1, xp: 10, kind: "number", q: "<p>Вычисли <span class=\"m\">sin 90° + cos 180° + cos 90°</span>.</p>", answer: 0,
          hints: ["Где точка M при 90° и при 180°?"], solution: "M(0; 1) при 90°, M(−1; 0) при 180°. 1 + (−1) + 0 = 0." }),
        UI.task({ id: "circle:t5", level: 1, xp: 10, kind: "choice", q: "<p>Какой знак у <span class=\"m\">cos 100°</span>?</p>", options: ["плюс", "минус", "это ноль"], answer: 1,
          hints: ["Угол тупой: точка M слева от оси y."], solution: "100° — тупой угол, абсцисса точки M отрицательная: cos 100° < 0." }),
        UI.task({ id: "circle:t6", level: 2, xp: 15, kind: "number", q: "<p><span class=\"m\">sin α = 0,6</span>, угол α тупой. Найди <span class=\"m\">cos α</span>.</p>", answer: -0.8,
          hints: ["cos² α = 1 − 0,36.", "У тупого угла косинус отрицательный."], solution: "cos² α = 0,64. Угол тупой, поэтому cos α = −0,8." }),
        UI.task({ id: "circle:t7", level: 2, xp: 15, kind: "number", q: "<p>Точка A лежит на луче, который образует с положительной полуосью Ox угол 120°, OA = 4. Найди координаты точки A.</p>",
          placeholder: "x; y — например, −1; √3", check: K.pair([-2, 2 * Math.sqrt(3)], { example: "−1; √3" }),
          hints: ["A(OA · cos 120°; OA · sin 120°).", "cos 120° = −1/2, sin 120° = √3/2."], solution: "x = 4 · (−1/2) = −2, y = 4 · √3/2 = 2√3. A(−2; 2√3)." }),
        UI.task({ id: "circle:t8", level: 2, xp: 15, kind: "number", q: "<p>Точка <span class=\"m\">M(−√3/2; 1/2)</span> лежит на единичной полуокружности. Какой угол α она задаёт? Ответ в градусах.</p>", answer: 150,
          hints: ["cos α = −√3/2, sin α = 1/2.", "Синус 1/2 у углов 30° и 150°. Какой из них даёт отрицательный косинус?"], solution: "sin α = 1/2 → α = 30° или 150°. cos α < 0 → угол тупой, α = 150°." }),
        UI.task({ id: "circle:t9", level: 2, xp: 15, kind: "multi", q: "<p>Какие числа равны <span class=\"m\">sin 140°</span>? Отметь все.</p>",
          options: ["sin 40°", "−sin 40°", "cos 40°", "cos 50°", "−cos 140°"], answer: [0, 3],
          hints: ["sin(180° − α) = sin α.", "sin 40° = cos(90° − 40°)."], solution: "sin 140° = sin 40° = cos 50°. А −cos 140° = cos 40° — это другое число." })
      ]));
      root.appendChild(s3);
    }
  });

  window.Semicircle = semicircle;
})();
