/* Блок 8. Решение треугольников и измерительные работы. */
(function () {
  "use strict";
  var h = UI.h, DEG = Math.PI / 180, R2 = Math.SQRT2;
  function f(v) { return UI.fmt(v, 2); }

  /* Решатель: выбираешь, что дано, вводишь — получаешь план и числа */
  function solver() {
    var CASES = {
      sas: { name: "две стороны и угол между ними", fields: [["a", 5], ["b", 7], ["C, °", 60]] },
      asa: { name: "сторона и два прилежащих угла", fields: [["c", 8], ["A, °", 45], ["B, °", 60]] },
      sss: { name: "три стороны", fields: [["a", 5], ["b", 7], ["c", 8]] }
    };
    var mode = "sas", inputs = [], form = h("div", { class: "solver__form" }), out = h("div", { class: "solver__out" }), pic = h("div", { class: "figbox" });
    var tabs = h("div", { class: "btns" }, Object.keys(CASES).map(function (k) {
      return h("button", { class: "chip" + (k === mode ? " is-on" : ""), "data-k": k, text: CASES[k].name, onclick: function (e) {
        mode = k; Array.prototype.forEach.call(tabs.children, function (b) { b.classList.toggle("is-on", b.getAttribute("data-k") === k); }); build();
      } });
    }));
    function build() {
      form.innerHTML = ""; inputs = [];
      CASES[mode].fields.forEach(function (fl) {
        var inp = h("input", { class: "task__input solver__in", type: "text", value: fl[1], oninput: run });
        inputs.push(inp);
        form.appendChild(h("label", { class: "solver__f" }, h("span", { text: fl[0] + " =" }), inp));
      });
      run();
    }
    function run() {
      var v = inputs.map(function (i) { return UI.parseNumber(i.value); });
      if (v.some(function (x) { return isNaN(x) || x <= 0; })) { out.innerHTML = '<span class="bad">Нужны положительные числа.</span>'; pic.innerHTML = ""; return; }
      var a, b, c, A, B, C, steps = [];
      if (mode === "sas") {
        a = v[0]; b = v[1]; C = v[2];
        if (C >= 180) return err("Угол должен быть меньше 180°.");
        c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(C * DEG));
        steps.push("<b>1. Теорема косинусов</b> → третья сторона: c² = " + f(a) + "² + " + f(b) + "² − 2 · " + f(a) + " · " + f(b) + " · cos " + f(C) + "° = " + f(c * c) + ", c ≈ " + f(c));
        A = Math.acos((b * b + c * c - a * a) / (2 * b * c)) / DEG;
        steps.push("<b>2. Теорема косинусов ещё раз</b> → угол A: cos A = (b² + c² − a²) / 2bc ≈ " + f(Math.cos(A * DEG)) + ", A ≈ " + f(A) + "°");
        B = 180 - A - C;
        steps.push("<b>3. Сумма углов</b> → B = 180° − A − C ≈ " + f(B) + "°");
      } else if (mode === "asa") {
        c = v[0]; A = v[1]; B = v[2];
        if (A + B >= 180) return err("Сумма двух углов должна быть меньше 180°.");
        C = 180 - A - B;
        steps.push("<b>1. Сумма углов</b> → C = 180° − " + f(A) + "° − " + f(B) + "° = " + f(C) + "°");
        a = c * Math.sin(A * DEG) / Math.sin(C * DEG); b = c * Math.sin(B * DEG) / Math.sin(C * DEG);
        steps.push("<b>2. Теорема синусов</b> → a = c · sin A / sin C ≈ " + f(a));
        steps.push("<b>3. Теорема синусов</b> → b = c · sin B / sin C ≈ " + f(b));
      } else {
        a = v[0]; b = v[1]; c = v[2];
        var s = [a, b, c].sort(function (x, y) { return x - y; });
        if (s[0] + s[1] <= s[2]) return err("Такого треугольника нет: " + f(s[0]) + " + " + f(s[1]) + " ≤ " + f(s[2]) + ". Большая сторона должна быть меньше суммы двух других.");
        A = Math.acos((b * b + c * c - a * a) / (2 * b * c)) / DEG;
        B = Math.acos((a * a + c * c - b * b) / (2 * a * c)) / DEG;
        C = 180 - A - B;
        steps.push("<b>1. Теорема косинусов</b> → cos A = (b² + c² − a²) / 2bc ≈ " + f(Math.cos(A * DEG)) + ", A ≈ " + f(A) + "°");
        steps.push("<b>2. Теорема косинусов</b> → cos B = (a² + c² − b²) / 2ac ≈ " + f(Math.cos(B * DEG)) + ", B ≈ " + f(B) + "°");
        steps.push("<b>3. Сумма углов</b> → C = 180° − A − B ≈ " + f(C) + "°");
      }
      var S = 0.5 * a * b * Math.sin(C * DEG), R = c / (2 * Math.sin(C * DEG));
      steps.push("<b>Бонус:</b> площадь S = ½ab · sin C ≈ " + f(S) + ", радиус описанной окружности R = c / (2 sin C) ≈ " + f(R));
      out.innerHTML = steps.map(function (s) { return "<p>" + s + "</p>"; }).join("");
      var P = { A: [0, 0], B: [c, 0], C: [b * Math.cos(A * DEG), b * Math.sin(A * DEG)] };
      pic.innerHTML = Geo.figure({ w: 360, h: 220, pts: P, poly: ["ABC"],
        arcs: [["BAC", { label: f(A) + "°", color: "#e23468" }], ["ABC", { label: f(B) + "°", color: "#7a55f0" }], ["ACB", { label: f(C) + "°", color: "#ec7a0c" }]],
        sides: [["BC", "a ≈ " + f(a)], ["AC", "b ≈ " + f(b)], ["AB", "c ≈ " + f(c)]] });
    }
    function err(t) { out.innerHTML = '<span class="bad">' + t + "</span>"; pic.innerHTML = ""; }
    build();
    return h("div", { class: "solver" }, tabs, h("div", { class: "split" }, h("div", { class: "sliders" }, form, out), pic));
  }

  App.register({
    id: "solve", num: 8, color: "var(--orange)", tasks: 8,
    title: "Решение треугольников", subtitle: "Три типа задач и измерения на местности",
    render: function (root) {
      var s0 = UI.section("Что значит «решить треугольник»", "Найти все его стороны и углы по трём известным элементам. Типов задач всего три.");
      s0.appendChild(K.cheat([
        ["Две стороны и угол между ними", "Теорема косинусов → третья сторона. Потом угол по трём сторонам, третий угол — из суммы 180°"],
        ["Сторона и два угла", "Третий угол из суммы 180°. Стороны — по теореме синусов"],
        ["Три стороны", "Два угла по теореме косинусов, третий — из суммы 180°"]
      ]));
      s0.appendChild(UI.callout("warn", "<p><b>Три угла — не хватает.</b> Подобные треугольники имеют одинаковые углы и разные размеры. Нужна хотя бы одна сторона.</p>"));
      s0.appendChild(solver());
      root.appendChild(s0);

      var s1 = UI.section("Измерительные работы", "Так измеряют то, до чего не дотянуться рулеткой: высоту башни, ширину реки, расстояние до корабля.");
      s1.appendChild(h("div", { class: "split split--even" },
        h("div", { class: "card-lite" },
          h("div", { html: K.fig({ w: 300, h: 200, pts: { A: [0, 0], B: [6, 0], C: [6, 4.2] }, poly: ["ABC"], right: ["ABC"],
            arcs: [["BAC", { label: "α", color: "#7a55f0", fill: true, r: 30 }]], sides: [["AB", "d"], ["BC", "h ?", { color: "#e23468" }]] }) }),
          UI.theory("<p><b>Высота предмета.</b> Отходим от башни на расстояние d и измеряем угол α, под которым видна вершина. Тогда <span class=\"m\">h = d · tg α</span>.</p>")),
        h("div", { class: "card-lite" },
          h("div", { html: K.fig({ w: 300, h: 200, pts: { A: [0, 0], B: [6, 0], C: [2.4, 3.6] }, poly: ["ABC"],
            arcs: [["BAC", { label: "α", color: "#7a55f0", r: 26 }], ["ABC", { label: "β", color: "#7a55f0", r: 26 }]], sides: [["AB", "известно"]] }) }),
          UI.theory("<p><b>Расстояние до недоступной точки C.</b> На своём берегу отмеряем базу AB и измеряем углы α и β. Угол C = 180° − α − β, а AC находим по теореме синусов.</p>"))));
      s1.appendChild(UI.callout("tip", "<p>Для «некрасивых» углов значения берут из таблицы или с калькулятора: <span class=\"m\">sin 35° ≈ 0,57</span>, <span class=\"m\">tg 35° ≈ 0,70</span>. В задачах ниже нужное значение дано в условии.</p>"));
      root.appendChild(s1);

      var s2 = UI.section("Задачи по теме");
      s2.appendChild(K.tasks([
        UI.task({ id: "solve:t1", level: 1, xp: 10, kind: "number", q: "<p>Две стороны треугольника 8 и 5, угол между ними 60°. Найди третью сторону.</p>", answer: 7,
          hints: ["Теорема косинусов."], solution: "c² = 64 + 25 − 2 · 8 · 5 · ½ = 49, c = 7." }),
        UI.task({ id: "solve:t2", level: 2, xp: 15, kind: "number", q: "<p>В треугольнике ABC: BC = 10, угол B = 45°, угол C = 105°. Найди AC.</p>",
          check: K.exact(10 * R2, { example: "10√2" }), placeholder: "например, 10√2",
          hints: ["Угол A = 180° − 45° − 105°.", "AC / sin B = BC / sin A."], solution: "A = 30°. AC = BC · sin B / sin A = 10 · (√2/2) / ½ = 10√2." }),
        UI.task({ id: "solve:t3", level: 2, xp: 15, kind: "number", q: "<p>Стороны треугольника 7, 8 и 13. Найди его наибольший угол (в градусах).</p>", answer: 120,
          hints: ["Напротив стороны 13.", "cos α = (49 + 64 − 169) / (2 · 7 · 8)."], solution: "cos α = −56/112 = −½, α = 120°." }),
        UI.task({ id: "solve:t4", level: 1, xp: 10, kind: "number", badge: "Измерения", q: "<p>Отойдя от дерева на 30 м, мальчик увидел его вершину под углом 35° к горизонту. Найди высоту дерева в метрах, если <span class=\"m\">tg 35° ≈ 0,7</span>. Рост мальчика не учитывай.</p>", answer: 21,
          hints: ["h = d · tg α."], solution: "h = 30 · 0,7 = 21 м." }),
        UI.task({ id: "solve:t5", level: 1, xp: 10, kind: "number", badge: "Измерения", q: "<p>Лестницу длиной 5 м приставили к стене под углом 60° к земле. На каком расстоянии от стены (в метрах) стоит нижний конец лестницы?</p>", answer: 2.5,
          hints: ["Расстояние до стены — прилежащий к углу 60° катет."], solution: "x = 5 · cos 60° = 2,5 м." }),
        UI.task({ id: "solve:t6", level: 1, xp: 10, kind: "number", badge: "Измерения", q: "<p>Самолёт набирает высоту под углом 30° к горизонту. Какую высоту (в км) он наберёт, пролетев 8 км по прямой?</p>", answer: 4,
          hints: ["Высота — катет напротив угла 30°."], solution: "h = 8 · sin 30° = 4 км." }),
        UI.task({ id: "solve:t7", level: 3, xp: 20, kind: "number", badge: "Измерения", q: "<p>Чтобы найти расстояние от точки B до дерева C на другом берегу, отмерили отрезок AB = 100 м и измерили углы: ∠A = 30°, ∠B = 105°. Найди BC в метрах.</p>",
          check: K.exact(50 * R2, { example: "50√2" }), placeholder: "например, 50√2",
          hints: ["∠C = 180° − 30° − 105° = 45°.", "BC / sin A = AB / sin C."], solution: "BC = 100 · sin 30° / sin 45° = 50 / (√2/2) = 50√2 ≈ 70,7 м." }),
        UI.task({ id: "solve:t8", level: 1, xp: 10, kind: "choice", q: "<p>По каким данным треугольник <b>нельзя</b> найти однозначно?</p>",
          options: ["три стороны", "две стороны и угол между ними", "сторона и два прилежащих угла", "три угла"], answer: 3,
          hints: ["Вспомни подобные треугольники."], solution: "Три угла задают только форму: подобных треугольников с такими углами бесконечно много." })
      ]));
      root.appendChild(s2);
    }
  });
})();
