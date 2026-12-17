/* ============================================================
   tree.js — рисование ёлки, игрушек, подарка, пейзажа
   и управление ёлкой (масштаб, перемещение, выбор)
   ============================================================ */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var W = 1600, H = 1345, CX = 800;

  /* Ярусы ёлки: y0/y1 — верх/низ, h0/h1 — полуширина сверху/снизу */
  var TIERS = [
    { y0: 90,  y1: 520,  h0: 0,   h1: 330, f: "boughA" },
    { y0: 420, y1: 720,  h0: 290, h1: 400, f: "boughB" },
    { y0: 600, y1: 920,  h0: 380, h1: 500, f: "boughA" },
    { y0: 800, y1: 1150, h0: 470, h1: 610, f: "boughB" }
  ];
  var GIFT = { x: 1485, y: 1205 };   /* подарок учительнице стоит под ёлкой справа */

  function halfAt(y) {
    var best = 0;
    for (var i = 0; i < TIERS.length; i++) {
      var t = TIERS[i];
      if (y >= t.y0 && y <= t.y1) {
        var h = t.h0 + (t.h1 - t.h0) * (y - t.y0) / (t.y1 - t.y0);
        if (h > best) best = h;
      }
    }
    return best;
  }

  function rng(seed) {                  /* предсказуемый «случайный» генератор */
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var uidCounter = 0;
  function uid() { return ++uidCounter; }

  /* ---------- Игрушка: стеклянный золотой шар с бантом и звездой ---------- */
  var STAR = (function () {
    var s = "";
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8 : 18;
      s += (i ? " L" : "M") + (Math.cos(a) * r).toFixed(1) + " " + (Math.sin(a) * r).toFixed(1);
    }
    return s + " Z";
  })();

  function bow(y, sc) {
    return '<g transform="translate(0 ' + y + ') scale(' + sc + ')">' +
      '<path d="M0 0 C-14 -26 -40 -22 -34 -6 C-30 6 -10 4 0 0Z" fill="#f8d98a" stroke="#c9942f" stroke-width="2"/>' +
      '<path d="M0 0 C14 -26 40 -22 34 -6 C30 6 10 4 0 0Z" fill="#f8d98a" stroke="#c9942f" stroke-width="2"/>' +
      '<path d="M-2 2 L-16 26 M2 2 L16 26" stroke="#e9bd5c" stroke-width="5" stroke-linecap="round"/>' +
      '<circle r="6" fill="#ffe7a8" stroke="#c9942f" stroke-width="2"/></g>';
  }

  function ballMarkup(i) {
    var tone = "tone" + (i % 4);
    return '<g class="ball-g">' +
      '<circle r="78" fill="url(#softG)" class="halo"/>' +
      '<rect x="-8" y="-60" width="16" height="10" rx="2" fill="#c9942f"/>' +
      bow(-62, .8) +
      '<circle r="52" fill="url(#' + tone + ')" fill-opacity=".94" stroke="rgba(255,244,210,.85)" stroke-width="2"/>' +
      '<path d="' + STAR + '" transform="translate(0 2)" fill="rgba(255,250,225,.45)" stroke="rgba(110,66,12,.75)" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<ellipse cx="-19" cy="-24" rx="15" ry="8" transform="rotate(-35 -19 -24)" fill="rgba(255,255,255,.7)"/>' +
      '<path d="M-34 34 A44 44 0 0 0 34 34" fill="none" stroke="rgba(255,225,150,.55)" stroke-width="4" stroke-linecap="round"/>' +
      '</g>';
  }

  /* Подарок с золотой лентой (центр — середина коробки) */
  function giftMarkup() {
    return '<g class="ball-g gift-g">' +
      '<ellipse cx="0" cy="62" rx="100" ry="14" fill="rgba(0,0,0,.35)"/>' +
      '<circle r="120" fill="url(#softG)" class="halo"/>' +
      '<rect x="-72" y="-8" width="144" height="70" rx="6" fill="url(#giftBody)" stroke="#b79a68" stroke-width="2"/>' +
      '<rect x="-82" y="-36" width="164" height="32" rx="6" fill="#f6e6c4" stroke="#b79a68" stroke-width="2"/>' +
      '<rect x="-14" y="-36" width="28" height="98" fill="#f2c55f" stroke="#c9942f" stroke-width="2"/>' +
      bow(-38, 1.25) +
      '</g>';
  }

  /* ---------- Тело ёлки: пушистые ярусы, снег, гирлянды ---------- */
  function tierPath(t, rnd) {
    var p = "M" + (CX - t.h0) + " " + t.y0 + " L" + (CX - t.h1) + " " + (t.y1 - 8);
    var n = Math.max(6, Math.round(t.h1 * 2 / 64)), w = t.h1 * 2 / n;
    for (var i = 0; i < n; i++) {
      var x0 = CX - t.h1 + i * w, x1 = x0 + w, mx = (x0 + x1) / 2;
      var tip = t.y1 + 26 + rnd() * 34;
      p += " Q" + (x0 + w * .22) + " " + (t.y1 + 6) + " " + mx.toFixed(0) + " " + tip.toFixed(0) +
           " Q" + (x1 - w * .22) + " " + (t.y1 + 6) + " " + x1.toFixed(0) + " " + (t.y1 - 8);
    }
    return p + " L" + (CX + t.h0) + " " + t.y0 + " Z";
  }

  function treeBody(avoid, withLights) {
    var s = "", rnd = rng(7);
    s += '<ellipse cx="' + CX + '" cy="1232" rx="780" ry="60" fill="rgba(230,236,255,.92)"/>';
    s += '<ellipse cx="' + CX + '" cy="1222" rx="700" ry="38" fill="rgba(255,255,255,.55)"/>';
    s += '<rect x="' + (CX - 48) + '" y="1140" width="96" height="100" rx="8" fill="#5a3a22"/>';
    TIERS.forEach(function (t, ti) {
      s += '<path d="' + tierPath(t, rnd) + '" fill="url(#' + t.f + ')" stroke="#072a22" stroke-width="3" stroke-linejoin="round"/>';
      var br = "", k, yy, hw, sx, dir;
      for (k = 0; k < 16; k++) {
        yy = t.y0 + 40 + rnd() * (t.y1 - t.y0 - 50); hw = t.h0 + (t.h1 - t.h0) * (yy - t.y0) / (t.y1 - t.y0);
        sx = CX + (rnd() * 2 - 1) * hw * .8; dir = sx < CX ? -1 : 1;
        br += "M" + sx.toFixed(0) + " " + yy.toFixed(0) + " q" + (dir * 40) + " " + (10 + rnd() * 20) + " " + (dir * (60 + rnd() * 40)) + " " + (34 + rnd() * 20);
      }
      s += '<path d="' + br + '" stroke="rgba(0,0,0,.28)" stroke-width="3" fill="none" stroke-linecap="round"/>';
      var lt = "";
      for (k = 0; k < 12; k++) {
        yy = t.y0 + 30 + rnd() * (t.y1 - t.y0 - 70); hw = t.h0 + (t.h1 - t.h0) * (yy - t.y0) / (t.y1 - t.y0);
        sx = CX + (rnd() * 2 - 1) * hw * .85; dir = sx < CX ? -1 : 1;
        lt += "M" + sx.toFixed(0) + " " + yy.toFixed(0) + " q" + (dir * 30) + " " + (8 + rnd() * 12) + " " + (dir * (46 + rnd() * 30)) + " " + (26 + rnd() * 14);
      }
      s += '<path d="' + lt + '" stroke="rgba(96,170,120,.35)" stroke-width="3" fill="none" stroke-linecap="round"/>';
      if (ti > 0) {
        s += '<path d="M' + (CX - t.h0 - 6) + " " + (t.y0 + 4) + " Q" + CX + " " + (t.y0 - 16) + " " + (CX + t.h0 + 6) + " " + (t.y0 + 4) +
             '" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="9" stroke-linecap="round"/>';
      }
      for (k = 0; k < 14; k++) {
        yy = t.y0 + 20 + rnd() * (t.y1 - t.y0 - 30); hw = t.h0 + (t.h1 - t.h0) * (yy - t.y0) / (t.y1 - t.y0);
        sx = CX + (rnd() > .5 ? 1 : -1) * hw * (.55 + rnd() * .4);
        s += '<ellipse cx="' + sx.toFixed(0) + '" cy="' + yy.toFixed(0) + '" rx="' + (9 + rnd() * 9).toFixed(0) + '" ry="4" fill="rgba(255,255,255,.75)"/>';
      }
    });
    if (withLights) {
      var n = 0;
      for (var ti2 = 0; ti2 < TIERS.length; ti2++) {
        var tt = TIERS[ti2], rows = ti2 === 0 ? 3 : 2;
        for (var r = 0; r < rows; r++) {
          var yBase = tt.y0 + (tt.y1 - tt.y0) * ((ti2 === 0 ? .28 : .32) + r * (ti2 === 0 ? .26 : .36));
          var hw2 = halfAt(yBase) - 22;
          if (hw2 < 40) continue;
          var steps = Math.max(6, Math.round(hw2 / 26));
          for (var q = 0; q <= steps; q++) {
            var u = q / steps, x = CX - hw2 + 2 * hw2 * u, y = yBase + Math.sin(u * Math.PI) * 30;
            if (avoid && avoid.some(function (p) { return Math.hypot(p.x - x, p.y - y) < 80; })) continue;
            s += '<g class="lt" style="animation-delay:' + ((n * 0.37) % 2.4).toFixed(2) + 's">' +
                 '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="20" fill="url(#glowG)"/>' +
                 '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="5.5" fill="#fff0c2"/></g>';
            n++;
          }
        }
      }
    }
    return s;
  }

  function starTopper() {
    var star = "";
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 26 : 60;
      star += (i ? " L" : "M") + (CX + Math.cos(a) * r).toFixed(1) + " " + (92 + Math.sin(a) * r).toFixed(1);
    }
    return '<circle cx="' + CX + '" cy="92" r="130" fill="url(#glowG)" class="lt"/>' +
      '<path d="' + star + ' Z" fill="#ffd978" stroke="#f3b23a" stroke-width="4" stroke-linejoin="round"/>';
  }

  /* ---------- Раскладка игрушек ---------- */
  function layout(n, ys, weights, maxSp, margin) {
    var sum = weights.reduce(function (a, b) { return a + b; }, 0);
    var counts = weights.map(function (w) { return Math.max(1, Math.round(n * w / sum)); });
    var tot = counts.reduce(function (a, b) { return a + b; }, 0), i = counts.length - 1, guard = 0;
    while (tot !== n && guard++ < 200) {
      if (tot < n) { counts[i]++; tot++; } else if (counts[i] > 1) { counts[i]--; tot--; }
      i = (i + counts.length - 1) % counts.length;
    }
    var pts = [], idx = 0;
    counts.forEach(function (cnt, r) {
      var avail = halfAt(ys[r]) - margin;
      var sp = cnt > 1 ? Math.min(maxSp, (2 * avail) / (cnt - 1)) : 0;
      for (var c = 0; c < cnt; c++) pts.push({ x: CX + (c - (cnt - 1) / 2) * sp, y: ys[r], idx: idx++ });
    });
    return pts;
  }
  function classLayout(n) {
    var pts = layout(n, [250, 450, 650, 850, 1050], [1, 3, 4, 5, 6], 188, 84);
    pts.push({ x: GIFT.x, y: GIFT.y, idx: n, teacher: true });
    return pts;
  }
  function wishLayout(n) { return layout(n, [330, 505, 680, 855, 1060], [1, 2, 3, 4, 6], 135, 66); }

  /* ---------- Пейзаж: ночной зимний лес, дома, сугробы ---------- */
  function scenery(svg) {
    svg.setAttribute("viewBox", "0 0 1920 620");
    var r = rng(21), s = "";
    s += '<defs><linearGradient id="snowG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9bde6"/><stop offset="1" stop-color="#f4f1ff"/></linearGradient></defs>';
    function fir(x, y, sc, col, lights, snow) {
      var g = '<g transform="translate(' + x + " " + y + ") scale(" + sc + ')"><g fill="' + col + '">';
      g += '<path d="M0 -300 L46 -190 L24 -190 L76 -100 L40 -100 L100 0 L-100 0 L-40 -100 L-76 -100 L-24 -190 L-46 -190Z"/>';
      g += '<rect x="-9" y="0" width="18" height="22"/></g>';
      if (snow) g += '<path d="M-30 -196 L0 -280 L30 -196 M-52 -104 L-30 -150 M52 -104 L30 -150 M-84 -8 L-60 -50 M84 -8 L60 -50" stroke="rgba(230,235,255,.7)" stroke-width="7" stroke-linecap="round" fill="none"/>';
      if (lights) for (var i = 0; i < 12; i++) {
        var yy = -250 + i * 22, xx = Math.sin(i * 1.9) * (14 + i * 6);
        g += '<circle cx="' + xx.toFixed(0) + '" cy="' + yy + '" r="4" fill="#ffd27a" class="blink" style="animation-delay:' + (i * .3).toFixed(1) + 's"/>';
      }
      return g + "</g>";
    }
    function house(x, y, sc, wall) {
      var g = '<g transform="translate(' + x + " " + y + ") scale(" + sc + ')">' +
        '<rect x="-90" y="-120" width="180" height="120" fill="' + wall + '"/>' +
        '<path d="M-104 -120 L0 -190 L104 -120Z" fill="#c9cdf0"/>' +
        '<rect x="46" y="-185" width="22" height="46" fill="' + wall + '"/>';
      [[-62, -96], [-8, -96], [46, -96], [-62, -50], [46, -50]].forEach(function (p) {
        g += '<rect class="win" x="' + p[0] + '" y="' + p[1] + '" width="30" height="30" rx="3" fill="#ffc769"/>';
      });
      return g + '<rect x="-14" y="-40" width="28" height="40" fill="#3a2418"/></g>';
    }
    s += '<path d="M0 360 Q320 290 640 350 T1280 330 T1920 340 L1920 620 L0 620Z" fill="#2a2468"/>';
    for (var i = 0; i < 26; i++) s += fir(i * 78 + r() * 30, 410 + r() * 20, .42 + r() * .12, "#1c1b58", false, false);
    s += house(1450, 440, 1.0, "#3a2c52") + house(1600, 455, .8, "#2f2547") + house(1180, 450, .7, "#35294f");
    s += '<path d="M0 470 Q420 420 900 470 T1920 450 L1920 620 L0 620Z" fill="url(#snowG)"/>';
    s += fir(70, 560, 1.5, "#0b0d33", true, true) + fir(210, 585, 1.1, "#0d1038", true, true) + fir(330, 575, .75, "#0d1038", false, true);
    s += fir(1850, 560, 1.55, "#0b0d33", true, true) + fir(1710, 590, 1.1, "#0d1038", true, true) + fir(1590, 580, .7, "#0d1038", false, true);
    s += '<path d="M0 560 Q500 520 960 565 T1920 545 L1920 620 L0 620Z" fill="#f6f4ff"/>';
    svg.innerHTML = s;
  }

  /* ---------- Снеговик и подарки на главной ---------- */
  function homeProps(svg) {
    var s = "";
    s += '<ellipse cx="170" cy="352" rx="130" ry="18" fill="rgba(0,0,0,.28)"/>';
    s += '<circle cx="170" cy="290" r="62" fill="#f6f8ff" stroke="#c5cdea" stroke-width="3"/>';
    s += '<circle cx="170" cy="198" r="48" fill="#f6f8ff" stroke="#c5cdea" stroke-width="3"/>';
    s += '<circle cx="170" cy="126" r="36" fill="#fbfcff" stroke="#c5cdea" stroke-width="3"/>';
    s += '<rect x="136" y="82" width="68" height="14" rx="3" fill="#2a1a2a"/><rect x="146" y="40" width="48" height="46" rx="4" fill="#2a1a2a"/><rect x="146" y="72" width="48" height="9" fill="#b83a3a"/>';
    s += '<circle cx="158" cy="120" r="4" fill="#222"/><circle cx="182" cy="120" r="4" fill="#222"/><path d="M170 128 L202 134 L170 138Z" fill="#f08a2c"/>';
    s += '<path d="M162 140 Q170 148 178 140" stroke="#444" stroke-width="3" fill="none" stroke-linecap="round"/>';
    s += '<path d="M130 160 Q170 182 212 160 L212 178 Q170 198 130 178Z" fill="#b83a3a"/><path d="M196 170 L214 214 L196 214Z" fill="#a22f2f"/>';
    s += '<circle cx="170" cy="230" r="5" fill="#333"/><circle cx="170" cy="256" r="5" fill="#333"/><circle cx="170" cy="282" r="5" fill="#333"/>';
    s += '<path d="M112 210 L66 176 M104 200 L84 168 M228 210 L276 176" stroke="#5a3a22" stroke-width="6" stroke-linecap="round"/>';
    function box(x, y, w, h, body, rib) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="' + body + '"/>' +
        '<rect x="' + (x + w / 2 - 7) + '" y="' + y + '" width="14" height="' + h + '" fill="' + rib + '"/>' +
        '<rect x="' + (x - 4) + '" y="' + y + '" width="' + (w + 8) + '" height="12" rx="3" fill="' + body + '" stroke="rgba(0,0,0,.18)"/>' +
        '<path d="M' + (x + w / 2) + " " + y + " c-20 -22 -34 -4 -14 0 M" + (x + w / 2) + " " + y + " c20 -22 34 -4 14 0" + '" stroke="' + rib + '" stroke-width="6" fill="none" stroke-linecap="round"/>';
    }
    s += box(280, 296, 74, 58, "#f2e4c6", "#c8453f") + box(350, 318, 62, 36, "#b8302f", "#f4c24f") + box(60, 322, 56, 32, "#f6e6c4", "#c9942f");
    svg.innerHTML = s;
  }

  /* ---------- Декоративная ёлка (главная, финал) ---------- */
  function decorTree(svg, opts) {
    opts = opts || {};
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var pts = classLayout(window.CLASS_DATA.students.length);
    var s = treeBody(pts, true);
    pts.forEach(function (p, i) {
      s += '<g transform="translate(' + p.x + " " + p.y + ") scale(" + (p.teacher ? .9 : .85) + ')">' + (p.teacher ? giftMarkup() : ballMarkup(i)) + "</g>";
    });
    s += starTopper();
    if (opts.sparks) {
      for (var i = 0; i < 22; i++) {
        var x = 100 + (i * 197) % 1400, y = 100 + (i * 233) % 1050;
        s += '<path class="spark" d="M0 -18 L4 -4 L18 0 L4 4 L0 18 L-4 4 L-18 0 L-4 -4Z" transform="translate(' + x + " " + y +
          ')" style="animation-delay:' + ((i * 0.31) % 2.4).toFixed(2) + 's"/>';
      }
    }
    svg.innerHTML = s;
  }

  window.Tree = {
    NS: NS, W: W, H: H, CX: CX, GIFT: GIFT, TIERS: TIERS, uid: uid,
    halfAt: halfAt, ballMarkup: ballMarkup, giftMarkup: giftMarkup, bow: bow, STAR: STAR,
    treeBody: treeBody, starTopper: starTopper, classLayout: classLayout, wishLayout: wishLayout,
    scenery: scenery, homeProps: homeProps, decorTree: decorTree
  };
})();

/* ============================================================
   Интерактивная ёлка класса: игрушки, масштаб, перемещение
   ============================================================ */
(function () {
  "use strict";
  var T = window.Tree;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ctx: { svg, stage, people:[{name,short,teacher}], onSelect(i), onDeselect(), onViewChange() } */
  T.createClassTree = function (ctx) {
    var svg = ctx.svg, stage = ctx.stage;
    svg.setAttribute("viewBox", "0 0 " + T.W + " " + T.H);
    var nStud = ctx.people.length - 1;
    var pts = T.classLayout(nStud);
    var s = '<g id="world">' + T.treeBody(pts, true);
    pts.forEach(function (p) {
      var person = ctx.people[p.idx], label = person.short;
      var fs = p.teacher ? 24 : Math.max(16, Math.min(28, 150 / (label.length * 0.6)));
      var lw = p.teacher ? 345 : Math.min(176, Math.max(104, label.length * fs * 0.6 + 26));
      var ly = p.teacher ? 112 : 102;
      s += '<g class="toy' + (p.teacher ? " gift" : "") + '" data-i="' + p.idx + '" tabindex="0" role="button" aria-label="' + esc(person.name) +
           '" transform="translate(' + p.x + " " + p.y + ')">';
      s += '<circle class="ring" r="' + (p.teacher ? 112 : 76) + '" fill="none" stroke="#ffd98a" stroke-width="5" stroke-dasharray="14 10"/>';
      s += '<circle r="' + (p.teacher ? 110 : 80) + '" fill="transparent"/>';          /* большая зона нажатия */
      s += p.teacher ? T.giftMarkup() : T.ballMarkup(p.idx);
      s += '<g class="tick" transform="translate(' + (p.teacher ? 74 : 40) + " " + (p.teacher ? -52 : -40) + ')"><circle r="18" fill="#3fbf6f" stroke="#fff" stroke-width="3"/><path d="M-8 0 L-2 7 L9 -6" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>';
      s += '<g transform="translate(0 ' + ly + ')"><rect class="lbl-rect" x="' + (-lw / 2) + '" y="-24" width="' + lw + '" height="42" rx="21"/>' +
           '<text class="lbl-txt" y="7" font-size="' + fs.toFixed(1) + '">' + esc(label) + "</text></g>";
      s += "</g>";
    });
    s += T.starTopper() + "</g>";
    svg.innerHTML = s;

    var world = svg.querySelector("#world");
    var toys = {};
    svg.querySelectorAll(".toy").forEach(function (g) { toys[g.getAttribute("data-i")] = g; });

    var S = 1, TX = 0, TY = 0, MINS = 1, MAXS = 5, selected = -1, anim = null;

    function clamp() {
      S = Math.max(MINS, Math.min(MAXS, S));
      TX = Math.max(T.W - S * T.W - 500, Math.min(500, TX));
      TY = Math.max(T.H - S * T.H - 300, Math.min(300, TY));
    }
    function apply() {
      world.setAttribute("transform", "translate(" + TX.toFixed(1) + " " + TY.toFixed(1) + ") scale(" + S.toFixed(4) + ")");
      if (ctx.onViewChange) ctx.onViewChange(S, selected);
    }
    function toSvg(cx, cy) {
      var m = svg.getScreenCTM();
      if (!m) return { x: 0, y: 0 };
      var p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
      return { x: p.x, y: p.y };
    }
    function zoomAt(px, py, ns) {
      ns = Math.max(MINS, Math.min(MAXS, ns));
      TX = px - (px - TX) * ns / S;
      TY = py - (py - TY) * ns / S;
      S = ns; clamp(); apply();
    }
    function tween(to, ms) {
      if (anim) cancelAnimationFrame(anim);
      var from = { s: S, x: TX, y: TY }, t0 = performance.now();
      ms = ms || 650;
      function step(now) {
        var k = Math.min(1, (now - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        S = from.s + (to.s - from.s) * e; TX = from.x + (to.x - from.x) * e; TY = from.y + (to.y - from.y) * e;
        clamp(); apply();
        if (k < 1) anim = requestAnimationFrame(step); else anim = null;
      }
      anim = requestAnimationFrame(step);
    }

    function select(i) {
      if (selected >= 0 && toys[selected]) toys[selected].classList.remove("selected");
      selected = i;
      var g = toys[i]; if (!g) return;
      g.classList.add("selected");
      g.parentNode.appendChild(g);                 /* поверх остальных */
      var p = pts.filter(function (q) { return q.idx === i; })[0];
      var ns = p.teacher ? 2.4 : 2.7;
      tween({ s: ns, x: T.W / 2 - ns * p.x, y: 540 - ns * p.y }, 700);
      if (ctx.onSelect) ctx.onSelect(i);
    }
    function deselect() {
      if (selected >= 0 && toys[selected]) toys[selected].classList.remove("selected");
      selected = -1;
      if (ctx.onDeselect) ctx.onDeselect();
      apply();
    }
    function reset() { deselect(); tween({ s: 1, x: 0, y: 0 }, 650); }
    function zoomBy(f) {
      var r = stage.getBoundingClientRect();
      var c = toSvg(r.left + r.width / 2, r.top + r.height / 2);
      var ns = Math.max(MINS, Math.min(MAXS, S * f));
      tween({ s: ns, x: c.x - (c.x - TX) * ns / S, y: c.y - (c.y - TY) * ns / S }, 280);
    }
    function markSeen(i) { if (toys[i]) toys[i].classList.add("seen"); }
    function clearSeen() { Object.keys(toys).forEach(function (k) { toys[k].classList.remove("seen"); }); }

    stage.addEventListener("wheel", function (e) {
      e.preventDefault();
      if (anim) { cancelAnimationFrame(anim); anim = null; }
      var p = toSvg(e.clientX, e.clientY);
      zoomAt(p.x, p.y, S * Math.exp(-e.deltaY * 0.0016));
    }, { passive: false });

    var ptrs = {}, startPos = null, moved = false, lastDist = 0, lastMid = null;
    function count() { return Object.keys(ptrs).length; }

    stage.addEventListener("pointerdown", function (e) {
      if (anim) { cancelAnimationFrame(anim); anim = null; }
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      try { stage.setPointerCapture(e.pointerId); } catch (_) {}
      if (count() === 1) { startPos = { x: e.clientX, y: e.clientY }; moved = false; stage.classList.add("drag"); }
      if (count() === 2) {
        var a = Object.values(ptrs);
        lastDist = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
        lastMid = { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 };
        moved = true;
      }
    });
    stage.addEventListener("pointermove", function (e) {
      var pr = ptrs[e.pointerId]; if (!pr) return;
      var prev = { x: pr.x, y: pr.y };
      pr.x = e.clientX; pr.y = e.clientY;
      if (count() === 1) {
        if (!moved && Math.hypot(e.clientX - startPos.x, e.clientY - startPos.y) < 10) return;
        moved = true;
        var a = toSvg(prev.x, prev.y), b = toSvg(e.clientX, e.clientY);
        TX += b.x - a.x; TY += b.y - a.y; clamp(); apply();
      } else if (count() === 2) {
        var v = Object.values(ptrs);
        var d = Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y);
        var mid = { x: (v[0].x + v[1].x) / 2, y: (v[0].y + v[1].y) / 2 };
        var m0 = toSvg(lastMid.x, lastMid.y), m1 = toSvg(mid.x, mid.y);
        TX += m1.x - m0.x; TY += m1.y - m0.y;
        if (lastDist > 0) zoomAt(m1.x, m1.y, S * d / lastDist);
        lastDist = d; lastMid = mid; clamp(); apply();
      }
    });
    function endPtr(e, cancelled) {
      if (!ptrs[e.pointerId]) return;
      delete ptrs[e.pointerId];
      if (count() === 0) {
        stage.classList.remove("drag");
        if (!moved && !cancelled) {
          var el = document.elementFromPoint(e.clientX, e.clientY);
          var toy = el && el.closest ? el.closest(".toy") : null;
          if (toy) select(parseInt(toy.getAttribute("data-i"), 10));
        }
      } else if (count() === 1) {
        var r = Object.values(ptrs)[0]; startPos = { x: r.x, y: r.y };
      }
    }
    stage.addEventListener("pointerup", function (e) { endPtr(e, false); });
    stage.addEventListener("pointercancel", function (e) { endPtr(e, true); });

    svg.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        var toy = e.target.closest && e.target.closest(".toy");
        if (toy) { e.preventDefault(); select(parseInt(toy.getAttribute("data-i"), 10)); }
      }
    });

    apply();
    return {
      select: select, deselect: deselect, reset: reset, markSeen: markSeen, clearSeen: clearSeen,
      zoomIn: function () { zoomBy(1.4); }, zoomOut: function () { zoomBy(1 / 1.4); },
      getSelected: function () { return selected; }, getScale: function () { return S; }
    };
  };
})();
