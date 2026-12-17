/* main.js — навигация, снег, салют, музыка, связка всех экранов */
(function () {
  "use strict";
  var D = window.CLASS_DATA, T = window.Tree;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Разделы (порядок как во вкладках) ---------- */
  var TABS = [["home", "Главная"], ["tree", "Наш класс"], ["letter", "Письмо"], ["wishes", "Желания"], ["gift", "Учительница"], ["final", "Финал"]];
  var ORDER = TABS.map(function (t) { return t[0]; });
  var NEXT = {
    tree:   ["Дальше: письмо классу →", "letter"],
    letter: ["К желаниям →", "wishes"],
    wishes: ["К учительнице →", "gift"],
    gift:   ["К финалу →", "final"]
  };
  var N_ST = D.students.length, TOTAL = N_ST + 1;
  var current = "home", hist = [], visited = { home: true }, seen = {}, curGreet = 0;

  var people = D.students.map(function (s) { return { name: s.first + " " + s.last, short: s.first }; });
  people.push({ name: D.teacher.name, short: D.teacher.short || D.teacher.name, teacher: true });

  /* ---------- Фон: звёзды, боке, пейзаж ---------- */
  (function () {
    var sky = $("sky"), h = "", i;
    for (i = 0; i < 80; i++)
      h += '<i class="star-dot" style="left:' + ((i * 53) % 100) + "%;top:" + ((i * 37) % 62) + "%;animation-delay:" + ((i * 0.23) % 3).toFixed(2) + 's"></i>';
    for (i = 0; i < 26; i++) {
      var sz = 2 + (i * 7) % 6;
      h += '<i class="bokeh" style="left:' + ((i * 41 + 7) % 100) + "%;top:" + ((i * 29 + 11) % 85) + "%;width:" + sz + "rem;height:" + sz +
           "rem;animation-delay:" + ((i * 0.7) % 6).toFixed(1) + "s;opacity:.3\"></i>";
    }
    sky.insertAdjacentHTML("afterbegin", h);
  })();
  T.scenery($("scenery"));
  T.homeProps($("homeProps"));

  /* ---------- Тексты ---------- */
  document.title = D.texts.siteTitle;
  $("siteTitle").textContent = D.texts.siteTitle;
  $("homeText").textContent = D.texts.homeText;
  $("btnStart").textContent = D.texts.homeButton;
  $("finalTitle").textContent = D.texts.finalTitle;
  $("finalSub").textContent = D.texts.finalText;
  (function () {
    var h = '<h2 class="script">' + D.texts.letterTitle + ' ♡</h2><div class="cols">';
    D.texts.classLetter.forEach(function (p) { h += "<p>" + p + "</p>"; });
    h += '</div><div class="deco">❄ ✦ ❄</div>';
    $("postcard").innerHTML = h;
  })();

  /* ---------- Сцены ---------- */
  T.decorTree($("homeTree"), {});
  T.decorTree($("finalTree"), { sparks: true });
  window.Greetings.buildGift();
  window.Wishes.build();

  /* ---------- Ёлка класса ---------- */
  var tree = T.createClassTree({
    svg: $("treeSvg"), stage: $("treeStage"), people: people,
    onSelect: function (i) {
      $("tpName").textContent = people[i].name;
      $("tpOpen").textContent = i === N_ST ? "Открыть подарок" : "Открыть поздравление";
      $("toyPanel").classList.add("show");
      $("treeHint").classList.add("hide");
      $("btnReset").classList.add("show");
    },
    onDeselect: function () { $("toyPanel").classList.remove("show"); },
    onViewChange: function (s, sel) {
      $("btnReset").classList.toggle("show", s > 1.05 || sel >= 0);
      if (s > 1.05) $("treeHint").classList.add("hide"); else if (sel < 0) $("treeHint").classList.remove("hide");
    }
  });

  function refreshCounter() {
    var n = Object.keys(seen).length;
    $("counterNum").textContent = n + " / " + TOTAL;
    var btns = $("drawerList").children;
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle("seen", !!seen[btns[i].getAttribute("data-i")]);
  }
  function markSeen(i) { seen[i] = true; tree.markSeen(i); refreshCounter(); }

  (function () {
    var h = "";
    people.forEach(function (p, i) { h += '<button data-i="' + i + '"' + (p.teacher ? ' class="teacher"' : "") + ">" + (p.teacher ? "🎁 " : "") + p.name + "</button>"; });
    $("drawerList").innerHTML = h;
    $("drawerList").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      $("drawer").classList.remove("open");
      tree.select(parseInt(b.getAttribute("data-i"), 10));
    });
  })();
  $("btnList").onclick = function () { $("drawer").classList.toggle("open"); };
  $("drawerClose").onclick = function () { $("drawer").classList.remove("open"); };
  $("zIn").onclick = function () { tree.zoomIn(); };
  $("zOut").onclick = function () { tree.zoomOut(); };
  $("btnReset").onclick = function () { tree.reset(); };
  $("tpClose").onclick = function () { tree.deselect(); };
  $("tpOpen").onclick = function () {
    var i = tree.getSelected();
    if (i < 0) return;
    if (i === N_ST) { go("gift"); return; }
    showGreeting(i);
  };

  /* ---------- Поздравления ---------- */
  function showGreeting(i) {
    curGreet = i;
    window.Greetings.render(i);
    markSeen(i);
    if (current !== "greeting") go("greeting");
  }
  $("gNext").onclick = function () { if (curGreet >= N_ST - 1) go("gift"); else showGreeting(curGreet + 1); };
  $("gBack").onclick = function () { go("tree"); tree.reset(); };

  /* ---------- Подарок учительнице ---------- */
  function openGift() { if (window.Greetings.openGift()) markSeen(N_ST); }
  $("giftBox").addEventListener("click", openGift);
  $("giftBox").addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openGift(); } });

  /* ---------- Желания ---------- */
  $("btnRandom").onclick = function () { window.Wishes.random(); };

  /* ---------- Вкладки ---------- */
  function tabKey() { return current === "greeting" ? "tree" : current; }
  function renderTabs() {
    var k = tabKey(), h = "";
    TABS.forEach(function (t) {
      h += '<button class="tab' + (t[0] === k ? " cur" : visited[t[0]] ? " done" : "") + '" data-go="' + t[0] + '">' + t[1] + "</button>";
    });
    $("tabs").innerHTML = h;
  }
  $("tabs").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) go(b.getAttribute("data-go")); });

  /* ---------- Переходы ---------- */
  var finalTimers = [];
  function clearFinal() {
    finalTimers.forEach(clearTimeout); finalTimers = [];
    $("screen-final").className = "screen" + (current === "final" ? " active" : "");
    $("app").classList.remove("f1", "f2");
    snow.setLevel(1); fw.stop();
  }
  function playFinal() {
    var f = $("screen-final"), app = $("app");
    [[300, function () { app.classList.add("f1"); }],
     [2200, function () { app.classList.add("f2"); }],
     [3600, function () { snow.setLevel(3); }],
     [4800, function () { f.classList.add("s4"); }],
     [6800, function () { f.classList.add("s5"); fw.start(); }],
     [9000, function () { f.classList.add("s6"); }]
    ].forEach(function (p) { finalTimers.push(setTimeout(p[1], p[0])); });
  }

  function go(name, isBack) {
    if (name === current) return;
    var prev = current;
    clearFinal();
    var from = $("screen-" + prev), to = $("screen-" + name);
    if (from) from.classList.remove("active");
    if (!isBack && prev !== "greeting" || (!isBack && name === "greeting")) hist.push(prev);
    current = name;
    visited[name] = true;
    $("app").setAttribute("data-screen", name);
    to.classList.add("active");
    if (name !== "tree") $("drawer").classList.remove("open");
    if (name === "tree") tree.deselect();
    if (name === "gift") window.Greetings.closeGift();
    if (name === "final") playFinal();
    var nx = NEXT[name];
    if (nx) { $("btnNext").textContent = nx[0]; $("btnNext").onclick = function () { go(nx[1]); }; }
    renderTabs();
  }
  $("btnBack").onclick = function () {
    var p = hist.pop();
    if (p === "greeting") p = "tree";
    go(p || ORDER[Math.max(0, ORDER.indexOf(current) - 1)], true);
  };
  $("btnStart").onclick = function () { go("tree"); };
  $("btnReplay").onclick = function () {
    seen = {}; visited = { home: true }; hist = [];
    tree.clearSeen(); window.Wishes.reset(); refreshCounter();
    go("home", true);
  };

  /* ---------- Снегопад ---------- */
  var snow = (function () {
    var cv = $("snow"), ctx = cv.getContext("2d"), flakes = [], level = 1, w = 0, h = 0, dpr = 1;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function target() { return Math.round((w * h) / 9500 * (level === 1 ? 1 : level === 2 ? 1.7 : 2.8)); }
    function make(top) {
      return { x: Math.random() * w, y: top ? -10 : Math.random() * h, r: Math.random() * 2.6 + .8,
        vy: Math.random() * 40 + 25, ph: Math.random() * 6.28, sw: Math.random() * 20 + 8 };
    }
    var last = performance.now();
    function frame(now) {
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, w, h);
      var want = target();
      while (flakes.length < want) flakes.push(make(false));
      if (flakes.length > want) flakes.length = want;
      ctx.fillStyle = "rgba(255,255,255,.85)";
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy * dt * (level === 3 ? 1.5 : 1); f.ph += dt;
        if (f.y > h + 5) { flakes[i] = make(true); continue; }
        ctx.beginPath(); ctx.arc(f.x + Math.sin(f.ph) * f.sw, f.y, f.r, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    window.addEventListener("resize", resize);
    resize(); requestAnimationFrame(frame);
    return { setLevel: function (l) { level = l; } };
  })();

  /* ---------- Праздничное световое шоу (салют) в финале ---------- */
  var fw = (function () {
    var cv = $("fw"), ctx = cv.getContext("2d"), parts = [], timer = null, running = false, w = 0, h = 0, dpr = 1;
    function resize() { dpr = Math.min(window.devicePixelRatio || 1, 1.5); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function burst() {
      var x = w * (.12 + Math.random() * .76), y = h * (.1 + Math.random() * .4), hue = [38, 48, 20, 330, 200, 280][Math.floor(Math.random() * 6)];
      for (var i = 0; i < 70; i++) {
        var a = Math.random() * 6.283, sp = 40 + Math.random() * 210;
        parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, hue: hue + Math.random() * 20 });
      }
    }
    var last = performance.now();
    function frame(now) {
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, w, h);
      if (parts.length) {
        ctx.globalCompositeOperation = "lighter";
        for (var i = parts.length - 1; i >= 0; i--) {
          var p = parts[i];
          p.vy += 90 * dt; p.vx *= .985; p.vy *= .985;
          p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * .6;
          if (p.life <= 0) { parts.splice(i, 1); continue; }
          ctx.fillStyle = "hsla(" + p.hue + ",100%,65%," + p.life.toFixed(2) + ")";
          ctx.beginPath(); ctx.arc(p.x, p.y, 2.4 * p.life + .6, 0, 6.283); ctx.fill();
        }
        ctx.globalCompositeOperation = "source-over";
      }
      requestAnimationFrame(frame);
    }
    window.addEventListener("resize", resize);
    resize(); requestAnimationFrame(frame);
    return {
      start: function () { if (running) return; running = true; burst(); timer = setInterval(function () { burst(); if (Math.random() > .5) setTimeout(burst, 250); }, 1100); },
      stop: function () { running = false; clearInterval(timer); parts.length = 0; }
    };
  })();

  /* ---------- Музыка (по кнопке; своя мелодия: assets/music/music.mp3) ---------- */
  var music = (function () {
    var on = false, audio = null, mode = "", ac = null, timer = null, master = null;
    var F = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392, A: 440, B: 493.88 };
    var M = [["E",1],["E",1],["E",2],["E",1],["E",1],["E",2],["E",1],["G",1],["C",1.5],["D",.5],["E",4],
             ["F",1],["F",1],["F",1],["F",1],["F",1],["E",1],["E",1],["E",.5],["E",.5],["E",1],["D",1],["D",1],["E",1],["D",2],["G",2]];
    function note(freq, t, dur) {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = "triangle"; o.frequency.value = freq;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.18, t + .02);
      g.gain.exponentialRampToValueAtTime(.0005, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
    }
    function loop() {
      var beat = .42, t = ac.currentTime + .05, i;
      for (i = 0; i < M.length; i++) { note(F[M[i][0]], t, M[i][1] * beat * 1.1); note(F[M[i][0]] / 2, t, M[i][1] * beat); t += M[i][1] * beat; }
      timer = setTimeout(function () { if (on && mode === "synth") loop(); }, (t - ac.currentTime) * 1000 + 1400);
    }
    function startSynth() {
      mode = "synth";
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination);
        if (ac.state === "suspended") ac.resume();
        loop();
      } catch (e) { /* звук недоступен */ }
    }
    function start() {
      audio = new Audio("assets/music/music.mp3"); audio.loop = true; audio.volume = .5;
      audio.addEventListener("error", function () { if (on && mode !== "synth") startSynth(); }, { once: true });
      mode = "file";
      var p = audio.play();
      if (p && p.catch) p.catch(function () { if (on && mode !== "synth") startSynth(); });
    }
    function stop() {
      if (audio) { audio.pause(); audio = null; }
      clearTimeout(timer);
      if (ac) { try { ac.suspend(); } catch (e) {} if (master) { master.disconnect(); master = null; } }
      mode = "";
    }
    return { toggle: function () {
      on = !on;
      if (on) start(); else stop();
      $("btnMusic").classList.toggle("on", on);
      $("musicIco").textContent = on ? "♫" : "♪";
      $("btnMusic").title = on ? "Музыка: вкл" : "Музыка: выкл";
    } };
  })();
  $("btnMusic").onclick = music.toggle;

  /* ---------- Полный экран ---------- */
  $("btnFull").onclick = function () {
    var d = document, el = d.documentElement;
    if (!d.fullscreenElement) { (el.requestFullscreen || el.webkitRequestFullscreen || function () {}).call(el); }
    else { (d.exitFullscreen || d.webkitExitFullscreen || function () {}).call(d); }
  };
  document.addEventListener("gesturestart", function (e) { e.preventDefault(); });
  document.addEventListener("contextmenu", function (e) { e.preventDefault(); });

  refreshCounter(); renderTabs();
})();
