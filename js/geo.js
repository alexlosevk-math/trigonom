/* Geo — чертежи на SVG: треугольники, дуги углов, прямые углы, подписи, клетчатая бумага,
   перетаскивание точек. Координаты в спецификациях — «математические» (y вверх). */
(function () {
  "use strict";
  var INK = "#1d2033", MUTED = "#5c6075";
  var DEG = Math.PI / 180;

  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function len(v) { return Math.hypot(v[0], v[1]); }
  function norm(v) { var l = len(v) || 1; return [v[0] / l, v[1] / l]; }
  function dist(a, b) { return len(sub(a, b)); }
  function f1(v) { return (Math.round(v * 10) / 10).toString(); }

  /* Угол ∠PQR в градусах */
  function angle(P, Q, R) {
    var a = norm(sub(P, Q)), b = norm(sub(R, Q));
    return Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) / DEG;
  }

  /* Окружность через три точки: { c: [x, y], r } */
  function circum(A, B, C) {
    var d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
    if (Math.abs(d) < 1e-9) return null;
    var a2 = A[0] * A[0] + A[1] * A[1], b2 = B[0] * B[0] + B[1] * B[1], c2 = C[0] * C[0] + C[1] * C[1];
    var x = (a2 * (B[1] - C[1]) + b2 * (C[1] - A[1]) + c2 * (A[1] - B[1])) / d;
    var y = (a2 * (C[0] - B[0]) + b2 * (A[0] - C[0]) + c2 * (B[0] - A[0])) / d;
    return { c: [x, y], r: dist([x, y], A) };
  }

  /* Отображение «математика → экран» с общим масштабом */
  function fitter(points, w, h, pad) {
    var xs = points.map(function (p) { return p[0]; }), ys = points.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var s = Math.min((w - 2 * pad) / ((x1 - x0) || 1), (h - 2 * pad) / ((y1 - y0) || 1));
    var ox = (w - (x1 - x0) * s) / 2, oy = (h - (y1 - y0) * s) / 2;
    var f = function (p) { return [ox + (p[0] - x0) * s, h - oy - (p[1] - y0) * s]; };
    f.scale = s;
    return f;
  }

  /* --- примитивы (экранные координаты) --- */
  function line(a, b, o) {
    o = o || {};
    return '<line x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(b[0]) + '" y2="' + f1(b[1]) + '" stroke="' + (o.color || INK) +
      '" stroke-width="' + (o.width || 2.2) + '" stroke-linecap="round"' + (o.dash ? ' stroke-dasharray="6 5"' : "") + "/>";
  }
  function text(p, s, o) {
    o = o || {};
    return '<text x="' + f1(p[0]) + '" y="' + f1(p[1]) + '" text-anchor="' + (o.anchor || "middle") + '" dominant-baseline="central" fill="' + (o.color || INK) +
      '" font-size="' + (o.size || 17) + '" font-family="' + (o.serif === false ? "Manrope, sans-serif" : "'STIX Two Text', Cambria, serif") +
      '"' + (o.italic === false ? "" : ' font-style="italic"') + ' font-weight="' + (o.weight || 600) + '">' + s + "</text>";
  }
  function dot(p, o) {
    o = o || {};
    return '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + (o.r || 4) + '" fill="' + (o.color || INK) + '"' +
      (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="3"' : "") + "/>";
  }
  /* Значок прямого угла в вершине Q */
  function rightMark(P, Q, R, s) {
    s = s || 11;
    var u = norm(sub(P, Q)), v = norm(sub(R, Q));
    var a = [Q[0] + u[0] * s, Q[1] + u[1] * s], b = [a[0] + v[0] * s, a[1] + v[1] * s], c = [Q[0] + v[0] * s, Q[1] + v[1] * s];
    return '<path d="M' + f1(a[0]) + " " + f1(a[1]) + "L" + f1(b[0]) + " " + f1(b[1]) + "L" + f1(c[0]) + " " + f1(c[1]) + '" fill="none" stroke="' + INK + '" stroke-width="1.6"/>';
  }
  /* Дуга угла ∠PQR (меньшая) с подписью по биссектрисе */
  function arc(P, Q, R, o) {
    o = o || {};
    var r = o.r || 22, u = norm(sub(P, Q)), v = norm(sub(R, Q));
    var a = [Q[0] + u[0] * r, Q[1] + u[1] * r], b = [Q[0] + v[0] * r, Q[1] + v[1] * r];
    var sweep = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0;
    var col = o.color || "#e23468";
    var out = "";
    if (o.fill) out += '<path d="M' + f1(Q[0]) + " " + f1(Q[1]) + "L" + f1(a[0]) + " " + f1(a[1]) + "A" + r + " " + r + " 0 0 " + sweep + " " + f1(b[0]) + " " + f1(b[1]) + 'Z" fill="' + col + '" fill-opacity="0.14"/>';
    out += '<path d="M' + f1(a[0]) + " " + f1(a[1]) + "A" + r + " " + r + " 0 0 " + sweep + " " + f1(b[0]) + " " + f1(b[1]) + '" fill="none" stroke="' + col + '" stroke-width="2"/>';
    if (o.double) {
      var r2 = r - 5, a2 = [Q[0] + u[0] * r2, Q[1] + u[1] * r2], b2 = [Q[0] + v[0] * r2, Q[1] + v[1] * r2];
      out += '<path d="M' + f1(a2[0]) + " " + f1(a2[1]) + "A" + r2 + " " + r2 + " 0 0 " + sweep + " " + f1(b2[0]) + " " + f1(b2[1]) + '" fill="none" stroke="' + col + '" stroke-width="2"/>';
    }
    if (o.label) {
      var m = norm([u[0] + v[0], u[1] + v[1]]), lr = r + (o.lr || 15);
      out += text([Q[0] + m[0] * lr, Q[1] + m[1] * lr], o.label, { color: col, size: 15, italic: false });
    }
    return out;
  }

  /* Чертёж по описанию.
     spec = { w, h, pad, pts: {A: [x, y], …}, poly: ["ABC"], segs: [["A", "H", {dash}]],
              right: ["ACB"] (прямой угол при средней букве), arcs: [["BAC", {label, color, double}]],
              sides: [["AB", "10", {color}]], hide: ["H"] (не подписывать), dots: ["O"],
              circles: [{c: "O", r: 3} | {through: "ABC"}], grid: true, extra: (S) => svg }   */
  function figure(spec) {
    var w = spec.w || 320, h = spec.h || 220, pad = spec.pad === undefined ? 30 : spec.pad;
    var names = Object.keys(spec.pts), pts = names.map(function (k) { return spec.pts[k]; });
    var bounds = pts.slice();
    (spec.circles || []).forEach(function (c) {
      var cc = c.through ? circum(spec.pts[c.through[0]], spec.pts[c.through[1]], spec.pts[c.through[2]]) : { c: spec.pts[c.c], r: c.r };
      c._c = cc;
      bounds.push([cc.c[0] - cc.r, cc.c[1] - cc.r], [cc.c[0] + cc.r, cc.c[1] + cc.r]);
    });
    if (spec.grid) {
      var gx = bounds.map(function (p) { return p[0]; }), gy = bounds.map(function (p) { return p[1]; });
      spec._g = [Math.floor(Math.min.apply(null, gx)) - 1, Math.ceil(Math.max.apply(null, gx)) + 1, Math.floor(Math.min.apply(null, gy)) - 1, Math.ceil(Math.max.apply(null, gy)) + 1];
      bounds.push([spec._g[0], spec._g[2]], [spec._g[1], spec._g[3]]);
      pad = spec.pad === undefined ? 6 : pad;
    }
    var T = fitter(bounds, w, h, pad);
    var S = {}; names.forEach(function (k) { S[k] = T(spec.pts[k]); });
    var out = '<svg viewBox="0 0 ' + w + " " + h + '" class="geo' + (spec.cls ? " " + spec.cls : "") + '" role="img"' + (spec.alt ? ' aria-label="' + spec.alt + '"' : "") + ">";
    if (spec.grid) {
      var g = spec._g, d = "";
      for (var x = g[0]; x <= g[1]; x++) { var p0 = T([x, g[2]]), p1 = T([x, g[3]]); d += "M" + f1(p0[0]) + " " + f1(p0[1]) + "V" + f1(p1[1]); }
      for (var y = g[2]; y <= g[3]; y++) { var q0 = T([g[0], y]), q1 = T([g[1], y]); d += "M" + f1(q0[0]) + " " + f1(q0[1]) + "H" + f1(q1[0]); }
      out += '<path d="' + d + '" stroke="rgba(10, 139, 208, .28)" stroke-width="1"/>';
    }
    (spec.circles || []).forEach(function (c) {
      var cc = T(c._c.c);
      out += '<circle cx="' + f1(cc[0]) + '" cy="' + f1(cc[1]) + '" r="' + f1(c._c.r * T.scale) + '" fill="none" stroke="' + (c.color || "#0a8bd0") + '" stroke-width="2"/>';
    });
    if (spec.fill) (spec.fill).forEach(function (fl) {
      var ps = fl[0].split("").map(function (k) { return S[k]; });
      out += '<path d="M' + ps.map(function (p) { return f1(p[0]) + " " + f1(p[1]); }).join("L") + 'Z" fill="' + fl[1] + '" fill-opacity="0.16"/>';
    });
    (spec.arcs || []).forEach(function (a) { out += arc(S[a[0][0]], S[a[0][1]], S[a[0][2]], a[1]); });
    (spec.right || []).forEach(function (r) { out += rightMark(S[r[0]], S[r[1]], S[r[2]]); });
    (spec.segs || []).forEach(function (sg) { out += line(S[sg[0]], S[sg[1]], sg[2] || { color: MUTED, width: 1.8, dash: true }); });
    (spec.poly || []).forEach(function (pl) {
      var ps = pl.split("").map(function (k) { return S[k]; });
      out += '<path d="M' + ps.map(function (p) { return f1(p[0]) + " " + f1(p[1]); }).join("L") + 'Z" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>';
    });
    // центр «массы» для подписей наружу
    var cx = 0, cy = 0; names.forEach(function (k) { cx += S[k][0]; cy += S[k][1]; }); cx /= names.length; cy /= names.length;
    (spec.sides || []).forEach(function (sd) {
      var a = S[sd[0][0]], b = S[sd[0][1]], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      var n = norm([-(b[1] - a[1]), b[0] - a[0]]);
      if ((mid[0] - cx) * n[0] + (mid[1] - cy) * n[1] < 0) n = [-n[0], -n[1]];
      var o = sd[2] || {};
      if (o.inside) n = [-n[0], -n[1]];
      var anchor = sd[1].length > 3 ? (n[0] > 0.45 ? "start" : n[0] < -0.45 ? "end" : "middle") : "middle";
      out += text([mid[0] + n[0] * (anchor === "middle" ? 14 : 8), mid[1] + n[1] * 14], sd[1], { color: o.color || "#0a8bd0", size: 15, italic: false, weight: 700, anchor: anchor });
    });
    (spec.dots || []).forEach(function (k) { out += dot(S[k]); });
    names.forEach(function (k) {
      if ((spec.hide || []).indexOf(k) >= 0) return;
      var p = S[k], v = norm([p[0] - cx, p[1] - cy]);
      if (spec.lab && spec.lab[k]) v = norm(spec.lab[k]);
      out += text([p[0] + v[0] * 15, p[1] + v[1] * 15], k);
    });
    if (spec.extra) out += spec.extra(S, T);
    return out + "</svg>";
  }

  /* Перетаскивание по SVG-элементу: handles() → [[x, y], …] в координатах viewBox; onMove(i, x, y) */
  function drag(svg, handles, onMove, onEnd) {
    var active = -1;
    function local(e) {
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var m = svg.getScreenCTM();
      if (!m) return [0, 0];
      var q = pt.matrixTransform(m.inverse());
      return [q.x, q.y];
    }
    svg.style.touchAction = "none";
    svg.addEventListener("pointerdown", function (e) {
      var p = local(e), best = -1, bd = 28;
      handles().forEach(function (h, i) { var d = dist(h, p); if (d < bd) { bd = d; best = i; } });
      if (best < 0) return;
      active = best;
      svg.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    svg.addEventListener("pointermove", function (e) {
      var p = local(e);
      if (active >= 0) { onMove(active, p[0], p[1]); return; }
      var near = handles().some(function (h) { return dist(h, p) < 28; });
      svg.style.cursor = near ? "grab" : "";
    });
    function up() { if (active >= 0 && onEnd) onEnd(active); active = -1; }
    svg.addEventListener("pointerup", up);
    svg.addEventListener("pointercancel", up);
  }

  /* Красивая запись тригонометрических значений: 0.866… → √3/2 */
  var NICE = [
    [0, "0"], [0.5, "1/2"], [-0.5, "−1/2"], [1, "1"], [-1, "−1"],
    [Math.SQRT2 / 2, "√2/2"], [-Math.SQRT2 / 2, "−√2/2"], [Math.sqrt(3) / 2, "√3/2"], [-Math.sqrt(3) / 2, "−√3/2"],
    [Math.sqrt(3), "√3"], [-Math.sqrt(3), "−√3"], [Math.sqrt(3) / 3, "√3/3"], [-Math.sqrt(3) / 3, "−√3/3"]
  ];
  function nice(v, digits) {
    for (var i = 0; i < NICE.length; i++) if (Math.abs(v - NICE[i][0]) < 1e-9) return NICE[i][1];
    return UI.fmt(v, digits === undefined ? 3 : digits);
  }

  window.Geo = {
    DEG: DEG, angle: angle, circum: circum, dist: dist, fitter: fitter,
    line: line, text: text, dot: dot, arc: arc, rightMark: rightMark,
    figure: figure, drag: drag, nice: nice
  };
})();
