/* Блок 3. Основное тригонометрическое тождество и его следствия. */
(function () {
  "use strict";
  var h = UI.h, DEG = Math.PI / 180;

  function squaresLab() {
    var ang = 35;
    var pic = h("div", { class: "figbox figbox--lab" }), bar = h("div", { class: "sqbar" }), read = h("div", { class: "readout" });
    function draw() {
      var s = Math.sin(ang * DEG), c = Math.cos(ang * DEG);
      pic.innerHTML = Geo.figure({
        w: 380, h: 240, pad: 34, pts: { A: [0, 0], C: [c, 0], B: [c, s], Z: [1.05, 0], Y: [0, 1] }, hide: ["Z", "Y"],
        poly: ["ACB"], right: ["ACB"], arcs: [["CAB", { label: ang + "°", color: "#7a55f0", fill: true }]],
        sides: [["AB", "1", { color: "#1d2033" }], ["AC", "cos α", { color: "#0a8bd0" }], ["BC", "sin α", { color: "#e23468" }]],
        lab: { A: [-1, 0.3], C: [1, 0.5], B: [1, -0.4] }
      });
      bar.innerHTML = '<span class="sqbar__s" style="width:' + (s * s * 100) + '%">sin²</span><span class="sqbar__c" style="width:' + (c * c * 100) + '%">cos²</span>';
      read.innerHTML = "<div>sin² α<b>" + UI.fmt(s * s, 3) + "</b></div><div>cos² α<b>" + UI.fmt(c * c, 3) + "</b></div><div>сумма<b>" + UI.fmt(s * s + c * c, 3) + "</b></div>";
    }
    var sl = UI.slider("α", 1, 89, 1, ang, function (v) { ang = v; draw(); }, { color: "purple" });
    draw();
    return h("div", { class: "split" }, h("div", { class: "sliders" }, sl, bar, read,
      UI.callout("fun", "<p>Гипотенуза 1, катеты — ровно sin α и cos α. Теорема Пифагора для этого треугольника и есть основное тождество. Крути угол: полоска всегда заполнена целиком.</p>")), pic);
  }

  App.register({
    id: "identity", num: 3, color: "var(--pink)", tasks: 9,
    title: "Основное тождество", subtitle: "sin² α + cos² α = 1 и как по одному значению найти остальные",
    render: function (root) {
      var s0 = UI.section("Главная формула");
      s0.appendChild(h("div", { class: "formula-bar", html: '<span class="m">sin² α + cos² α = 1</span>' }));
      s0.appendChild(UI.theory("<p>Откуда она: в треугольнике с прямым углом C по теореме Пифагора <span class=\"m\">BC² + AC² = AB²</span>. Подели обе части на AB²: <span class=\"m\">(BC/AB)² + (AC/AB)² = 1</span>. В скобках синус и косинус угла A.</p>" +
        "<p>Запись <span class=\"m\">sin² α</span> значит <span class=\"m\">(sin α)²</span> — квадрат синуса, а не синус квадрата угла.</p>"));
      s0.appendChild(squaresLab());
      root.appendChild(s0);

      var s1 = UI.section("Следствия", "Все они получаются из определений и главной формулы.");
      s1.appendChild(K.cheat([
        ["tg α = sin α / cos α", "Тангенс — синус, делённый на косинус. Гипотенуза сокращается"],
        ["ctg α = cos α / sin α", "Котангенс — наоборот"],
        ["tg α · ctg α = 1", "Тангенс и котангенс — взаимно обратные числа"],
        ["1 + tg² α = 1 / cos² α", "Подели главную формулу на cos² α. Удобно, когда дан тангенс, а нужен косинус"],
        ["1 + ctg² α = 1 / sin² α", "Подели главную формулу на sin² α"]
      ]));
      root.appendChild(s1);

      var s2 = UI.section("Алгоритм: дан синус — найди косинус");
      s2.appendChild(h("div", { class: "split split--even" },
        UI.theory("<ol><li>Возведи данное в квадрат: <span class=\"m\">sin α = 0,6 → sin² α = 0,36</span>.</li>" +
          "<li>Вычти из единицы: <span class=\"m\">cos² α = 1 − 0,36 = 0,64</span>.</li>" +
          "<li>Извлеки корень: <span class=\"m\">cos α = 0,8</span>. Для острого угла берём знак плюс.</li>" +
          "<li>Если нужен тангенс, подели: <span class=\"m\">tg α = 0,6 / 0,8 = 0,75</span>.</li></ol>"),
        h("div", null,
          UI.callout("tip", "<p><b>Египетские тройки спасают время.</b> 3, 4, 5 · 5, 12, 13 · 8, 15, 17 · 7, 24, 25. Если sin α = 5/13, сразу пиши cos α = 12/13.</p>"),
          UI.callout("warn", "<p><b>Ловушка тупого угла.</b> В блоке 4 ты узнаешь, что у тупого угла косинус отрицательный. Тогда после корня ставь минус: sin α = 0,6, α тупой → cos α = −0,8.</p>"))));
      root.appendChild(s2);

      var s3 = UI.section("Задачи по теме", "Угол α во всех задачах острый, если не сказано другое.");
      s3.appendChild(K.tasks([
        UI.task({ id: "identity:t1", level: 1, xp: 10, kind: "number", q: "<p><span class=\"m\">sin α = 0,6</span>. Найди <span class=\"m\">cos α</span>.</p>", answer: 0.8,
          hints: ["cos² α = 1 − sin² α."], solution: "cos² α = 1 − 0,36 = 0,64, cos α = 0,8." }),
        UI.task({ id: "identity:t2", level: 1, xp: 10, kind: "number", q: "<p><span class=\"m\">cos α = 5/13</span>. Найди <span class=\"m\">sin α</span>.</p>", answer: 12 / 13, placeholder: "дробью, например 3/7",
          hints: ["Тройка 5, 12, 13."], solution: "sin² α = 1 − 25/169 = 144/169, sin α = 12/13." }),
        UI.task({ id: "identity:t3", level: 2, xp: 15, kind: "number", badge: "Как в ОГЭ", q: "<p>В треугольнике ABC угол C равен 90°, <span class=\"m\">sin A = √21/5</span>. Найди <span class=\"m\">cos A</span>.</p>", answer: 0.4,
          hints: ["sin² A = 21/25."], solution: "cos² A = 1 − 21/25 = 4/25, cos A = 2/5 = 0,4." }),
        UI.task({ id: "identity:t4", level: 1, xp: 10, kind: "number", q: "<p><span class=\"m\">cos α = 0,8</span>. Найди <span class=\"m\">tg α</span>.</p>", answer: 0.75,
          hints: ["Сначала синус, потом tg = sin / cos."], solution: "sin α = √(1 − 0,64) = 0,6. tg α = 0,6 / 0,8 = 0,75." }),
        UI.task({ id: "identity:t5", level: 2, xp: 15, kind: "number", q: "<p><span class=\"m\">tg α = 3/4</span>. Найди <span class=\"m\">cos α</span>.</p>", answer: 0.8,
          hints: ["1 + tg² α = 1 / cos² α.", "Или нарисуй треугольник с катетами 3 и 4."], solution: "1 + 9/16 = 25/16 = 1/cos² α, cos² α = 16/25, cos α = 4/5 = 0,8." }),
        UI.task({ id: "identity:t6", level: 2, xp: 15, kind: "number", q: "<p><span class=\"m\">sin α = 7/25</span>. Найди <span class=\"m\">tg α</span>.</p>", answer: 7 / 24, placeholder: "дробью",
          hints: ["Тройка 7, 24, 25: cos α = 24/25."], solution: "cos α = 24/25, tg α = (7/25) : (24/25) = 7/24." }),
        UI.task({ id: "identity:t7", level: 1, xp: 10, kind: "number", q: "<p>Найди значение выражения <span class=\"m\">5 sin² 17° + 5 cos² 17° − 3</span>.</p>", answer: 2,
          hints: ["Вынеси 5 за скобку."], solution: "5(sin² 17° + cos² 17°) − 3 = 5 · 1 − 3 = 2." }),
        UI.task({ id: "identity:t8", level: 2, xp: 15, kind: "number", q: "<p>Упрости и найди значение: <span class=\"m\">(1 − sin² α) / cos² α</span> при любом остром α.</p>", answer: 1,
          hints: ["1 − sin² α — это что?"], solution: "1 − sin² α = cos² α, значит дробь равна cos² α / cos² α = 1." }),
        UI.task({ id: "identity:t9", level: 3, xp: 20, kind: "number", q: "<p><span class=\"m\">tg α = 2</span>. Найди значение выражения <span class=\"m\">(3 sin α − cos α) / (sin α + cos α)</span>.</p>", answer: 5 / 3,
          hints: ["Подели числитель и знаменатель на cos α.", "Получится (3 tg α − 1) / (tg α + 1)."], solution: "Делим на cos α: (3 tg α − 1)/(tg α + 1) = (6 − 1)/(2 + 1) = 5/3." })
      ]));
      root.appendChild(s3);
    }
  });
})();
