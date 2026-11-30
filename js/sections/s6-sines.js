/* Блок 6. Теорема синусов и радиус описанной окружности. */
(function () {
  "use strict";
  var h = UI.h, DEG = Math.PI / 180, R2 = Math.SQRT2, R3 = Math.sqrt(3);

  function sinesLab() {
    var read = h("div", { class: "readout readout--wide" });
    var board = TriBoard({
      circle: true,
      onChange: function (d) {
        function r(side, ang) { return UI.fmt(side / Math.sin(ang * DEG), 2); }
        read.innerHTML =
          '<div><span class="m">a / sin A</span><b>' + UI.fmt(d.a, 2) + " / " + UI.fmt(Math.sin(d.A * DEG), 3) + " = " + r(d.a, d.A) + "</b></div>" +
          '<div><span class="m">b / sin B</span><b>' + UI.fmt(d.b, 2) + " / " + UI.fmt(Math.sin(d.B * DEG), 3) + " = " + r(d.b, d.B) + "</b></div>" +
          '<div><span class="m">c / sin C</span><b>' + UI.fmt(d.c, 2) + " / " + UI.fmt(Math.sin(d.C * DEG), 3) + " = " + r(d.c, d.C) + "</b></div>" +
          '<div class="hl-box"><span class="m">2R</span> — диаметр голубой окружности<b>' + UI.fmt(2 * d.R, 2) + "</b></div>";
      }
    });
    return h("div", { class: "split" },
      h("div", { class: "sliders" }, read,
        UI.callout("fun", "<p>Тяни вершины. Три дроби всё время равны друг другу — и равны диаметру описанной окружности. Попробуй сделать угол тупым: теорема всё равно работает.</p>")),
      h("div", { class: "figbox figbox--board" }, board.el, h("div", { class: "muted figcap", text: "Вершины прилипают к узлам сетки через полклетки" })));
  }

  App.register({
    id: "sines", num: 6, color: "var(--cyan)", tasks: 9,
    title: "Теорема синусов", subtitle: "Стороны пропорциональны синусам противолежащих углов",
    render: function (root) {
      var s0 = UI.section("Формулировка");
      s0.appendChild(h("div", { class: "formula-bar", html: '<span class="m">a / sin A = b / sin B = c / sin C = 2R</span>' }));
      s0.appendChild(UI.theory("<p><b>Стороны треугольника пропорциональны синусам противолежащих углов.</b> Отношение стороны к синусу противолежащего угла равно диаметру описанной окружности 2R.</p>" +
        "<p>Обозначения как в учебнике: сторона a = BC лежит напротив угла A, b = AC — напротив угла B, c = AB — напротив угла C.</p>"));
      s0.appendChild(sinesLab());
      root.appendChild(s0);

      var s1 = UI.section("Почему это правда", "Короткое доказательство через вписанный угол — для любопытных.");
      s1.appendChild(h("div", { class: "split split--even" },
        UI.theory("<ol><li>Опишем окружность около треугольника ABC и проведём диаметр BD.</li>" +
          "<li>Углы A и D опираются на одну дугу BC, поэтому они равны.</li>" +
          "<li>Угол BCD опирается на диаметр, значит он прямой.</li>" +
          "<li>В прямоугольном треугольнике BCD: <span class=\"m\">BC = BD · sin D = 2R · sin A</span>.</li>" +
          "<li>Отсюда <span class=\"m\">a / sin A = 2R</span>. Для других сторон — так же.</li></ol>"),
        h("div", { html: K.fig({ w: 300, h: 260, pad: 26,
          pts: { A: [-0.8, -0.6], B: [0.95, -0.31], C: [0.31, 0.95], D: [-0.95, 0.31], O: [0, 0] },
          circles: [{ c: "O", r: 1 }], poly: ["ABC"], segs: [["B", "D", { color: "#0a8bd0", width: 2 }], ["C", "D", { color: "#5c6075", width: 1.8, dash: true }]],
          right: ["BCD"], arcs: [["BAC", { color: "#e23468" }], ["BDC", { color: "#e23468" }]], dots: ["O"] }) })));
      root.appendChild(s1);

      var s2 = UI.section("Когда применять");
      s2.appendChild(K.cheat([
        ["2R = a / sin A", "<b>Радиус описанной окружности</b>: известны сторона и противолежащий угол. Частый тип задания 15 и 16"],
        ["b = a · sin B / sin A", "Известны два угла и сторона — найти другую сторону"],
        ["sin B = b · sin A / a", "Известны две стороны и угол напротив одной из них — найти другой угол"]
      ]));
      s2.appendChild(UI.callout("warn", "<p><b>Ловушка с углом.</b> Если нашёл sin B = 1/2, угол может быть 30° или 150°. Проверь, поместится ли второй угол в треугольник: сумма углов 180°. И помни, что напротив большей стороны лежит больший угол.</p>"));
      root.appendChild(s2);

      var s3 = UI.section("Задачи по теме");
      s3.appendChild(K.tasks([
        UI.task({ id: "sines:t1", level: 1, xp: 10, kind: "number", badge: "Как в ОГЭ", q: "<p>Сторона BC треугольника ABC равна 8, угол A равен 30°. Найди радиус окружности, описанной около треугольника.</p>", answer: 8,
          hints: ["BC / sin A = 2R."], solution: "2R = 8 / sin 30° = 8 / ½ = 16, R = 8." }),
        UI.task({ id: "sines:t2", level: 1, xp: 10, kind: "number", badge: "Как в ОГЭ", q: "<p>Сторона AB треугольника ABC равна 7, противолежащий ей угол C равен 150°. Найди радиус описанной окружности.</p>", answer: 7,
          hints: ["sin 150° = sin 30° = 1/2."], solution: "2R = 7 / sin 150° = 7 / ½ = 14, R = 7." }),
        UI.task({ id: "sines:t3", level: 2, xp: 15, kind: "number", badge: "Как в ОГЭ", q: "<p>Сторона AB треугольника ABC равна <span class=\"m\">6√2</span>, противолежащий ей угол C равен 45°. Найди радиус описанной окружности.</p>", answer: 6,
          hints: ["sin 45° = √2/2."], solution: "2R = 6√2 / (√2/2) = 12, R = 6." }),
        UI.task({ id: "sines:t4", level: 2, xp: 15, kind: "number", q: "<p>Найди AC.</p>" +
            K.fig({ w: 320, h: 180, pts: { A: [0, 0], C: [3 * R2, 3 * R2], B: [3 * R2 + 3 * R2 * R3, 0] }, poly: ["ABC"],
              arcs: [["BAC", { label: "45°", color: "#7a55f0" }], ["CBA", { label: "30°", color: "#7a55f0", r: 30 }]], sides: [["BC", "6√2"]] }),
          answer: 6, hints: ["AC лежит напротив угла B, BC — напротив угла A.", "AC / sin B = BC / sin A."],
          solution: "AC / sin 30° = 6√2 / sin 45°. AC = 6√2 · ½ / (√2/2) = 6." }),
        UI.task({ id: "sines:t5", level: 2, xp: 15, kind: "number", q: "<p>Радиус описанной окружности треугольника равен 10, сторона BC = 10. Найди угол A, если он острый (в градусах).</p>", answer: 30,
          hints: ["sin A = BC / (2R)."], solution: "sin A = 10 / 20 = 1/2. Острый угол с таким синусом — 30°." }),
        UI.task({ id: "sines:t6", level: 2, xp: 15, kind: "number", q: "<p>Найди радиус окружности, описанной около равностороннего треугольника со стороной <span class=\"m\">6√3</span>.</p>", answer: 6,
          hints: ["Все углы 60°, sin 60° = √3/2."], solution: "2R = 6√3 / (√3/2) = 12, R = 6." }),
        UI.task({ id: "sines:t7", level: 2, xp: 15, kind: "number", q: "<p>В треугольнике ABC: BC = 12, AC = 8, <span class=\"m\">sin A = 0,6</span>. Найди <span class=\"m\">sin B</span>.</p>", answer: 0.4,
          hints: ["BC / sin A = AC / sin B."], solution: "12 / 0,6 = 8 / sin B → 20 = 8 / sin B → sin B = 0,4." }),
        UI.task({ id: "sines:t8", level: 3, xp: 20, kind: "number", q: "<p>В треугольнике два угла 45° и 60°, а сторона напротив угла 45° равна <span class=\"m\">2√6</span>. Найди сторону напротив угла 60°.</p>", answer: 6,
          hints: ["x / sin 60° = 2√6 / sin 45°."], solution: "x = 2√6 · (√3/2) / (√2/2) = 2√6 · √3 / √2 = 2√9 = 6." }),
        UI.task({ id: "sines:t9", level: 2, xp: 15, kind: "choice", q: "<p>В треугольнике ABC стороны BC = 5, AC = 7, AB = 9. Какой угол самый большой?</p>",
          options: ["A", "B", "C", "все равны"], answer: 2,
          hints: ["Из теоремы синусов: против большей стороны лежит больший угол."], solution: "Самая длинная сторона AB = 9, напротив неё угол C. Он и самый большой." })
      ]));
      root.appendChild(s3);
    }
  });
})();
