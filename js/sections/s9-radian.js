/* Блок 9 (бонус). Радианная мера и вся единичная окружность — заглядываем в алгебру. */
(function () {
  "use strict";
  var h = UI.h, DEG = Math.PI / 180;

  /* Красивая запись радиан: 135 → 3π/4 */
  function rad(a) {
    if (a === 0) return "0";
    function gcd(x, y) { return y ? gcd(y, x % y) : x; }
    var g = gcd(a, 180), n = a / g, d = 180 / g;
    return (n === 1 ? "" : n) + "π" + (d === 1 ? "" : "/" + d);
  }

  function fullCircle() {
    var W = 360, H = 360, O = [180, 180], R = 140, ang = 210;
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("class", "geo geo--board");
    var read = h("div", { class: "readout" });
    function P(a) { return [O[0] + R * Math.cos(a * DEG), O[1] - R * Math.sin(a * DEG)]; }
    function draw() {
      var M = P(ang), out = "";
      ["I", "II", "III", "IV"].forEach(function (q, i) {
        var a = 45 + 90 * i, p = [O[0] + 95 * Math.cos(a * DEG), O[1] - 95 * Math.sin(a * DEG)];
        out += Geo.text(p, q, { color: "#c3c6d4", size: 22, italic: false, weight: 800 });
      });
      out += '<path d="M10 ' + O[1] + "H" + (W - 10) + "M" + O[0] + " " + (H - 10) + "V10" + '" stroke="rgba(29, 32, 51, .5)" stroke-width="1.5"/>';
      out += '<circle cx="' + O[0] + '" cy="' + O[1] + '" r="' + R + '" fill="none" stroke="#d18f00" stroke-width="3"/>';
      if (ang > 0) {
        var big = ang > 180 ? 1 : 0, e = [O[0] + 34 * Math.cos(ang * DEG), O[1] - 34 * Math.sin(ang * DEG)];
        out += ang >= 360 ? '<circle cx="' + O[0] + '" cy="' + O[1] + '" r="34" fill="none" stroke="#7a55f0" stroke-width="2.5"/>' :
          '<path d="M' + (O[0] + 34) + " " + O[1] + "A34 34 0 " + big + " 0 " + e[0] + " " + e[1] + '" fill="none" stroke="#7a55f0" stroke-width="2.5"/>';
      }
      out += Geo.line(M, [M[0], O[1]], { color: "#e23468", width: 1.5, dash: true }) + Geo.line(M, [O[0], M[1]], { color: "#0a8bd0", width: 1.5, dash: true });
      out += Geo.line(O, [M[0], O[1]], { color: "#0a8bd0", width: 6 }) + Geo.line(O, [O[0], M[1]], { color: "#e23468", width: 6 });
      out += Geo.line(O, M, { width: 2.5 });
      out += '<circle cx="' + M[0] + '" cy="' + M[1] + '" r="11" fill="#1d2033" stroke="#fff" stroke-width="3"/>';
      svg.innerHTML = out;
      var s = K.sin(ang), c = K.cos(ang), t = K.tg(ang);
      var q = ang % 90 === 0 ? "на оси" : ["I", "II", "III", "IV"][Math.floor(ang / 90) % 4] + " четверть";
      read.innerHTML = "<div>угол<b>" + ang + "° = " + rad(ang) + "</b></div><div>где<b>" + q + "</b></div>" +
        '<div><span class="hl-c">cos</span><b>' + Geo.nice(c) + '</b></div><div><span class="hl-p">sin</span><b>' + Geo.nice(s) + "</b></div>" +
        "<div>tg<b>" + (isNaN(t) ? "нет" : Geo.nice(t)) + "</b></div>";
    }
    Geo.drag(svg, function () { return [P(ang)]; }, function (_, x, y) {
      var a = Math.atan2(O[1] - y, x - O[0]) / DEG;
      if (a < 0) a += 360;
      a = Math.round(a / 5) * 5 % 360;
      [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330].forEach(function (n) { if (Math.abs(a - n) <= 3) a = n; });
      if (a !== ang) { ang = a; draw(); }
    });
    draw();
    return h("div", { class: "split" }, h("div", { class: "sliders" }, read,
      UI.callout("fun", "<p>Тащи точку по всей окружности. Посмотри на знаки: в I четверти всё плюс, во II плюс только синус, в III — только тангенс, в IV — только косинус.</p>")),
      h("div", { class: "figbox figbox--board figbox--square" }, svg));
  }

  App.register({
    id: "radian", num: 9, color: "var(--purple)", tasks: 8,
    title: "Бонус: радианы и вся окружность", subtitle: "Взгляд в 10 класс: угол больше 180° и мера в π",
    render: function (root) {
      var s0 = UI.section("Для кого этот блок");
      s0.appendChild(UI.callout("warn", "<p><b>На ОГЭ этого нет.</b> В учебниках геометрии 9 класса углы берут только от 0° до 180°. Радианы и полная окружность есть в части учебников алгебры (например, в профильных классах), а у всех — в 10 классе. Если в твоей программе такого нет, блок можно пропустить или пройти ради интереса.</p>"));
      root.appendChild(s0);

      var s1 = UI.section("Радиан");
      s1.appendChild(h("div", { class: "split split--even" },
        UI.theory("<p><b>1 радиан</b> — центральный угол, который опирается на дугу длиной в радиус. Половина окружности длиной πR вмещает π таких дуг, поэтому</p>" +
          "<div class=\"formula-bar\"><span class=\"m\">180° = π рад</span></div>" +
          "<p>Перевод: <span class=\"m\">α рад = α · 180° / π</span>, <span class=\"m\">α° = α · π / 180</span> рад. Один радиан ≈ 57,3°.</p>"),
        K.cheat([["30° = π/6", ""], ["45° = π/4", ""], ["60° = π/3", ""], ["90° = π/2", ""], ["180° = π", ""], ["360° = 2π", ""]])));
      root.appendChild(s1);

      var s2 = UI.section("Поворот на любой угол", "Определение то же, что для полуокружности, только точка ходит по всей окружности.");
      s2.appendChild(fullCircle());
      s2.appendChild(K.cheat([
        ["sin(−α) = −sin α", "Поворот по часовой стрелке отражает точку относительно оси x"],
        ["cos(−α) = cos α", "x при этом не меняется"],
        ["α + 360°", "Полный оборот возвращает точку на место: синус и косинус те же"]
      ]));
      root.appendChild(s2);

      var s3 = UI.section("Задачи по теме");
      s3.appendChild(K.tasks([
        UI.task({ id: "radian:t1", level: 1, xp: 10, kind: "number", q: "<p>Переведи 60° в радианы. Число π пиши как pi или π.</p>", answer: Math.PI / 3, placeholder: "например, π/4",
          hints: ["60° — это треть от 180°."], solution: "60 · π / 180 = π/3." }),
        UI.task({ id: "radian:t2", level: 1, xp: 10, kind: "number", q: "<p>Переведи <span class=\"m\">3π/4</span> в градусы.</p>", answer: 135,
          hints: ["Подставь π = 180°."], solution: "3 · 180° / 4 = 135°." }),
        UI.task({ id: "radian:t3", level: 1, xp: 10, kind: "number", q: "<p>Найди <span class=\"m\">sin 270°</span>.</p>", answer: -1,
          hints: ["Где точка при повороте на 270°?"], solution: "Точка (0; −1), sin 270° = −1." }),
        UI.task({ id: "radian:t4", level: 2, xp: 15, kind: "number", q: "<p>Найди <span class=\"m\">cos 210°</span>.</p>", check: K.exact(-Math.sqrt(3) / 2, { example: "−√3/2" }), placeholder: "например, −√3/2",
          hints: ["210° = 180° + 30°: точка в III четверти, x < 0."], solution: "cos 210° = −cos 30° = −√3/2." }),
        UI.task({ id: "radian:t5", level: 1, xp: 10, kind: "choice", q: "<p>Какой знак у <span class=\"m\">sin 200°</span>?</p>", options: ["плюс", "минус", "ноль"], answer: 1,
          hints: ["200° — III четверть, точка ниже оси x."], solution: "Точка ниже оси x, синус отрицательный." }),
        UI.task({ id: "radian:t6", level: 2, xp: 15, kind: "number", q: "<p>Найди <span class=\"m\">sin(−30°) + cos(−60°)</span>.</p>", answer: 0,
          hints: ["sin(−α) = −sin α, cos(−α) = cos α."], solution: "−½ + ½ = 0." }),
        UI.task({ id: "radian:t7", level: 2, xp: 15, kind: "number", q: "<p>Найди <span class=\"m\">cos 420°</span>.</p>", answer: 0.5,
          hints: ["420° = 360° + 60°."], solution: "Полный оборот ничего не меняет: cos 420° = cos 60° = ½." }),
        UI.task({ id: "radian:t8", level: 2, xp: 15, kind: "number", q: "<p>Найди <span class=\"m\">tg(π/3) · cos(π/6)</span>.</p>", answer: 1.5,
          hints: ["π/3 = 60°, π/6 = 30°."], solution: "√3 · √3/2 = 3/2 = 1,5." })
      ]));
      root.appendChild(s3);
    }
  });
})();
