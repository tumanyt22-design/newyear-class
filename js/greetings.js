/* greetings.js — карточка индивидуального поздравления и подарок учительнице */
(function () {
  "use strict";
  var D = window.CLASS_DATA, T = window.Tree;

  /* Большой шар слева на карточке: имя внутри */
  function bigBall(i, name) {
    var fs = Math.max(20, Math.min(40, 150 / (name.length * 0.5)));
    return '<circle r="135" cy="0" fill="url(#softG)"/>' +
      '<rect x="-11" y="-108" width="22" height="14" rx="3" fill="#c9942f"/>' +
      T.bow(-110, 1.7) +
      '<circle r="100" fill="url(#tone' + (i % 4) + ')" fill-opacity=".95" stroke="rgba(255,244,210,.9)" stroke-width="3"/>' +
      '<path d="' + T.STAR + '" transform="translate(0 -40) scale(1.5)" fill="rgba(255,250,225,.5)" stroke="rgba(110,66,12,.75)" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<text y="' + (fs * 0.3 + 12) + '" text-anchor="middle" font-family="Marck Script, Georgia, serif" font-size="' + fs.toFixed(0) + '" fill="#4a2a10">' + name + '</text>' +
      '<text y="70" text-anchor="middle" font-size="26" fill="#8a4a2a">♡</text>' +
      '<ellipse cx="-36" cy="-52" rx="28" ry="14" transform="rotate(-35 -36 -52)" fill="rgba(255,255,255,.65)"/>' +
      '<path d="M-64 66 A82 82 0 0 0 64 66" fill="none" stroke="rgba(255,225,150,.55)" stroke-width="6" stroke-linecap="round"/>';
  }

  window.Greetings = {
    /* Показывает карточку ученика i. Возвращает true, если он последний. */
    render: function (i) {
      var st = D.students[i], n = D.students.length;
      document.getElementById("gBall").innerHTML = bigBall(i, st.first);
      document.getElementById("gName").textContent = (st.g === "m" ? "Дорогой " : "Дорогая ") + st.first + " ♡";
      document.getElementById("gText").textContent = st.text;
      document.getElementById("gCount").textContent = st.first + " " + st.last + " · поздравление " + (i + 1) + " из " + n;
      var card = document.getElementById("gCard");
      card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
      var last = i >= n - 1;
      document.getElementById("gNext").textContent = last ? "Подарок учительнице" : "Следующий ученик";
      return last;
    },

    /* Рисует подарочную коробку с золотой лентой и письмо */
    buildGift: function () {
      var svg = document.getElementById("giftSvg");
      svg.innerHTML =
        '<ellipse cx="300" cy="522" rx="270" ry="26" fill="rgba(0,0,0,.4)"/>' +
        '<circle class="glow" cx="300" cy="260" r="260" fill="url(#glowG)"/>' +
        '<g class="glow"><path d="M130 250 L150 100 M300 250 L300 70 M470 250 L450 100 M210 250 L190 120 M390 250 L410 120" stroke="#fff2c4" stroke-width="5" stroke-linecap="round" opacity=".4"/></g>' +
        '<rect x="90" y="250" width="420" height="260" rx="10" fill="url(#giftBody)" stroke="#b79a68" stroke-width="4"/>' +
        '<rect x="262" y="250" width="76" height="260" fill="#f2c55f" stroke="#c9942f" stroke-width="3"/>' +
        '<g id="lidG">' +
        '<rect x="70" y="188" width="460" height="78" rx="10" fill="#f6e6c4" stroke="#b79a68" stroke-width="4"/>' +
        '<rect x="262" y="188" width="76" height="78" fill="#f2c55f" stroke="#c9942f" stroke-width="3"/>' +
        '<path d="M300 188 C250 100 160 96 172 156 C180 196 262 196 300 188Z" fill="#f8d98a" stroke="#c9942f" stroke-width="4"/>' +
        '<path d="M300 188 C350 100 440 96 428 156 C420 196 338 196 300 188Z" fill="#f8d98a" stroke="#c9942f" stroke-width="4"/>' +
        '<circle cx="300" cy="184" r="22" fill="#ffe7a8" stroke="#c9942f" stroke-width="4"/>' +
        '</g>';
      document.getElementById("giftTitle").innerHTML = D.texts.teacherTitle + " <i>♡</i>";
      document.getElementById("giftHint").textContent = D.texts.teacherGiftHint;
      var html = "", L = D.texts.teacherLetter;
      L.forEach(function (p) { html += "<p>" + p + "</p>"; });
      html += '<p class="sign">' + D.texts.teacherSign + "</p>";
      document.getElementById("giftLetter").innerHTML = html;
    },

    openGift: function () {
      var box = document.getElementById("giftBox");
      if (box.classList.contains("open")) return false;
      box.classList.add("open");
      setTimeout(function () { document.getElementById("giftLetter").classList.add("show"); }, 500);
      return true;
    },
    closeGift: function () {
      document.getElementById("giftBox").classList.remove("open");
      document.getElementById("giftLetter").classList.remove("show");
    }
  };
})();
