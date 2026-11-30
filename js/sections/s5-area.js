/* Блок 5. Площадь треугольника и четырёхугольников через синус угла. */
(function () {
  "use strict";
  var h = UI.h, DEG = Math.PI / 180, R3 = Math.sqrt(3);

  function areaLab() {
    var a = 6, b = 4, ang = 50, par = false;
    var pic = h("div", { class: "figbox figbox--lab" }), read = h("div", { class: "readout" });
    function draw() {
      var B = [b * Math.cos(ang * DEG), b * Math.sin(ang * DEG)];
      var pts = { C: [0, 0], A: [a, 0], B: B, H: [B[0], 0], Z: [-4, 0], Y: [8, 4.2] };
      var spec = {
        w: 440, h: 240, pad: 22, pts: pts, hide: ["Z", "Y", "H"],
        poly: [par ? "CADB" : "CAB"], segs: [["B", "H"], ["C", "H"]],
        fill: [[par ? "CADB" : "CAB", "#17a34a"]],
        arcs: [["ACB", { label: ang + "°", color: "#7a55f0" }]],
        sides: [["CA", "a = " + UI.fmt(a, 1)], ["CB", "b = " + UI.fmt(b, 1), { color: "#0a8bd0" }]],
        lab: { C: [-1, 0.4], A: [1, 0.4] }
      };
      if (Math.abs(ang - 90) > 0.5) spec.right = [["B", "H", B[0] > 0 ? "C" : "A"].join("")];
      if (par) { pts.D = [a + B[0], B[1]]; spec.hide.push("D"); }
      else { delete pts.D; }
      pic.innerHTML = Geo.figure(spec);
      var S = 0.5 * a * b * Math.sin(ang * DEG);
      read.innerHTML = "<div>высота h = b · sin C<b>" + UI.fmt(b * Math.sin(ang * DEG), 2) + "</b></div>" +
        "<div>" + (par ? "S параллелограмма = a·b·sin C" : "S = ½ · a · b · sin C") + "<b>" + UI.fmt(par ? 2 * S : S, 2) + "</b></div>";
    }
    var sa = UI.slider("a", 2, 8, 0.5, a, function (v) { a = v; draw(); });
    var sb = UI.slider("b", 2, 6, 0.5, b, function (v) { b = v; draw(); }, { color: "cyan" });
    var sc = UI.slider("∠C", 5, 175, 1, ang, function (v) { ang = v; draw(); }, { color: "purple" });
    var cb = h("input", { type: "checkbox" });
    cb.addEventListener("change", function () { par = cb.checked; draw(); });
    draw();
    return h("div", { class: "split" },
      h("div", { class: "sliders" }, sa, sb, sc, h("label", { class: "check" }, cb, " достроить до параллелограмма"), read,
        UI.callout("fun", "<p>Двигай угол: при 90° площадь наибольшая, потому что sin 90° = 1. Углы α и 180° − α дают одинаковую площадь: синусы у них равны.</p>")),
      pic);
  }

  App.register({
    id: "area", num: 5, color: "var(--green)", tasks: 9,
    title: "Площадь через синус", subtitle: "S = ½ab·sin C для треугольника, параллелограмма и четырёхугольника",
    render: function (root) {
      var s0 = UI.section("Теорема о площади треугольника");
      s0.appendChild(h("div", { class: "formula-bar", html: '<span class="m">S = ½ · a · b · sin C</span>' }));
      s0.appendChild(UI.theory("<p><b>Площадь треугольника равна половине произведения двух сторон на синус угла между ними.</b></p>" +
        "<p>Откуда: обычная формула <span class=\"m\">S = ½ · a · h</span>. Высота, опущенная на сторону a, — это катет прямоугольного треугольника с гипотенузой b, поэтому <span class=\"m\">h = b · sin C</span>. Подставляем — готово.</p>"));
      s0.appendChild(areaLab());
      root.appendChild(s0);

      var s1 = UI.section("Та же идея для четырёхугольников");
      s1.appendChild(K.cheat([
        ["S = a · b · sin α", "<b>Параллелограмм</b>: две соседние стороны и угол между ними. Это два одинаковых треугольника"],
        ["S = a² · sin α", "<b>Ромб</b>: все стороны равны"],
        ["S = ½ · d₁ · d₂ · sin φ", "<b>Любой выпуклый четырёхугольник</b>: диагонали и угол между ними. Встречается в задании 12 ОГЭ"],
        ["S = ½ · d₁ · d₂", "Если диагонали перпендикулярны (ромб, квадрат): sin 90° = 1"]
      ]));
      s1.appendChild(UI.callout("warn", "<p><b>Угол именно между этими сторонами.</b> Если даны стороны AB и BC, нужен угол B, а не A и не C.</p>"));
      root.appendChild(s1);

      var s2 = UI.section("Задачи по теме");
      s2.appendChild(K.tasks([
        UI.task({ id: "area:t1", level: 1, xp: 10, kind: "number", badge: "Как в ОГЭ", q: "<p>Найди площадь треугольника, две стороны которого равны 12 и 10, а угол между ними 30°.</p>", answer: 30,
          hints: ["S = ½ · a · b · sin C, sin 30° = 1/2."], solution: "S = ½ · 12 · 10 · ½ = 30." }),
        UI.task({ id: "area:t2", level: 1, xp: 10, kind: "number", q: "<p>Найди площадь треугольника ABC.</p>" +
            K.fig({ w: 320, h: 170, pts: { A: [0, 0], B: [8, 0], C: [-3 * R3, 3] }, poly: ["ABC"],
              arcs: [["BAC", { label: "150°", color: "#7a55f0" }]], sides: [["AB", "8"], ["AC", "6"]] }), answer: 12,
          hints: ["sin 150° = sin 30°."], solution: "S = ½ · 8 · 6 · sin 150° = 24 · ½ = 12." }),
        UI.task({ id: "area:t3", level: 1, xp: 10, kind: "number", badge: "Как в ОГЭ", q: "<p>Сторона ромба равна 10, а острый угол 30°. Найди площадь ромба.</p>", answer: 50,
          hints: ["S = a² · sin α."], solution: "S = 10² · sin 30° = 100 · ½ = 50." }),
        UI.task({ id: "area:t4", level: 2, xp: 15, kind: "number", badge: "Как в ОГЭ", q: "<p>Стороны параллелограмма равны 9 и 4, <span class=\"m\">sin A = 1/3</span>. Найди его площадь.</p>", answer: 12,
          hints: ["S = a · b · sin α — без половинки!"], solution: "S = 9 · 4 · 1/3 = 12." }),
        UI.task({ id: "area:t5", level: 2, xp: 15, kind: "number", q: "<p>Найди площадь равностороннего треугольника со стороной 6.</p>",
          check: K.exact(9 * R3, { example: "9√3" }), placeholder: "например, 9√3",
          hints: ["Все углы по 60°."], solution: "S = ½ · 6 · 6 · sin 60° = 18 · √3/2 = 9√3." }),
        UI.task({ id: "area:t6", level: 2, xp: 15, kind: "number", badge: "Задание 12", q: "<p>Площадь четырёхугольника можно вычислить по формуле <span class=\"m\">S = d₁d₂ sin α / 2</span>, где d₁ и d₂ — диагонали, α — угол между ними. Найди d₂, если d₁ = 16, <span class=\"m\">sin α = 0,25</span>, S = 24.</p>", answer: 12,
          hints: ["Подставь числа: 24 = 16 · d₂ · 0,25 / 2."], solution: "24 = 16 · d₂ · 0,25 / 2 = 2 · d₂, значит d₂ = 12." }),
        UI.task({ id: "area:t7", level: 2, xp: 15, kind: "number", q: "<p>Площадь треугольника 24, две его стороны 8 и 12. Найди острый угол между ними (в градусах).</p>", answer: 30,
          hints: ["24 = ½ · 8 · 12 · sin C."], solution: "48 · sin C = 24, sin C = 1/2, острый угол — 30°." }),
        UI.task({ id: "area:t8", level: 1, xp: 10, kind: "number", q: "<p>Две стороны треугольника равны 5 и 7. При каком угле между ними (в градусах) площадь будет наибольшей?</p>", answer: 90,
          hints: ["Площадь пропорциональна sin C. Когда синус самый большой?"], solution: "sin C ≤ 1, и sin C = 1 при C = 90°. Наибольшая площадь — 17,5." }),
        UI.task({ id: "area:t9", level: 3, xp: 20, kind: "number", q: "<p>Диагонали параллелограмма равны 10 и 12, угол между ними 30°. Найди площадь параллелограмма.</p>", answer: 30,
          hints: ["Формула для любого выпуклого четырёхугольника: S = ½ · d₁ · d₂ · sin φ."], solution: "S = ½ · 10 · 12 · ½ = 30." })
      ]));
      root.appendChild(s2);
    }
  });
})();
