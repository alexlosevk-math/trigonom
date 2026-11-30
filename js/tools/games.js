/* Игры и лаборатория: «Таблица на скорость», «Блиц», «Лаборатория треугольника». */
(function () {
  "use strict";
  var h = UI.h, DEG = Math.PI / 180;
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function coin() { return Math.random() < 0.5; }
  var ANG = [0, 30, 45, 60, 90, 120, 135, 150, 180];
  var FN = { sin: K.sin, cos: K.cos, tg: K.tg };
  var VALUES = ["0", "1/2", "√2/2", "√3/2", "1", "−1/2", "−√2/2", "−√3/2", "−1", "√3", "√3/3", "−√3", "−√3/3", "не существует"];
  function show(v) { return isNaN(v) ? "не существует" : Geo.nice(v); }

  /* ---------- Таблица на скорость ---------- */
  function speed(root) {
    var N = 15, i, wrong, t0, timer, cur, best = App.flag("speedBest");
    var screen = h("div", { class: "blitz" });
    root.appendChild(screen);
    function intro() {
      screen.innerHTML = "";
      screen.appendChild(h("div", { class: "blitz__card" },
        h("div", { style: "font-size:48px", text: "⏱" }),
        h("div", { html: "<b>" + N + " значений на время.</b> sin, cos и tg углов 0°, 30°, 45°, 60°, 90°, 120°, 135°, 150°, 180°." }),
        h("div", { class: "muted", style: "font-size:16px", text: "Каждая ошибка добавляет 3 секунды штрафа." }),
        best ? h("div", { class: "muted", style: "font-size:16px", text: "Твой рекорд: " + UI.fmt(best, 1) + " с" } ) : null));
      screen.appendChild(h("button", { class: "btn btn--primary", style: "padding:18px;font-size:20px", text: "Старт", onclick: start }));
    }
    var card, opts, top, clock;
    function start() {
      i = 0; wrong = []; t0 = Date.now();
      screen.innerHTML = "";
      top = h("span"); clock = h("span", { style: "color:var(--yellow)" });
      card = h("div", { class: "blitz__card" }); opts = h("div", { class: "options options--grid speed__opts" });
      screen.appendChild(h("div", { class: "blitz__top" }, top, clock));
      screen.appendChild(card); screen.appendChild(opts);
      clearInterval(timer);
      timer = setInterval(function () { clock.textContent = UI.fmt((Date.now() - t0) / 1000 + wrong.length * 3, 1) + " с"; }, 100);
      next();
    }
    function next() {
      if (i >= N) return finish();
      var fn = UI.pick(["sin", "cos", "tg", "sin", "cos"]), a = UI.pick(ANG), v = FN[fn](a);
      cur = { fn: fn, a: a, ans: show(v) };
      top.textContent = (i + 1) + " / " + N;
      card.className = "blitz__card";
      card.innerHTML = '<div class="speed__q"><span class="m">' + fn + " " + a + "°</span></div>";
      var pool = UI.shuffle(VALUES.filter(function (x) { return x !== cur.ans; })).slice(0, 5).concat([cur.ans]);
      opts.innerHTML = "";
      UI.shuffle(pool).forEach(function (val) {
        opts.appendChild(h("button", { class: "option", html: '<span class="m">' + val + "</span>", onclick: function (e) {
          if (val === cur.ans) { i++; card.classList.add("is-ok"); setTimeout(next, 180); }
          else { wrong.push(cur.fn + " " + cur.a + "° = " + cur.ans); e.currentTarget.classList.add("is-wrong"); card.classList.add("is-bad"); }
        } }));
      });
    }
    function finish() {
      clearInterval(timer); timer = 0;
      var time = (Date.now() - t0) / 1000 + wrong.length * 3, record = !best || time < best;
      if (record) { best = time; App.flag("speedBest", Math.round(time * 10) / 10); }
      App.count("speedRuns");
      screen.innerHTML = "";
      screen.appendChild(h("div", { class: "blitz__card" },
        h("div", { style: "font-size:48px", text: time < 30 ? "🏆" : time < 50 ? "🔥" : "💪" }),
        h("div", { html: "Время: <b>" + UI.fmt(time, 1) + " с</b>" + (wrong.length ? " (ошибок: " + wrong.length + ")" : " без ошибок!") + (record ? " — новый рекорд!" : " · рекорд " + UI.fmt(best, 1) + " с") })));
      App.addXp(wrong.length ? 5 : 15, "таблица на скорость");
      if (record) UI.confetti(screen);
      if (wrong.length) screen.appendChild(h("div", { class: "callout", style: "text-align:left" }, h("p", { html: "<b>Повтори:</b> " + wrong.join(" · ") })));
      screen.appendChild(h("button", { class: "btn btn--primary", style: "padding:18px;font-size:20px", text: "Ещё раз", onclick: start }));
    }
    intro();
    return function () { clearInterval(timer); };
  }

  /* ---------- Блиц: верно / неверно ---------- */
  var GEN = [
    function () {
      var fn = UI.pick(["sin", "cos", "tg"]), a = UI.pick([30, 45, 60, 120, 135, 150]), v = FN[fn](a), lie = coin();
      var shown = lie ? UI.pick(VALUES.filter(function (x) { return x !== show(v) && x !== "не существует"; })) : show(v);
      return { html: '<span class="m">' + fn + " " + a + "° = " + shown + "</span>", truth: !lie, why: fn + " " + a + "° = " + show(v) + "." };
    },
    function () {
      var a = ri(91, 179), fn = UI.pick(["sin", "cos", "tg"]), claim = coin();
      var pos = fn === "sin";
      return { html: '<span class="m">' + fn + " " + a + "°</span> " + (claim ? "> 0" : "< 0"), truth: pos === claim,
        why: "Угол " + a + "° тупой: синус положительный, косинус и тангенс отрицательные." };
    },
    function () {
      var a = ri(5, 85), kind = ri(0, 2), lie = coin(), L, R, ok;
      if (kind === 0) { L = "sin " + (180 - a) + "°"; R = lie ? "−sin " + a + "°" : "sin " + a + "°"; ok = !lie; }
      else if (kind === 1) { L = "cos " + (180 - a) + "°"; R = lie ? "cos " + a + "°" : "−cos " + a + "°"; ok = !lie; }
      else { L = "sin " + a + "°"; R = lie ? "sin " + (90 - a) + "°" : "cos " + (90 - a) + "°"; ok = !lie || a === 45; }
      return { html: '<span class="m">' + L + " = " + R + "</span>", truth: ok,
        why: kind === 0 ? "sin(180° − α) = sin α." : kind === 1 ? "cos(180° − α) = −cos α." : "sin α = cos(90° − α)." };
    },
    function () {
      var t = UI.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]), fn = UI.pick(["sin", "cos", "tg"]), lie = coin();
      var right = fn === "sin" ? t[0] + "/" + t[2] : fn === "cos" ? t[1] + "/" + t[2] : t[0] + "/" + t[1];
      var wrongs = fn === "sin" ? [t[1] + "/" + t[2], t[2] + "/" + t[0]] : fn === "cos" ? [t[0] + "/" + t[2], t[2] + "/" + t[1]] : [t[1] + "/" + t[0], t[0] + "/" + t[2]];
      return { mini: t, html: "Катеты " + t[0] + " и " + t[1] + ", угол α лежит напротив катета " + t[0] + ". Тогда <span class=\"m\">" + fn + " α = " + (lie ? UI.pick(wrongs) : right) + "</span>",
        truth: !lie, why: fn + " α = " + right + "." };
    },
    function () {
      var s = UI.pick([[2, 3, 4], [3, 4, 5], [4, 5, 6], [5, 6, 8], [6, 8, 10], [5, 7, 9], [7, 8, 9], [2, 4, 5]]), names = ["остроугольный", "прямоугольный", "тупоугольный"];
      var d = s[0] * s[0] + s[1] * s[1] - s[2] * s[2], k = d > 0 ? 0 : d === 0 ? 1 : 2, claim = coin() ? k : UI.pick([0, 1, 2].filter(function (x) { return x !== k; }));
      return { html: "Треугольник со сторонами " + s.join(", ") + " — " + names[claim], truth: claim === k,
        why: s[2] + "² = " + s[2] * s[2] + ", " + s[0] + "² + " + s[1] + "² = " + (s[0] * s[0] + s[1] * s[1]) + " → " + names[k] + "." };
    },
    function () {
      var list = [
        ["sin² α + cos² α = 1 для любого угла α", true, "Основное тождество."],
        ["tg α · ctg α = 1", true, "Тангенс и котангенс — взаимно обратные."],
        ["sin α может быть равен 1,2", false, "|sin α| ≤ 1."],
        ["tg 90° = 0", false, "tg 90° не существует: cos 90° = 0."],
        ["S треугольника = a · b · sin C", false, "Нужна половина: S = ½ab sin C."],
        ["a / sin A = R", false, "a / sin A = 2R — диаметр, а не радиус."],
        ["c² = a² + b² + 2ab cos C", false, "В теореме косинусов минус: c² = a² + b² − 2ab cos C."],
        ["Если cos C < 0, угол C тупой", true, "Косинус отрицателен только у тупых углов."],
        ["Напротив большей стороны лежит больший угол", true, "Следует из теоремы синусов."],
        ["1 + tg² α = 1 / sin² α", false, "1 + tg² α = 1 / cos² α."],
        ["Площадь ромба равна a² · sin α", true, "Ромб — параллелограмм с равными сторонами."],
        ["cos 0° = 0", false, "cos 0° = 1: точка (1; 0)."]
      ], it = UI.pick(list);
      return { html: it[0], truth: it[1], why: it[2] };
    }
  ];

  function blitz(root) {
    var DURATION = 60, timer = 0, left, score, streak, best = App.flag("blitzBest") || 0, cur, busy = false, mistakes;
    var screen = h("div", { class: "blitz" });
    root.appendChild(screen);
    function intro() {
      screen.innerHTML = "";
      screen.appendChild(h("div", { class: "blitz__card" },
        h("div", { style: "font-size:48px", text: "⚡" }),
        h("div", { html: "<b>60 секунд.</b> Утверждения про синусы, косинусы и треугольники. Верно или неверно?" }),
        h("div", { class: "muted", style: "font-size:16px", html: "Клавиши: <span class=\"kbd\">←</span> неверно, <span class=\"kbd\">→</span> верно. Три верных подряд — комбо ×2." }),
        best ? h("div", { class: "muted", style: "font-size:16px", text: "Твой рекорд: " + best }) : null));
      screen.appendChild(h("button", { class: "btn btn--primary", style: "padding:18px;font-size:20px", text: "Погнали!", onclick: start }));
    }
    var card, timeBar, scoreEl, streakEl, whyEl;
    function start() {
      left = DURATION; score = 0; streak = 0; mistakes = [];
      screen.innerHTML = "";
      scoreEl = h("span"); streakEl = h("span", { style: "color:var(--yellow)" });
      timeBar = h("span", { style: "width:100%" });
      card = h("div", { class: "blitz__card" });
      whyEl = h("div", { class: "muted", style: "min-height:1.6em;font-size:15px" });
      screen.appendChild(h("div", { class: "blitz__top" }, scoreEl, streakEl));
      screen.appendChild(h("div", { class: "blitz__time" }, timeBar));
      screen.appendChild(card);
      screen.appendChild(h("div", { class: "blitz__btns" },
        h("button", { class: "btn btn--no", text: "← Неверно", onclick: function () { answer(false); } }),
        h("button", { class: "btn btn--yes", text: "Верно →", onclick: function () { answer(true); } })));
      screen.appendChild(whyEl);
      var t0 = Date.now();
      clearInterval(timer);
      timer = setInterval(function () {
        left = DURATION - (Date.now() - t0) / 1000;
        timeBar.style.width = Math.max(0, left / DURATION * 100) + "%";
        if (left <= 0) finish();
      }, 100);
      next(); hud();
    }
    function hud() { scoreEl.textContent = "Очки: " + score; streakEl.textContent = streak >= 3 ? "🔥 комбо ×2" : streak ? "серия " + streak : ""; }
    function next() {
      cur = UI.pick(GEN)();
      card.className = "blitz__card";
      var pic = "";
      if (cur.mini) {
        var t = cur.mini;
        pic = Geo.figure({ w: 220, h: 130, pad: 20, pts: { A: [0, 0], C: [t[1], 0], B: [t[1], t[0]] }, hide: ["A", "B", "C"], poly: ["ACB"], right: ["ACB"],
          arcs: [["CAB", { label: "α", color: "#7a55f0" }]], sides: [["AC", String(t[1])], ["BC", String(t[0])]] });
      }
      card.innerHTML = pic + "<div>" + cur.html + "</div>";
      busy = false;
    }
    function answer(v) {
      if (busy || left <= 0) return;
      busy = true;
      var good = v === cur.truth;
      if (good) { streak++; score += streak >= 3 ? 2 : 1; whyEl.textContent = ""; }
      else { streak = 0; mistakes.push(cur); whyEl.innerHTML = '<span class="bad">Ошибка:</span> ' + cur.why; }
      card.classList.add(good ? "is-ok" : "is-bad");
      hud();
      setTimeout(next, good ? 250 : 1100);
    }
    function finish() {
      clearInterval(timer); timer = 0;
      var record = score > best;
      if (record) { best = score; App.flag("blitzBest", best); }
      screen.innerHTML = "";
      screen.appendChild(h("div", { class: "blitz__card" },
        h("div", { style: "font-size:48px", text: score >= 25 ? "🏆" : score >= 15 ? "🔥" : "💪" }),
        h("div", { html: "Очки: <b>" + score + "</b>" + (record ? " — новый рекорд!" : " · рекорд " + best) })));
      if (score >= 5) { App.addXp(Math.min(25, score), "блиц"); if (record) UI.confetti(screen); }
      if (mistakes.length) {
        screen.appendChild(h("div", { class: "callout", style: "text-align:left" },
          h("p", { html: "<b>Разбор ошибок</b>" }),
          mistakes.slice(0, 8).map(function (q) { return h("p", { style: "margin-top:8px", html: q.html + " — <b>" + (q.truth ? "верно" : "неверно") + "</b>. " + q.why }); })));
      }
      screen.appendChild(h("button", { class: "btn btn--primary", style: "padding:18px;font-size:20px", text: "Ещё раз", onclick: start }));
    }
    function onKey(e) {
      if (!timer) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); answer(false); }
      if (e.key === "ArrowRight") { e.preventDefault(); answer(true); }
    }
    document.addEventListener("keydown", onKey);
    intro();
    return function () { clearInterval(timer); document.removeEventListener("keydown", onKey); };
  }

  /* ---------- Лаборатория треугольника ---------- */
  var CHALLENGES = [
    { id: "c1", text: "Сделай треугольник с углом 90°", ok: function (d) { return [d.A, d.B, d.C].some(function (a) { return Math.abs(a - 90) < 0.5; }); } },
    { id: "c2", text: "Сделай тупоугольный треугольник с углом больше 120°", ok: function (d) { return Math.max(d.A, d.B, d.C) > 120.5; } },
    { id: "c3", text: "Сделай равнобедренный треугольник с углом 45° при основании", ok: function (d) {
      var a = [d.A, d.B, d.C].sort(function (x, y) { return x - y; }); return Math.abs(a[0] - 45) < 0.5 && Math.abs(a[1] - 45) < 0.5; } },
    { id: "c4", text: "Сделай треугольник с радиусом описанной окружности 2,5", ok: function (d) { return Math.abs(d.R - 2.5) < 0.01; } },
    { id: "c5", text: "Сделай треугольник площадью ровно 10", ok: function (d) { return Math.abs(d.S - 10) < 0.01; } },
    { id: "c6", text: "Сделай треугольник, у которого cos A < 0, а площадь больше 6", ok: function (d) { return d.A > 90.5 && d.S > 6; } }
  ];
  function lab(root) {
    var table = h("div", { class: "labtable" }), chal = h("div", { class: "chal" });
    var items = CHALLENGES.map(function (c) {
      var el = h("div", { class: "chal__item" + (App.flag("lab:" + c.id) ? " is-done" : ""), html: "<span class=\"chal__box\"></span>" + c.text });
      chal.appendChild(el);
      return el;
    });
    var board = TriBoard({
      circle: true,
      onChange: function (d) {
        function row(n, side, ang) {
          return "<tr><td><b>" + n + "</b></td><td>" + UI.fmt(side, 2) + "</td><td>" + UI.fmt(ang, 1) + "°</td><td>" + UI.fmt(Math.sin(ang * DEG), 3) + "</td><td>" + UI.fmt(Math.cos(ang * DEG), 3) + "</td><td>" + UI.fmt(side / Math.sin(ang * DEG), 2) + "</td></tr>";
        }
        table.innerHTML = '<table class="vtable"><tr><th></th><th>сторона</th><th>угол</th><th>sin</th><th>cos</th><th>сторона / sin</th></tr>' +
          row("A · a", d.a, d.A) + row("B · b", d.b, d.B) + row("C · c", d.c, d.C) + "</table>" +
          '<div class="stats" style="margin-top:10px"><div class="stat">R = <b>' + UI.fmt(d.R, 2) + '</b></div><div class="stat">S = <b>' + UI.fmt(d.S, 2) + '</b></div>' +
          '<div class="stat">a² + b² − 2ab·cos C = <b>' + UI.fmt(d.a * d.a + d.b * d.b - 2 * d.a * d.b * Math.cos(d.C * DEG), 2) + '</b> = c² = <b>' + UI.fmt(d.c * d.c, 2) + "</b></div></div>";
        CHALLENGES.forEach(function (c, i) {
          if (!App.flag("lab:" + c.id) && c.ok(d)) {
            App.flag("lab:" + c.id, 1); items[i].classList.add("is-done"); App.addXp(10, "челлендж лаборатории"); UI.confetti(items[i]);
          }
        });
      }
    });
    var cc = h("input", { type: "checkbox", checked: true });
    cc.addEventListener("change", function () { board.toggle("circle", cc.checked); });
    var snap = h("input", { type: "checkbox", checked: true });
    snap.addEventListener("change", function () { board.toggle("snap", snap.checked); });
    root.appendChild(h("div", { class: "block" },
      h("div", { class: "split" },
        h("div", { class: "sliders" }, table,
          h("label", { class: "check" }, cc, " описанная окружность"),
          h("label", { class: "check" }, snap, " прилипать к сетке (шаг ½ клетки)")),
        h("div", { class: "figbox figbox--board" }, board.el))));
    root.appendChild(h("div", { class: "block" }, h("h2", { class: "block__title", text: "Челленджи" }),
      h("p", { class: "block__intro", text: "Каждый засчитывается сам, как только треугольник подходит. +10 XP за каждый." }), chal));
  }

  App.tool({ id: "speed", order: 3, icon: "⏱", color: "var(--orange)", title: "Таблица на скорость", subtitle: "15 значений sin, cos, tg на время", render: speed,
    report: function () { var b = App.flag("speedBest"); return b ? "лучшее время " + UI.fmt(b, 1) + " с, попыток " + (App.flag("speedRuns") || 0) : ""; } });
  App.tool({ id: "blitz", order: 4, icon: "⚡", color: "var(--pink)", title: "Блиц", subtitle: "60 секунд: верно или неверно", render: blitz,
    report: function () { var b = App.flag("blitzBest"); return b ? "рекорд " + b + " очков" : ""; } });
  App.tool({ id: "lab", order: 5, icon: "🔺", color: "var(--green)", title: "Лаборатория треугольника", subtitle: "Тяни вершины, смотри на теоремы вживую, выполняй челленджи", render: lab,
    report: function () { var n = CHALLENGES.filter(function (c) { return App.flag("lab:" + c.id); }).length; return n ? "челленджей " + n + " из " + CHALLENGES.length : ""; } });
})();
