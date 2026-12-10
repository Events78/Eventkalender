(function () {
  "use strict";

  var ICONS = {
    tree: '<path d="M12 3l-5 7h3l-4 6h12l-4-6h3z"/><path d="M12 16v5"/>',
    note: '<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.5"/><circle cx="17" cy="16" r="2.5"/>',
    star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
    ticket: '<path d="M3 8a2 2 0 0 0 0 8v2h18v-2a2 2 0 0 1 0-8V6H3z"/><path d="M14 6v12" stroke-dasharray="2 2"/>',
    dinner: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10"/><path d="M17 3c-2 2-2 6 0 8v10"/>',
    tent: '<path d="M3 20l9-15 9 15z"/><path d="M12 20v-6l-3 6M12 14l3 6"/>',
    glass: '<path d="M8 3h8l-1 7a3 3 0 0 1-6 0z"/><path d="M12 13v8M9 21h6"/>',
    lantern: '<path d="M10 3h4M12 3v2"/><rect x="8" y="5" width="8" height="12" rx="3"/><path d="M12 17v3M10 20h4"/>',
    mask: '<path d="M3 8c3-2 6-2 9 0 3-2 6-2 9 0 0 5-3 8-6 8-1.5 0-2.3-1-3-2-.7 1-1.5 2-3 2-3 0-6-3-6-8z"/><circle cx="8" cy="10.5" r="1.3"/><circle cx="16" cy="10.5" r="1.3"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    group: '<circle cx="8" cy="9" r="3"/><circle cx="17" cy="10" r="2.5"/><path d="M2 20c0-3.5 3-5.5 6-5.5s6 2 6 5.5M15 15c3 0 6 1.5 6 5"/>'
  };

  var state = { data: null, region: "alle", q: "", kat: "alle" };
  var KATS = [["alle", "Alles"], ["events", "Events und Märkte"], ["clubs", "Pärchenclubs"]];
  var TAGS = { einzel: "Einzelmänner zugelassen", alter: "Altersgrenze", voll: "ausgebucht", pruefen: "bitte prüfen", silvester: "Silvester" };
  var $ = function (id) { return document.getElementById(id); };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function icon(name, cls) {
    var wrap = el("span", cls || "ico");
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = '<svg viewBox="0 0 24 24">' + (ICONS[name] || ICONS.star) + "</svg>";
    return wrap;
  }

  function region(key) {
    return (state.data.regionen || {})[key] || { name: key, farbe: "#14213D" };
  }

  function linkFor(item) {
    if (item.url) return { href: item.url, direkt: true };
    var hay = (item.titel + " " + item.ort).toLowerCase();
    var table = state.data.links || {};
    var keys = Object.keys(table);
    for (var i = 0; i < keys.length; i++) {
      if (hay.indexOf(keys[i]) !== -1) return { href: table[keys[i]], direkt: true };
    }
    var q = item.titel + " " + item.ort.split(",")[0] + " 2026";
    return { href: "https://duckduckgo.com/?q=" + encodeURIComponent(q), direkt: false };
  }

  function titleEl(item) {
    var h = el("h3");
    var l = linkFor(item);
    var a = el("a", "tl" + (l.direkt ? "" : " such"), item.titel);
    a.href = l.href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.title = l.direkt ? "Zur Webseite" : "Suche nach diesem Termin";
    h.appendChild(a);
    return h;
  }

  function pill(key) {
    var r = region(key);
    var p = el("span", "pill", r.name);
    p.style.setProperty("--c", r.farbe);
    return p;
  }

  function matches(item) {
    if (state.region !== "alle" && item.region !== state.region) return false;
    if (!state.q) return true;
    var hay = [item.titel, item.ort, item.zeitraum, region(item.region).name].join(" ").toLowerCase();
    return hay.indexOf(state.q) !== -1;
  }

  function renderHeader() {
    var m = state.data.meta || {};
    document.title = m.titel || document.title;
    $("kicker").textContent = "Osnabrück, Münsterland und Umgebung";
    $("titel").textContent = m.titel || "";
    $("untertitel").textContent = m.untertitel || "";
    $("zeitraum").textContent = m.zeitraum || "";
    $("hinweis").textContent = m.hinweis || "";
    $("stand").textContent = m.stand ? "Stand: " + m.stand : "";
  }

  function renderChips() {
    var box = $("chips");
    box.innerHTML = "";
    var keys = ["alle"].concat(Object.keys(state.data.regionen || {}));
    keys.forEach(function (k) {
      var b = el("button", "chip", k === "alle" ? "Alle Regionen" : region(k).name);
      b.type = "button";
      if (k !== "alle") b.style.setProperty("--c", region(k).farbe);
      b.setAttribute("aria-pressed", String(state.region === k));
      b.addEventListener("click", function () {
        state.region = k;
        renderChips();
        renderContent();
      });
      box.appendChild(b);
    });
  }

  function renderKats() {
    var box = $("katchips");
    box.innerHTML = "";
    KATS.forEach(function (k) {
      var b = el("button", "chip", k[1]);
      b.type = "button";
      b.setAttribute("aria-pressed", String(state.kat === k[0]));
      b.addEventListener("click", function () {
        state.kat = k[0];
        renderKats();
        renderContent();
      });
      box.appendChild(b);
    });
  }

  function heute() {
    var n = new Date();
    var p = function (x) { return (x < 10 ? "0" : "") + x; };
    return n.getFullYear() + "-" + p(n.getMonth() + 1) + "-" + p(n.getDate());
  }

  function renderClubs() {
    var pc = state.data.paarclubs;
    var sek = $("sek-clubs");
    var box = $("clubs");
    box.innerHTML = "";
    if (!pc || state.kat === "events") { sek.hidden = true; return 0; }
    $("h-clubs").textContent = pc.titel || "Pärchenclubs";
    $("clubs-lead").textContent = pc.lead || "";
    $("clubs-hinweis").textContent = (pc.hinweis || "") + (pc.stand ? " Stand: " + pc.stand + "." : "");
    var tag0 = heute();
    var WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
    var list = (pc.termine || []).filter(function (t) {
      if (t.d < tag0) return false;
      var c = pc.clubs[t.club] || {};
      t.region = c.region;
      t.ort = (c.name || "") + ", " + (c.ort || "");
      if (state.region !== "alle" && c.region !== state.region) return false;
      if (!state.q) return true;
      var hay = [t.titel, t.info, c.name, c.ort, region(c.region).name, (t.tags || []).map(function (x) { return TAGS[x] || x; }).join(" ")].join(" ").toLowerCase();
      return hay.indexOf(state.q) !== -1;
    });
    var ul = el("ul", "list");
    list.forEach(function (t) {
      var c = pc.clubs[t.club] || {};
      var dt = new Date(t.d + "T12:00:00");
      var li = el("li", "ev club" + ((t.tags || []).indexOf("silvester") !== -1 ? " silvester" : ""));
      var d = el("div", "date");
      d.appendChild(el("span", null, WT[dt.getDay()]));
      d.appendChild(el("b", null, t.d.slice(8) + "."));
      li.appendChild(d);
      li.appendChild(icon("mask"));
      var body = el("div", "ev-body");
      var h = el("h3");
      var a = el("a", "tl", t.titel);
      a.href = t.url || c.url || "#";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.title = "Zum Club";
      h.appendChild(a);
      body.appendChild(h);
      body.appendChild(el("p", "clubname", c.name + ", " + c.ort + (t.zeit ? " · " + t.zeit : "")));
      if (t.info) body.appendChild(el("p", null, t.info));
      if (t.tags && t.tags.length) {
        var tg = el("p", "tags");
        t.tags.forEach(function (x) {
          if (x === "silvester") return;
          tg.appendChild(el("span", "tag tag-" + x, TAGS[x] || x));
        });
        if (tg.childNodes.length) body.appendChild(tg);
      }
      li.appendChild(body);
      li.appendChild(pill(c.region));
      ul.appendChild(li);
    });
    box.appendChild(ul);
    sek.hidden = list.length === 0;
    return list.length;
  }

  function renderMaerkte() {
    var box = $("maerkte");
    box.innerHTML = "";
    var list = (state.data.maerkte || []).filter(matches);
    list.forEach(function (m) {
      var c = el("article", "card");
      c.style.setProperty("--c", region(m.region).farbe);
      c.appendChild(icon(m.icon));
      var body = el("div");
      body.appendChild(el("p", "zeit", m.zeitraum));
      body.appendChild(titleEl(m));
      body.appendChild(el("p", "meta", m.ort));
      var pl = el("p", "meta");
      pl.appendChild(pill(m.region));
      body.appendChild(pl);
      c.appendChild(body);
      box.appendChild(c);
    });
    $("sek-maerkte").hidden = list.length === 0;
    return list.length;
  }

  function renderWochen() {
    var box = $("wochen");
    box.innerHTML = "";
    var count = 0;
    (state.data.wochen || []).forEach(function (w) {
      var termine = (w.termine || []).filter(matches);
      if (!termine.length) return;
      count += termine.length;
      var sec = el("section");
      var head = el("div", "week-head");
      head.appendChild(el("h2", null, w.titel || "KW " + w.kw));
      head.appendChild(el("span", "range", w.von + " bis " + w.bis));
      sec.appendChild(head);
      var ul = el("ul", "list");
      termine.forEach(function (t) {
        var li = el("li", "ev" + (t.silvester ? " silvester" : ""));
        var d = el("div", "date");
        d.appendChild(el("span", null, t.tag));
        d.appendChild(el("b", null, t.datum));
        li.appendChild(d);
        li.appendChild(icon(t.icon));
        var body = el("div", "ev-body");
        body.appendChild(titleEl(t));
        body.appendChild(el("p", null, t.ort));
        li.appendChild(body);
        li.appendChild(pill(t.region));
        ul.appendChild(li);
      });
      sec.appendChild(ul);
      box.appendChild(sec);
    });
    return count;
  }

  function renderTippList(id, items) {
    var ul = $(id);
    ul.innerHTML = "";
    (items || []).forEach(function (t) {
      var li = document.createElement("li");
      li.appendChild(icon(t.icon));
      var d = el("div");
      d.appendChild(el("h4", null, t.titel));
      d.appendChild(el("p", null, t.text));
      li.appendChild(d);
      ul.appendChild(li);
    });
  }

  function renderTipps() {
    var t = state.data.tipps || {};
    $("ic-paar").innerHTML = '<svg viewBox="0 0 24 24">' + ICONS.heart + "</svg>";
    $("ic-gruppe").innerHTML = '<svg viewBox="0 0 24 24">' + ICONS.group + "</svg>";
    renderTippList("tipps-paar", t.paerchen);
    renderTippList("tipps-gruppe", t.gruppen);
  }

  function renderContent() {
    var ev = state.kat !== "clubs";
    var n = 0;
    if (ev) {
      n = renderMaerkte() + renderWochen();
    } else {
      $("maerkte").innerHTML = "";
      $("wochen").innerHTML = "";
      $("sek-maerkte").hidden = true;
    }
    n += renderClubs();
    // Tipps bleiben bei Region-Filter und leerer Suche sichtbar
    $("sek-tipps").hidden = !!state.q || !ev;
    $("leer").hidden = n > 0;
  }

  function showError(msg) {
    var f = $("fehler");
    f.textContent = msg;
    f.hidden = false;
  }

  function init() {
    $("suche").addEventListener("input", function (e) {
      state.q = e.target.value.trim().toLowerCase();
      renderContent();
    });

    fetch("data/events.json", { cache: "no-cache" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (data) {
        state.data = data;
        renderHeader();
        renderKats();
        renderChips();
        renderTipps();
        renderContent();
      })
      .catch(function (err) {
        showError("Die Termine konnten nicht geladen werden (" + err.message + "). Bitte die Seite über einen Webserver öffnen, nicht direkt als Datei.");
        $("sek-maerkte").hidden = true;
        $("sek-tipps").hidden = true;
      });
  }

  init();
})();
