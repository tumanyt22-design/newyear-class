/* wishes.js — ёлка новогодних желаний */
(function () {
  "use strict";
  var D = window.CLASS_DATA, T = window.Tree;
  var seen = {}, current = -1, svg, ornEls = [];

  function plural(n) {
    var a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return "новогоднее желание";
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return "новогодних желания";
    return "новогодних желаний";
  }
  function counter() {
    document.getElementById("wishCount").textContent =
      "Открыто: " + Object.keys(seen).length + " из " + D.wishes.length;
  }

  function show(i) {
    if (ornEls[current]) ornEls[current].classList.remove("selected");
    current = i; seen[i] = true;
    ornEls[i].classList.add("selected"); ornEls[i].classList.add("seen");
    var card = document.getElementById("wishCard");
    card.classList.remove("pop"); void card.offsetWidth;
    card.textContent = D.wishes[i];
    card.classList.add("pop");
    counter();
  }

  window.Wishes = {
    build: function () {
      svg = document.getElementById("wishSvg");
      svg.setAttribute("viewBox", "0 0 " + T.W + " " + T.H);
      var n = D.wishes.length, pts = T.wishLayout(n);
      document.getElementById("wishTitle").innerHTML = n + " " + plural(n) + " <i style=\"font-style:normal\">♡</i>";
      var s = T.treeBody(pts, true);
      pts.forEach(function (p, i) {
        s += '<g class="orn" data-i="' + i + '" tabindex="0" role="button" aria-label="Пожелание ' + (i + 1) + '" transform="translate(' + p.x + " " + p.y + ')">' +
          '<circle class="ring" r="72" fill="none" stroke="#ffd98a" stroke-width="5" stroke-dasharray="12 9"/>' +
          '<circle r="74" fill="transparent"/>' +
          '<g transform="scale(.9)">' + T.ballMarkup(i + 1) + "</g>" +
          '<text class="orn-num" y="9" text-anchor="middle" font-size="26" stroke="rgba(90,50,10,.6)" stroke-width="4" paint-order="stroke">' + (i + 1) + "</text>" +
          '<g class="tick" transform="translate(38 -38)"><circle r="16" fill="#3fbf6f" stroke="#fff" stroke-width="3"/><path d="M-7 0 L-2 6 L8 -5" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g></g>';
      });
      s += T.starTopper();
      svg.innerHTML = s;
      ornEls = Array.prototype.slice.call(svg.querySelectorAll(".orn"));
      ornEls.forEach(function (g, i) {
        g.addEventListener("click", function () { show(i); });
        g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(i); } });
      });
      counter();
    },
    random: function () {
      var n = D.wishes.length, pool = [], k, i;
      for (k = 0; k < n; k++) if (!seen[k] && k !== current) pool.push(k);
      if (!pool.length) for (k = 0; k < n; k++) if (k !== current) pool.push(k);
      i = pool[Math.floor(Math.random() * pool.length)];
      show(i);
    },
    reset: function () {
      seen = {}; current = -1;
      ornEls.forEach(function (g) { g.classList.remove("seen", "selected"); });
      document.getElementById("wishCard").innerHTML = '<span class="wish-ph">Выбери игрушку на ёлке — или нажми на кнопку ниже</span>';
      counter();
    }
  };
})();
