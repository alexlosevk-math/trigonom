/* Блок 2. Значения для 30°, 45°, 60°: откуда берутся и как запомнить. */
(function () {
  "use strict";
  var h = UI.h, R3 = Math.sqrt(3), R2 = Math.SQRT2;

  var VALS = {
    sin: [0.5, R2 / 2, R3 / 2],
    cos: [R3 / 2, R2 / 2, 0.5],
    tg: [R3 / 3, 1, R3]
  };
  var SHOW = { sin: ["1/2", "√2/2", "√3/2"], cos: ["√3/2", "√2/2", "1/2"], tg: ["√3/3", "1", "√3"] };

  /* Таблица, которую заполняет ученик */
  function tableFill() {
    var el, cells = [];
    var tbl = h("table", { class: "vtable vtable--trig" });
    tbl.appendChild(h("tr", null, h("th", { text: "" }), h("th", { text: "30°" }), h("th", { text: "45°" }), h("th", { text: "60°" })));
    ["sin", "cos", "tg"].forEach(function (fn) {
      var tr = h("tr", null, h("th", { html: '<span class="m">' + fn + " α</span>" }));
      VALS[fn].forEach(function (want, i) {
        var inp = h("input", { class: "cell-in", type: "text", autocomplete: "off", spellcheck: "false", "aria-label": fn + " " + [30, 45, 60][i] + "°" });
        var td = h("td", null, inp);
        cells.push({ inp: inp, td: td, want: want });
        inp.addEventListener("change", check);
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
        tr.appendChild(td);
      });
      tbl.appendChild(tr);
    });
    var fb = h("div", { class: "muted", style: "min-height:1.6em" });
    function check() {
      var ok = 0;
      cells.forEach(function (c) {
        var v = c.inp.value.trim();
        c.td.className = "";
        if (!v) return;
        var n = UI.parseNumber(v);
        if (!isNaN(n) && Math.abs(n - c.want) < 1e-6) { c.td.className = "is-ok"; ok++; }
        else c.td.className = "is-bad";
      });
      fb.textContent = ok === 9 ? "" : "Верно " + ok + " из 9. Красные клетки — исправь.";
      if (ok === 9) { fb.innerHTML = '<span class="ok">Вся таблица верна!</span>'; el.complete(); }
    }
    el = UI.task({
      id: "table:fill", kind: "action", badge: "Таблица по памяти", level: 1, xp: 20,
      q: "<p>Заполни таблицу по памяти. Корень пиши как √3 или sqrt3, дробь — через косую черту: √3/2. Клетка проверяется, когда ты уходишь из неё.</p>",
      extra: h("div", null, h("div", { class: "scroll-x" }, tbl), fb),
      hints: ["Синус растёт: √1/2, √2/2, √3/2. Косинус — то же самое в обратном порядке.", "Тангенс = синус / косинус. tg 45° = 1, tg 60° = √3, tg 30° = 1/√3 = √3/3."]
    });
    return el;
  }

  App.register({
    id: "table", num: 2, color: "var(--orange)", tasks: 10,
    title: "Углы 30°, 45°, 60°", subtitle: "Значения, которые надо знать наизусть, и откуда они берутся",
    render: function (root) {
      var s0 = UI.section("Откуда берутся значения", "Два треугольника — и вся таблица выводится за минуту, даже если забыл.");
      s0.appendChild(h("div", { class: "split split--even" },
        h("div", { class: "card-lite" },
          h("div", { html: K.fig({ w: 300, h: 220, pts: { A: [0, 0], C: [2, 0], B: [2, 2] }, poly: ["ACB"], right: ["ACB"],
            arcs: [["CAB", { label: "45°", color: "#7a55f0", fill: true }], ["ABC", { label: "45°", color: "#7a55f0" }]],
            sides: [["AC", "1"], ["BC", "1", { color: "#e23468" }], ["AB", "√2", { color: "#1d2033" }]] }) }),
          UI.theory("<p><b>Половинка квадрата.</b> Катеты по 1, гипотенуза по теореме Пифагора √2. Углы по 45°.</p>" +
            "<p><span class=\"m\">sin 45° = cos 45° = 1/√2 = √2/2</span>, <span class=\"m\">tg 45° = 1</span>.</p>")),
        h("div", { class: "card-lite" },
          h("div", { html: K.fig({ w: 300, h: 220, pts: { A: [0, 0], C: [R3, 0], B: [R3, 1] }, poly: ["ACB"], right: ["ACB"],
            arcs: [["CAB", { label: "30°", color: "#7a55f0", fill: true, r: 30 }], ["ABC", { label: "60°", color: "#ec7a0c", fill: true }]],
            sides: [["AC", "√3"], ["BC", "1", { color: "#e23468" }], ["AB", "2", { color: "#1d2033" }]] }) }),
          UI.theory("<p><b>Половинка равностороннего треугольника</b> со стороной 2. Короткий катет — половина стороны, 1. Второй катет √(4 − 1) = √3.</p>" +
            "<p>Напротив угла 30° лежит катет 1 — <b>половина гипотенузы</b>.</p>"))));
      root.appendChild(s0);

      var s1 = UI.section("Таблица");
      var tbl = '<table class="vtable vtable--trig vtable--show"><tr><th></th><th>30°</th><th>45°</th><th>60°</th></tr>' +
        ["sin", "cos", "tg"].map(function (fn) {
          return '<tr><th><span class="m">' + fn + " α</span></th>" + SHOW[fn].map(function (v) { return '<td><span class="m">' + v + "</span></td>"; }).join("") + "</tr>";
        }).join("") + "</table>";
      s1.appendChild(h("div", { class: "split split--even" },
        h("div", { class: "scroll-x", html: tbl }),
        UI.theory("<p><b>Лесенка для синуса:</b> <span class=\"m\">√1/2, √2/2, √3/2</span> — под корнем 1, 2, 3, внизу всегда 2.</p>" +
          "<p><b>Косинус</b> — та же лесенка задом наперёд, потому что <span class=\"m\">cos α = sin(90° − α)</span>.</p>" +
          "<p><b>Тангенс</b> = синус ÷ косинус. Двойки сокращаются: <span class=\"m\">tg 60° = √3 : 1 = √3</span>.</p>")));
      s1.appendChild(UI.callout("warn", "<p><b>Ловушка.</b> <span class=\"m\">1/√3</span> и <span class=\"m\">√3/3</span> — одно и то же число: домножь числитель и знаменатель на √3. Учебники пишут по-разному, ответ засчитывается любой.</p>"));
      s1.appendChild(UI.callout("tip", "<p><b>Чем больше острый угол, тем больше синус и тангенс и тем меньше косинус.</b> Посмотри на таблицу: слева направо синус растёт, косинус падает. Это пригодится, когда надо сравнить, например, sin 20° и sin 70°.</p>"));
      root.appendChild(s1);

      var s2 = UI.section("Проверь, что запомнил");
      s2.appendChild(tableFill());
      root.appendChild(s2);

      var s3 = UI.section("Задачи по теме");
      s3.appendChild(K.tasks([
        UI.task({ id: "table:t1", level: 1, xp: 10, kind: "number", q: "<p>Вычисли <span class=\"m\">sin 30° + cos 60°</span>.</p>", answer: 1,
          hints: ["sin 30° = 1/2, cos 60° = 1/2."], solution: "1/2 + 1/2 = 1." }),
        UI.task({ id: "table:t2", level: 1, xp: 10, kind: "number", q: "<p>Вычисли <span class=\"m\">2 sin 45° · cos 45°</span>.</p>", answer: 1,
          hints: ["sin 45° = cos 45° = √2/2. √2 · √2 = 2."], solution: "2 · (√2/2) · (√2/2) = 2 · 2/4 = 1." }),
        UI.task({ id: "table:t3", level: 2, xp: 15, kind: "number", q: "<p>Вычисли <span class=\"m\">4 cos² 30° − tg² 60°</span>.</p>", answer: 0,
          hints: ["cos 30° = √3/2, значит cos² 30° = 3/4.", "tg 60° = √3, tg² 60° = 3."], solution: "4 · 3/4 − 3 = 3 − 3 = 0." }),
        UI.task({ id: "table:t4", level: 1, xp: 10, kind: "number", badge: "Как в ОГЭ", q: "<p>В треугольнике ABC угол C равен 90°, угол A равен 30°, AB = 14. Найди BC.</p>", answer: 7,
          hints: ["BC лежит напротив угла 30°."], solution: "Катет напротив угла 30° равен половине гипотенузы: BC = 14 / 2 = 7. Или BC = AB · sin 30° = 14 · 1/2 = 7." }),
        UI.task({ id: "table:t5", level: 2, xp: 15, kind: "number", q: "<p>В треугольнике ABC угол C равен 90°, угол A равен 60°, AC = 5. Найди AB.</p>", answer: 10,
          hints: ["AC — прилежащий к углу A катет. Прилежащий = гипотенуза · cos A."], solution: "AC = AB · cos 60°, 5 = AB · 1/2, AB = 10." }),
        UI.task({ id: "table:t6", level: 2, xp: 15, kind: "number", q: "<p>В треугольнике ABC угол C равен 90°, угол A равен 45°, AC = 6. Найди AB.</p>",
          check: K.exact(6 * R2, { example: "6√2" }), placeholder: "например, 6√2",
          hints: ["Треугольник равнобедренный: BC = AC = 6.", "AB = AC / cos 45°."], solution: "AB = 6 / (√2/2) = 12/√2 = 6√2." }),
        UI.task({ id: "table:t7", level: 2, xp: 15, kind: "number", q: "<p>Боковая сторона равнобедренного треугольника равна 10, угол при основании 30°. Найди высоту, проведённую к основанию.</p>" +
            K.fig({ w: 320, h: 170, pts: { A: [0, 0], C: [2 * R3, 0], B: [R3, 1], H: [R3, 0] }, poly: ["ABC"], segs: [["B", "H"]], right: ["BHC"],
              arcs: [["CAB", { label: "30°", color: "#7a55f0", r: 34 }]], sides: [["AB", "10"]] }), answer: 5,
          hints: ["Высота BH — катет треугольника ABH, гипотенуза AB = 10.", "BH лежит напротив угла 30°."], solution: "В треугольнике ABH угол H прямой, BH напротив угла 30°, поэтому BH = AB/2 = 5." }),
        UI.task({ id: "table:t8", level: 1, xp: 10, kind: "choice", q: "<p>У какого острого угла тангенс равен √3?</p>", options: ["30°", "45°", "60°", "90°"], answer: 2,
          hints: ["tg 60° = sin 60° / cos 60° = (√3/2) : (1/2)."], solution: "tg 60° = √3. У угла 90° тангенса нет вовсе." }),
        UI.task({ id: "table:t9", level: 2, xp: 15, kind: "choice", q: "<p>Что больше: <span class=\"m\">sin 20°</span> или <span class=\"m\">cos 20°</span>?</p>",
          options: ["sin 20°", "cos 20°", "они равны", "нельзя сказать"], answer: 1,
          hints: ["cos 20° = sin 70°. Синус острого угла растёт вместе с углом."], solution: "cos 20° = sin 70°, а 70° > 20°, и синус острого угла растёт. Значит, cos 20° больше." })
      ]));
      root.appendChild(s3);
    }
  });
})();
