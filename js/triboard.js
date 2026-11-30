/* TriBoard — треугольник, который тянут за вершины. Считает стороны, углы, R, площадь.
   TriBoard({ pts: {A, B, C}, circle, heights, onChange(d) }) → { el, set(pts), toggle(key, v), data() } */
(function () {
  "use strict";
  var DEG = Math.PI / 180;
  var W = 460, H = 320, U = 32, O = [W / 2, H / 2];

  function toS(p) { return [O[0] + p[0] * U, O[1] - p[1] * U]; }
  function toM(x, y) { return [(x - O[0]) / U, (O[1] - y) / U]; }

  function measure(P) {
    var A = P.A, B = P.B, C = P.C;
    var a = Geo.dist(B, C), b = Geo.dist(A, C), c = Geo.dist(A, B);
    var cc = Geo.circum(A, B, C);
    var S = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2;
    return { a: a, b: b, c: c, A: Geo.angle(B, A, C), B: Geo.angle(A, B, C), C: Geo.angle(A, C, B), R: cc ? cc.r : NaN, O: cc ? cc.c : null, S: S };
  }

  function TriBoard(opts) {
    opts = opts || {};
    var P = JSON.parse(JSON.stringify(opts.pts || { A: [-3.5, -2.5], B: [3.5, -2.5], C: [0.5, 3] }));
    var show = { circle: !!opts.circle, angles: opts.angles !== false, sides: opts.sides !== false, snap: opts.snap !== false };
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("class", "geo geo--board");
    var names = ["A", "B", "C"], d;

    function draw() {
      d = measure(P);
      var S = { A: toS(P.A), B: toS(P.B), C: toS(P.C) }, out = "";
      var g = "";
      for (var x = O[0] % U; x <= W; x += U) g += "M" + x + " 0V" + H;
      for (var y = O[1] % U; y <= H; y += U) g += "M0 " + y + "H" + W;
      out += '<path d="' + g + '" stroke="rgba(29, 32, 51, .06)"/>';
      if (show.circle && d.O && d.R < 30) {
        var oc = toS(d.O);
        out += '<circle cx="' + oc[0] + '" cy="' + oc[1] + '" r="' + d.R * U + '" fill="rgba(10, 139, 208, .05)" stroke="#0a8bd0" stroke-width="2"/>';
        out += Geo.line(oc, S.A, { color: "#0a8bd0", width: 1.5, dash: true }) + Geo.dot(oc, { r: 4, color: "#0a8bd0" });
        out += Geo.text([oc[0] + 12, oc[1] - 10], "O", { color: "#0a8bd0", size: 15 });
      }
      var col = { A: "#e23468", B: "#7a55f0", C: "#ec7a0c" };
      if (show.angles) {
        out += Geo.arc(S.B, S.A, S.C, { color: col.A, label: Math.round(d.A) + "°", r: 24 });
        out += Geo.arc(S.A, S.B, S.C, { color: col.B, label: Math.round(d.B) + "°", r: 24 });
        out += Geo.arc(S.A, S.C, S.B, { color: col.C, label: Math.round(d.C) + "°", r: 24 });
      }
      out += '<path d="M' + S.A.join(" ") + "L" + S.B.join(" ") + "L" + S.C.join(" ") + 'Z" fill="rgba(209, 143, 0, .07)" stroke="#1d2033" stroke-width="2.4" stroke-linejoin="round"/>';
      var cx = (S.A[0] + S.B[0] + S.C[0]) / 3, cy = (S.A[1] + S.B[1] + S.C[1]) / 3;
      if (show.sides) [["B", "C", "a", d.a], ["A", "C", "b", d.b], ["A", "B", "c", d.c]].forEach(function (sd) {
        var p = S[sd[0]], q = S[sd[1]], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        var n = [-(q[1] - p[1]), q[0] - p[0]], l = Math.hypot(n[0], n[1]) || 1; n = [n[0] / l, n[1] / l];
        if ((m[0] - cx) * n[0] + (m[1] - cy) * n[1] < 0) n = [-n[0], -n[1]];
        var an = n[0] > 0.45 ? "start" : n[0] < -0.45 ? "end" : "middle";
        out += Geo.text([m[0] + n[0] * (an === "middle" ? 16 : 9), m[1] + n[1] * 16], sd[2] + " = " + UI.fmt(sd[3], 1), { color: "#0a8bd0", size: 14, italic: false, weight: 700, anchor: an });
      });
      names.forEach(function (k) {
        var p = S[k], v = [p[0] - cx, p[1] - cy], l = Math.hypot(v[0], v[1]) || 1;
        out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="' + col[k] + '" stroke="#fff" stroke-width="3"/>';
        out += Geo.text([p[0] + v[0] / l * 22, p[1] + v[1] / l * 22], k, { size: 18 });
      });
      svg.innerHTML = out;
      if (opts.onChange) opts.onChange(d);
    }

    Geo.drag(svg, function () { return names.map(function (k) { return toS(P[k]); }); }, function (i, x, y) {
      var m = toM(Math.max(10, Math.min(W - 10, x)), Math.max(10, Math.min(H - 10, y)));
      if (show.snap) m = [Math.round(m[0] * 2) / 2, Math.round(m[1] * 2) / 2];
      var k = names[i], old = P[k];
      P[k] = m;
      var t = measure(P);
      if (t.S < 0.3) { P[k] = old; return; }   // не даём вырождаться
      draw();
    });
    draw();
    return {
      el: svg,
      set: function (pts) { P = JSON.parse(JSON.stringify(pts)); draw(); },
      toggle: function (key, v) { show[key] = v; draw(); },
      data: function () { return d; }
    };
  }

  window.TriBoard = TriBoard;
  TriBoard.measure = measure;
})();
