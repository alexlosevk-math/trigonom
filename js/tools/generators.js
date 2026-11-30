/* Бесконечные тренажёры: «Прямоугольный треугольник» и «Тангенс по клеткам» (задание 18 ОГЭ). */
(function () {
  "use strict";
  var h = UI.h, DEG = Math.PI / 180;
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function frac(p, q) { var g = gcd(p, q); p /= g; q /= g; if (q < 0) { p = -p; q = -q; } return q === 1 ? String(p).replace("-", "−") : String(p).replace("-", "−") + "/" + q; }
  function dec(v) { return UI.fmt(v, 4); }

  /* Общий каркас карточки тренажёра: generate() → { q (html), check(v), solution, hint } */
  function trainer(root, o) {
    var card = h("div", { class: "task trainer" }), cur, tries, hinted;
    var stat = h("div", { class: "stats" });
    function upd() {
      stat.innerHTML = '<div class="stat">Решено: <b>' + (App.flag(o.key + "Done") || 0) + '</b></div><div class="stat">С первой попытки: <b>' + (App.flag(o.key + "Clean") || 0) + "</b></div>";
    }
    function next() {
      cur = o.generate(); tries = 0; hinted = false;
      card.innerHTML = "";
      card.classList.remove("is-solved");
      var input = h("input", { class: "task__input", type: "text", autocomplete: "off", spellcheck: "false", placeholder: cur.placeholder || "ответ",
        onkeydown: function (e) { if (e.key === "Enter") submit(); } });
      var fb = h("div", { class: "task__fb" }), extra = h("div", { class: "task__hints" });
      var nextBtn = h("button", { class: "btn btn--primary", text: "Следующая →", style: "display:none", onclick: next });
      var tools = h("div", { class: "task__tools" },
        h("button", { class: "btn btn--ghost btn--sm", text: "💡 Подсказка", onclick: function (e) { hinted = true; extra.appendChild(h("div", { class: "hint", html: cur.hint })); e.target.remove(); } }),
        h("button", { class: "btn btn--ghost btn--sm", text: "👀 Показать решение", onclick: function (e) {
          hinted = true; extra.appendChild(h("div", { class: "task__solution", html: "<b>Решение.</b> " + cur.solution })); e.target.remove(); nextBtn.style.display = ""; } }),
        nextBtn);
      function submit() {
        var r = cur.check(input.value);
        if (r === true) {
          var first = tries === 0 && !hinted;
          fb.innerHTML = '<span class="ok">' + (first ? "С первой попытки! 🔥" : "Верно!") + "</span>";
          card.classList.add("is-solved");
          App.count(o.key + "Done"); if (first) App.count(o.key + "Clean");
          App.addXp(first ? 4 : 2);
          upd();
          nextBtn.style.display = ""; nextBtn.focus();
        } else {
          tries++;
          card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
          fb.innerHTML = '<span class="bad">' + (typeof r === "string" ? r : "Не то. Попробуй ещё") + "</span>";
        }
      }
      card.appendChild(h("div", { class: "task__head" }, h("span", { class: "task__badge", text: o.badge }), h("span", { class: "task__xp", text: "+4 XP" })));
      card.appendChild(h("div", { class: "task__q", html: cur.q }));
      card.appendChild(h("div", { class: "task__row" }, input, h("button", { class: "btn btn--primary", text: "Проверить", onclick: submit })));
      card.appendChild(fb); card.appendChild(extra); card.appendChild(tools);
      setTimeout(function () { input.focus({ preventScroll: true }); }, 30);
    }
    root.appendChild(h("div", { class: "block" }, stat, card));
    upd(); next();
  }

  function numCheck(want) {
    return function (v) {
      var n = UI.parseNumber(v);
      if (isNaN(n)) return "Нужно число: 0,6 или 3/5";
      return Math.abs(n - want) < 1e-6;
    };
  }

  /* ---------- прямоугольный треугольник ---------- */
  var TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
  var NAMES = ["ABC", "MNK", "PQR", "DEF", "KLM", "STU"];
  function genRight() {
    var t = UI.pick(TRIPLES), k = t[2] <= 13 ? ri(1, 3) : 1;
    var L = UI.pick(NAMES).split(""), X = L[0], Y = L[1], Z = L[2];   // Z — прямой угол
    var p = t[0] * k, q = t[1] * k, r = t[2] * k;
    if (Math.random() < 0.5) { var tmp = p; p = q; q = tmp; }
    // X — острый угол у катета ZX длиной q, напротив — катет ZY длиной p
    var pts = {}; pts[X] = [0, 0]; pts[Z] = [q, 0]; pts[Y] = [q, p];
    var rot = UI.pick([0, 90, 180, 270]) * DEG, flip = Math.random() < 0.5;
    Object.keys(pts).forEach(function (n) {
      var v = pts[n], x = flip ? -v[0] : v[0], y = v[1];
      pts[n] = [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)];
    });
    var kind = ri(0, 5), angle = Math.random() < 0.5 ? X : Y;
    var opp = angle === X ? p : q, adj = angle === X ? q : p, oppN = angle === X ? Z + Y : Z + X, adjN = angle === X ? Z + X : Z + Y;
    var sides = [[X + Y, String(r)], [Z + X, String(q)], [Z + Y, String(p)]];
    var fn, want, q1, sol, hint, given = sides;
    if (kind <= 2) {
      fn = ["sin", "cos", "tg"][kind];
      want = kind === 0 ? opp / r : kind === 1 ? adj / r : opp / adj;
      q1 = "Угол " + Z + " прямой. Найди <span class=\"m\">" + fn + " " + angle + "</span>.";
      var num = kind === 0 ? opp : kind === 1 ? adj : opp, den = kind === 2 ? adj : r;
      hint = kind === 0 ? "Синус — противолежащий катет делить на гипотенузу." : kind === 1 ? "Косинус — прилежащий катет делить на гипотенузу." : "Тангенс — противолежащий катет делить на прилежащий.";
      sol = (kind === 0 ? "Противолежащий катет " + oppN + " = " + opp + ", гипотенуза " + X + Y + " = " + r : kind === 1 ? "Прилежащий катет " + adjN + " = " + adj + ", гипотенуза " + X + Y + " = " + r : "Противолежащий " + oppN + " = " + opp + ", прилежащий " + adjN + " = " + adj) +
        ". " + fn + " " + angle + " = " + num + "/" + den + " = " + frac(num, den) + (Math.abs(want * 10000 - Math.round(want * 10000)) < 1e-6 ? " = " + dec(want) : "") + ".";
    } else if (kind === 3) {
      want = opp; given = [[X + Y, String(r)]];
      q1 = "Угол " + Z + " прямой, " + X + Y + " = " + r + ", <span class=\"m\">sin " + angle + " = " + frac(opp, r) + "</span>. Найди " + oppN + ".";
      hint = oppN + " — противолежащий катет для угла " + angle + ". Противолежащий = гипотенуза · синус.";
      sol = oppN + " = " + r + " · " + frac(opp, r) + " = " + opp + ".";
    } else if (kind === 4) {
      want = r; given = [[adjN, String(adj)]];
      q1 = "Угол " + Z + " прямой, " + adjN + " = " + adj + ", <span class=\"m\">cos " + angle + " = " + frac(adj, r) + "</span>. Найди " + X + Y + ".";
      hint = "cos " + angle + " = " + adjN + " / " + X + Y + ".";
      sol = X + Y + " = " + adjN + " / cos " + angle + " = " + adj + " : " + frac(adj, r) + " = " + r + ".";
    } else {
      want = adj; given = [[oppN, String(opp)]];
      q1 = "Угол " + Z + " прямой, " + oppN + " = " + opp + ", <span class=\"m\">tg " + angle + " = " + frac(opp, adj) + "</span>. Найди " + adjN + ".";
      hint = "tg " + angle + " = " + oppN + " / " + adjN + ".";
      sol = adjN + " = " + oppN + " / tg " + angle + " = " + opp + " : " + frac(opp, adj) + " = " + adj + ".";
    }
    var arcs = [[(angle === X ? Y + X + Z : X + Y + Z), { color: "#7a55f0", fill: true }]];
    return {
      q: "<p>" + q1 + "</p>" + K.fig({ w: 320, h: 230, pts: pts, poly: [X + Z + Y], right: [X + Z + Y], arcs: arcs, sides: given }),
      check: numCheck(want), hint: hint, solution: sol, placeholder: "число или дробь: 0,6 или 3/5"
    };
  }

  /* ---------- тангенс по клеткам ---------- */
  function genGrid() {
    var A, B, cross, dot, tg, tries = 0, level = Math.random();
    do {
      tries++;
      if (level < 0.4) {               // одна сторона по сетке
        var len = ri(2, 5);
        A = UI.pick([[len, 0], [0, len], [-len, 0], [0, -len]]);
        B = [ri(-4, 4), ri(-4, 4)];
      } else { A = [ri(-4, 5), ri(-4, 4)]; B = [ri(-4, 5), ri(-4, 4)]; }
      cross = A[0] * B[1] - A[1] * B[0]; dot = A[0] * B[0] + A[1] * B[1];
      tg = dot === 0 ? NaN : Math.abs(cross) / dot;
    } while ((isNaN(tg) || cross === 0 || Math.abs(tg) > 8 || !Number.isInteger(Math.abs(tg) * 4) ||
      Math.hypot(A[0], A[1]) < 2 || Math.hypot(B[0], B[1]) < 2 || Math.hypot(A[0] - B[0], A[1] - B[1]) < 2) && tries < 500);
    var c = Math.abs(cross);
    var sol = "Удобный способ — через координаты векторов OA(" + A.join("; ") + ") и OB(" + B.join("; ") + "): " +
      "«косое» произведение |x₁y₂ − x₂y₁| = " + c + " — это удвоенная площадь треугольника OAB, она пропорциональна синусу; " +
      "скалярное x₁x₂ + y₁y₂ = " + dot + " пропорционально косинусу. tg = " + c + " / " + dot + " = " + UI.fmt(tg, 2) + "." +
      (dot < 0 ? " Угол тупой, поэтому тангенс отрицательный." : "") +
      " На экзамене можно иначе: дострой прямоугольный треугольник по клеткам или найди стороны по теореме Пифагора и угол — по теореме косинусов.";
    return {
      q: "<p>Найди тангенс угла AOB.</p>" + K.fig({ w: 300, h: 240, grid: true, pts: { O: [0, 0], A: A, B: B },
        segs: [["O", "A", { width: 2.6 }], ["O", "B", { width: 2.6 }]], arcs: [["AOB", { color: "#e23468", r: 18 }]], dots: ["O", "A", "B"] }, "figbox--grid"),
      check: numCheck(tg), placeholder: "число: 2, 0,75, −1",
      hint: (A[0] === 0 || A[1] === 0) ? "Сторона OA идёт по линии сетки. Опусти из B перпендикуляр на прямую OA и посчитай клетки." :
        "Найди OA², OB², AB² по теореме Пифагора, потом cos угла O по теореме косинусов. Или дели угол на два с помощью линии сетки через O.",
      solution: sol
    };
  }

  App.tool({ id: "rightgen", order: 1, icon: "📐", color: "var(--yellow)", title: "Прямоугольный треугольник", subtitle: "Бесконечные задачи: синус, косинус, тангенс и стороны",
    render: function (root) {
      root.appendChild(UI.callout("tip", "<p>Треугольник каждый раз новый: другие буквы, другой поворот, другие числа. Ответ — число или дробь. С первой попытки и без подсказки — +4 XP.</p>"));
      trainer(root, { key: "right", badge: "Прямоугольный треугольник", generate: genRight });
    },
    report: function () { var d = App.flag("rightDone"); return d ? "решено " + d + ", с первой попытки " + (App.flag("rightClean") || 0) : ""; }
  });

  App.tool({ id: "gridtan", order: 2, icon: "▦", color: "var(--cyan)", title: "Тангенс по клеткам", subtitle: "Задание 18 ОГЭ: бесконечные углы на клетчатой бумаге",
    render: function (root) {
      root.appendChild(UI.callout("tip", "<p>Угол на клетчатой бумаге, найти его тангенс. Иногда угол тупой — тогда ответ отрицательный. Ответы — целые числа или «красивые» дроби: 0,5, 0,75, 1,25.</p>"));
      trainer(root, { key: "grid", badge: "Задание 18", generate: genGrid });
    },
    report: function () { var d = App.flag("gridDone"); return d ? "решено " + d + ", с первой попытки " + (App.flag("gridClean") || 0) : ""; }
  });
})();
