document.addEventListener("DOMContentLoaded", function () {
  var btn = document.querySelector(".menu-btn");
  var menu = document.getElementById("menu");
  var icon = btn.querySelector("i");

  function setMenu(open) {
    menu.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    icon.className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
  }

  btn.addEventListener("click", function () {
    setMenu(btn.getAttribute("aria-expanded") !== "true");
  });

  menu.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });

  // The site is static, so the form composes an email in the visitor's mail app.
  var form = document.getElementById("contact-form");
  var note = document.getElementById("form-note");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      note.textContent = "Fill in all three fields";
      form.reportValidity();
      return;
    }
    var name = form.name.value.trim();
    var email = form.email.value.trim();
    var message = form.message.value.trim();
    var subject = "Portfolio message from " + name;
    var body = message + "\n\n" + name + "\n" + email;
    window.location.href =
      "mailto:sayed04abu@gmail.com?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
    note.textContent = "Opening your email app";
  });
});

// Header: transparent over the hero, solid bar after it
document.addEventListener("DOMContentLoaded", function () {
  var header = document.getElementById("header");
  var hero = document.querySelector(".hero");
  if (!header || !hero || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(function (entries) {
    header.classList.toggle("on-hero", entries[0].isIntersecting);
  }, { rootMargin: "-80px 0px 0px 0px" }).observe(hero);
});

// Project reel: tiles drift left and bend toward the centre
document.addEventListener("DOMContentLoaded", function () {
  var reel = document.querySelector(".reel");
  var hero = document.querySelector(".hero");
  if (!reel) return;
  var track = reel.querySelector(".reel-track");
  var base = Array.prototype.slice.call(track.children);
  var n = base.length;
  var gap = 24, tiles = [], w = 0, step = 0, cw = 0, total = 0;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var offset = 0, last = 0, running = false;

  function build() {
    reel.classList.add("live");
    track.innerHTML = "";
    w = base[0].offsetWidth || 208;
    step = w + gap;
    cw = reel.clientWidth;
    var count = n * Math.ceil((cw + step * 2) / (n * step));
    total = count * step;
    tiles = [];
    for (var j = 0; j < count; j++) {
      var el = base[j % n].cloneNode(true);
      track.appendChild(el);
      tiles.push(el);
    }
    draw();
  }

  function draw() {
    for (var j = 0; j < tiles.length; j++) {
      var x = (((j * step - offset) % total) + total) % total - step;
      var rel = Math.max(-1.3, Math.min(1.3, (x + w / 2 - cw / 2) / (cw / 2)));
      tiles[j].style.transform = "translate3d(" + x.toFixed(1) + "px,0,0) rotateY(" + (-rel * 28).toFixed(1) + "deg)";
    }
  }

  function frame(t) {
    if (!running) return;
    if (last) offset += (t - last) * 0.02;
    last = t;
    draw();
    requestAnimationFrame(frame);
  }

  function start() { if (!running && !reduce) { running = true; last = 0; requestAnimationFrame(frame); } }
  function stop() { running = false; }

  build();
  var timer;
  window.addEventListener("resize", function () {
    clearTimeout(timer);
    timer = setTimeout(build, 150);
  });

  if ("IntersectionObserver" in window && hero) {
    new IntersectionObserver(function (e) { e[0].isIntersecting ? start() : stop(); }).observe(hero);
  } else {
    start();
  }
});

// Page background video: still poster for reduced motion, console hint if the file is missing
document.addEventListener("DOMContentLoaded", function () {
  var video = document.querySelector(".page-video");
  if (!video) return;
  var sources = video.querySelectorAll("source");
  if (sources.length) {
    sources[sources.length - 1].addEventListener("error", function () {
      console.warn("Background video not found. Check that the videos/ folder sits next to index.html.");
    });
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    video.removeAttribute("autoplay");
    video.pause();
    return;
  }
  var p = video.play();
  if (p && p.catch) p.catch(function () {});
});

// Add ?debug to the address (index.html?debug) to see which video file loaded and whether it plays
document.addEventListener("DOMContentLoaded", function () {
  if (location.search.indexOf("debug") === -1) return;
  var video = document.querySelector(".page-video");
  if (!video) return;
  var tag = document.createElement("div");
  tag.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:50;padding:8px 12px;border-radius:8px;background:#000c;color:#fff;font:12px/1.4 monospace;max-width:80vw";
  document.body.appendChild(tag);
  function show() {
    var file = video.currentSrc ? video.currentSrc.split("/").slice(-2).join("/") : "none found";
    tag.textContent = "video: " + file + " | " + (video.readyState >= 2 ? (video.paused ? "loaded, paused" : "playing") : "not loaded") + " | " + video.currentTime.toFixed(1) + "s";
  }
  setInterval(show, 500); show();
});

// Photo groups. A box like <div data-photos data-variant="stack" data-base="images/community/vsc" data-count="3" data-title="...">
// becomes a photo stack (or a mosaic) plus a "View all" link. Photos are base/1.jpg, base/2.jpg ... base/<count>.jpg.
// To add photos: copy them into the folder with the next numbers and raise data-count. A count of 0 hides the photo area.
document.addEventListener("DOMContentLoaded", function () {
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }

  Array.prototype.forEach.call(document.querySelectorAll("[data-photos]"), function (box) {
    var count = parseInt(box.getAttribute("data-count"), 10) || 0;
    var card = box.closest(".org");
    if (count < 1) {
      box.parentNode.removeChild(box);
      if (card) card.classList.add("no-photos");
      return;
    }
    var base = box.getAttribute("data-base");
    var title = box.getAttribute("data-title") || "Photos";
    var variant = box.getAttribute("data-variant");
    function gal(start) {
      return 'data-gallery data-base="' + esc(base) + '" data-count="' + count + '" data-title="' + esc(title) + '" data-start="' + start + '"';
    }
    var html = "";
    if (variant === "mosaic") {
      var shown = Math.min(count, 3), more = count - shown;
      html += '<div class="mosaic mosaic-' + shown + '">';
      for (var i = 0; i < shown; i++) {
        html += '<a class="m-tile" href="' + esc(base) + "/" + (i + 1) + '.jpg" ' + gal(i) +
          ' aria-label="Open photo ' + (i + 1) + " of " + count + ", " + esc(title) + '">' +
          '<img src="' + esc(base) + "/" + (i + 1) + '.jpg" alt="" loading="lazy" decoding="async">' +
          (i === shown - 1 && more > 0 ? '<span class="more">+' + more + "</span>" : "") + "</a>";
      }
      html += "</div>";
    } else {
      html += '<a class="stack" href="' + esc(base) + '/1.jpg" ' + gal(0) + ' aria-label="Open the photo gallery of ' + esc(title) + ", " + count + ' photos">';
      for (var n = Math.min(count, 3); n >= 1; n--) {
        html += '<img class="s' + n + '" src="' + esc(base) + "/" + n + '.jpg" alt="" loading="lazy" decoding="async">';
      }
      html += "</a>";
    }
    html += '<a class="viewall" href="' + esc(base) + '/1.jpg" ' + gal(0) + ">View all " + count + " photo" + (count > 1 ? "s" : "") + "</a>";
    box.innerHTML = html;
  });
});

// Photo gallery (lightbox) for every [data-gallery] link, including ones built above.
document.addEventListener("DOMContentLoaded", function () {
  var dlg = document.getElementById("lightbox");
  if (!dlg || typeof dlg.showModal !== "function") return; // without this the links just open the photo

  var img = document.getElementById("lb-img");
  var cap = document.getElementById("lb-cap");
  var strip = document.getElementById("lb-strip");
  var stage = document.getElementById("lb-stage");
  var items = [], index = 0, title = "";

  function show(i) {
    index = (i + items.length) % items.length;
    img.src = items[index];
    img.alt = title + ", photo " + (index + 1) + " of " + items.length;
    cap.textContent = title + "  ·  " + (index + 1) + " / " + items.length;
    var thumbs = strip.children;
    for (var t = 0; t < thumbs.length; t++) {
      thumbs[t].setAttribute("aria-current", t === index ? "true" : "false");
    }
    if (thumbs[index] && thumbs[index].scrollIntoView) thumbs[index].scrollIntoView({ block: "nearest", inline: "center" });
    [index - 1, index + 1].forEach(function (n) { new Image().src = items[(n + items.length) % items.length]; });
  }

  function open(link) {
    var base = link.getAttribute("data-base");
    var count = parseInt(link.getAttribute("data-count"), 10) || 1;
    var start = parseInt(link.getAttribute("data-start"), 10) || 0;
    title = link.getAttribute("data-title") || "Photos";
    items = [];
    strip.innerHTML = "";
    for (var n = 1; n <= count; n++) {
      items.push(base + "/" + n + ".jpg");
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Show photo " + n);
      b.innerHTML = '<img src="' + base + "/" + n + '.jpg" alt="" loading="lazy" decoding="async">';
      (function (k) { b.addEventListener("click", function () { show(k); }); })(n - 1);
      strip.appendChild(b);
    }
    show(start);
    document.documentElement.classList.add("lb-open");
    dlg.showModal();
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("[data-gallery]") : null;
    if (!a) return;
    e.preventDefault();
    open(a);
  });

  dlg.querySelector(".lb-close").addEventListener("click", function () { dlg.close(); });
  dlg.querySelector(".lb-prev").addEventListener("click", function () { show(index - 1); });
  dlg.querySelector(".lb-next").addEventListener("click", function () { show(index + 1); });
  dlg.addEventListener("close", function () { document.documentElement.classList.remove("lb-open"); });
  stage.addEventListener("click", function (e) { if (e.target === stage) dlg.close(); });
  dlg.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
  });

  // Swipe on touch screens
  var startX = null;
  stage.addEventListener("touchstart", function (e) { startX = e.changedTouches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  }, { passive: true });
});

// About slideshow: photos cross-fade every 5 seconds. It pauses on hover or focus, while the tab is hidden or the
// slideshow is off screen, and stays on the first photo for visitors who prefer reduced motion (dots still work).
document.addEventListener("DOMContentLoaded", function () {
  var box = document.getElementById("about-slides");
  if (!box) return;
  var slides = Array.prototype.slice.call(box.querySelectorAll(".slide"));
  if (slides.length < 2) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var current = 0, timer = null, hovering = false, visible = true;
  var wrap = document.createElement("div");
  wrap.className = "slide-dots";
  var dots = slides.map(function (_, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "Show photo " + (i + 1) + " of " + slides.length);
    b.addEventListener("click", function () { go(i); restart(); });
    wrap.appendChild(b);
    return b;
  });
  box.appendChild(wrap);

  function go(n) {
    current = (n + slides.length) % slides.length;
    slides.forEach(function (s, i) { s.classList.toggle("is-active", i === current); });
    dots.forEach(function (d, i) { d.setAttribute("aria-current", i === current ? "true" : "false"); });
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function start() {
    if (reduce || timer || hovering || !visible || document.hidden) return;
    timer = setInterval(function () { go(current + 1); }, 5000);
  }
  function restart() { stop(); start(); }

  box.addEventListener("mouseenter", function () { hovering = true; stop(); });
  box.addEventListener("mouseleave", function () { hovering = false; start(); });
  box.addEventListener("focusin", function () { hovering = true; stop(); });
  box.addEventListener("focusout", function () { hovering = false; start(); });
  document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; visible ? start() : stop(); }).observe(box);
  }
  go(0);
  start();
});
