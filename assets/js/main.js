/* SemantiNote marketing site — tiny vanilla JS
   - mobile nav toggle
   - OS detection (highlights the matching download card)
   - scroll-reveal animations
   - graceful screenshot fallback (placeholder if an image is missing) */

(function () {
  "use strict";

  // Mark JS active so the reveal CSS engages. Without JS, content stays visible.
  document.documentElement.classList.add("js");

  /* ---------------- Mobile nav toggle ---------------- */
  var nav = document.getElementById("nav");
  var toggle = document.getElementById("navToggle");
  if (nav && toggle) {
    toggle.addEventListener("click", function () {
      nav.setAttribute("data-open", nav.getAttribute("data-open") === "true" ? "false" : "true");
    });
    // Close the menu after tapping a link.
    nav.querySelectorAll(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () { nav.setAttribute("data-open", "false"); });
    });
  }

  /* ---------------- "Other Software" dropdown (tap/keyboard) ---------------- */
  document.querySelectorAll(".nav-drop").forEach(function (drop) {
    var btn = drop.querySelector(".nav-drop-btn");
    function set(open) {
      drop.setAttribute("data-open", open ? "true" : "false");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      set(drop.getAttribute("data-open") !== "true");
    });
    document.addEventListener("click", function (e) { if (!drop.contains(e.target)) set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { set(false); } });
  });

  /* ---------------- OS detection (download page) ---------------- */
  // iPhones say "like Mac OS X" and iPads ask for the desktop site as a "Macintosh", so check those FIRST
  // (an iPad is the only "Mac" with a touch screen). Before this, iPhone visitors were told they're on a Mac.
  function detectOS() {
    var p = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
    var ua = navigator.userAgent || "";
    p = p.toLowerCase(); ua = ua.toLowerCase();
    if (/iphone|ipod/.test(ua) || /iphone|ipod/.test(p)) { return "iphone"; }
    if (/ipad/.test(ua) || /ipad/.test(p) || ((p.indexOf("mac") > -1 || ua.indexOf("macintosh") > -1) && navigator.maxTouchPoints > 1)) { return "ipad"; }
    if (/android/.test(ua)) { return "android"; }
    if (p.indexOf("mac") > -1 || ua.indexOf("mac") > -1) { return "mac"; }
    if (p.indexOf("win") > -1 || ua.indexOf("win") > -1) { return "win"; }
    return "other";
  }
  var visitorOS = detectOS();
  var isIOS = visitorOS === "iphone" || visitorOS === "ipad";
  var APP_STORE_URL = "https://apps.apple.com/us/app/semantinote/id6821954583";

  /* ---------------- Sticky phone bar ---------------- */
  // On an iPhone/iPad the bar's button goes straight to the App Store (Safari opens the App Store app
  // right on SemantiNote's page); the line next to it still links to the page with the Mac & Windows downloads.
  if (isIOS) {
    document.querySelectorAll(".mobile-cta").forEach(function (bar) {
      var btn = bar.querySelector("a.btn");
      // Only SemantiNote's own bar (it points at /download). Stock Analyzer / Agents Studio have no iPhone app.
      if (!btn || btn.getAttribute("href") !== "/download") { return; }
      var txt = bar.querySelector(".mobile-cta-text");
      if (btn) {
        btn.setAttribute("href", APP_STORE_URL);
        btn.setAttribute("data-appstore", "");
        btn.setAttribute("data-track", "appstore_mobile_bar");
        btn.textContent = "Get on App Store";
      }
      if (txt) {
        txt.innerHTML = "<strong>Now on " + (visitorOS === "ipad" ? "iPad" : "iPhone") + "</strong>" +
          '<span>Free to start · <a href="/download">also Mac &amp; Windows</a></span>';
      }
    });
  }

  var osHint = document.getElementById("osHint");
  if (osHint) {
    var os = visitorOS;
    var macCard = document.getElementById("macCard");
    var winCard = document.getElementById("winCard");
    var iosCard = document.getElementById("iosCard");
    var macBadge = document.getElementById("macBadge");
    var winBadge = document.getElementById("winBadge");
    var iosBadge = document.getElementById("iosBadge");
    if (!iosCard && (isIOS || os === "android")) {
      // A Mac/Windows-only app's page (Stock Analyzer, Agents Studio) seen on a phone.
      osHint.textContent = "This app is for Mac and Windows — open this page on your computer to download it.";
    } else if (!iosCard && os === "other") {
      osHint.textContent = "Available for macOS and Windows.";
    } else if (isIOS) {
      osHint.textContent = "Looks like you're on an " + (os === "ipad" ? "iPad" : "iPhone") + " — tap Download on the App Store. (Mac and Windows versions are below too.)";
      if (iosBadge) { iosBadge.hidden = false; }
      if (iosCard) { iosCard.classList.add("recommended", "dl-first"); }
      if (macCard) { macCard.classList.remove("recommended"); }
    } else if (os === "android") {
      osHint.textContent = "SemantiNote is available for Mac, Windows, iPhone and iPad (not Android yet). Download it on your computer below.";
    } else if (os === "mac") {
      osHint.textContent = "Looks like you're on a Mac — the macOS build is highlighted below.";
      if (macBadge) { macBadge.hidden = false; }
      if (winCard) { winCard.classList.remove("recommended"); }
    } else if (os === "win") {
      osHint.textContent = "Looks like you're on Windows — the Windows build is highlighted below.";
      if (winBadge) { winBadge.hidden = false; }
      if (winCard) { winCard.classList.add("recommended"); }
      if (macCard) { macCard.classList.remove("recommended"); }
    } else {
      osHint.textContent = "Available for Mac, Windows, iPhone and iPad.";
    }
  }

  /* ---------------- Scroll reveal ---------------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------------- Screenshot fallback ---------------- */
  // If a screenshot hasn't been captured yet, swap in a tasteful placeholder so
  // the layout never shows a broken-image icon.
  var PH = '<div class="ph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg><span>Screenshot coming soon</span></div>';
  document.querySelectorAll("img.shot").forEach(function (img) {
    img.addEventListener("error", function () {
      var frame = img.parentElement;
      if (frame) { img.remove(); frame.insertAdjacentHTML("beforeend", PH); }
    });
  });

  /* ---------------- Auto-upgrade screenshots → recordings ---------------- */
  // Each img.shot[data-clip] names an OPTIONAL video (e.g. shots/search.mp4).
  // If that file exists, swap in an autoplaying, muted, looping clip; if it's
  // not there yet, the screenshot simply stays. So dropping the .mp4 files in
  // later upgrades the site to real recordings with no code change.
  // Clips only start downloading when their screenshot scrolls near the screen,
  // so they don't slow down the first page load.
  var upgradeShot = function (img) {
    var src = img.getAttribute("data-clip");
    if (!src) { return; }
    var v = document.createElement("video");
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute("playsinline", ""); v.setAttribute("muted", "");
    v.className = img.className; v.setAttribute("aria-label", img.alt || "");
    v.addEventListener("loadeddata", function () {
      if (img.parentElement) { img.replaceWith(v); v.play().catch(function () {}); }
    });
    // On error (no clip yet) do nothing — the screenshot remains.
    v.src = src;
  };
  var shotImgs = document.querySelectorAll("img.shot[data-clip]");
  if ("IntersectionObserver" in window) {
    var shotIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { shotIO.unobserve(en.target); upgradeShot(en.target); }
      });
    }, { rootMargin: "400px 0px" });
    shotImgs.forEach(function (img) { shotIO.observe(img); });
  } else {
    shotImgs.forEach(upgradeShot);
  }

  /* ---------------- "See it in action" showcase ---------------- */
  // A reel of real recordings. It auto-plays the moment it scrolls into view,
  // plays each clip in full, then advances to the next. Video slides advance on
  // the clip's 'ended' event; image slides advance on a short timer. Prev/next
  // and dots jump. No hover-pause (the cursor is usually over it while watching).
  var showcase = document.querySelector(".showcase");
  if (showcase) {
    var slides = Array.prototype.slice.call(showcase.querySelectorAll(".showcase-slide"));
    var dots = Array.prototype.slice.call(showcase.querySelectorAll(".showcase-dot"));
    var caption = showcase.querySelector(".showcase-caption");
    var prevBtn = showcase.querySelector(".showcase-nav.prev");
    var nextBtn = showcase.querySelector(".showcase-nav.next");
    var idx = 0, timer = null, inview = false;
    var IMG_MS = 4200, SAFETY_MS = 45000, END_HOLD_MS = 1500;
    var vidOf = function (i) { return slides[i] ? slides[i].querySelector("video") : null; };
    var clearTimer = function () { if (timer) { clearTimeout(timer); timer = null; } };
    var render = function () {
      slides.forEach(function (s, j) { s.classList.toggle("active", j === idx); });
      dots.forEach(function (d, j) { d.classList.toggle("active", j === idx); });
      if (caption) { caption.textContent = slides[idx].getAttribute("data-caption") || ""; }
    };
    // Play the current slide from the start; advance on the clip's end (videos)
    // or after a short beat (images). A safety cap covers a stalled clip.
    var playCurrent = function () {
      clearTimer();
      var v = vidOf(idx);
      if (v) { v.preload = "auto"; try { v.currentTime = 0; } catch (e) {} v.play().catch(function () {}); timer = setTimeout(next, SAFETY_MS); }
      else { timer = setTimeout(next, IMG_MS); }
      // Only the first clip loads with the page (preload="none" on the rest, for a fast page);
      // warm up the NEXT clip while this one plays so the switch stays smooth.
      var nv = vidOf((idx + 1) % slides.length);
      if (nv && nv.preload !== "auto") { nv.preload = "auto"; try { nv.load(); } catch (e) {} }
    };
    var go = function (i) {
      idx = (i + slides.length) % slides.length;
      render();
      slides.forEach(function (s) { var vv = s.querySelector("video"); if (vv) { try { vv.pause(); } catch (e) {} } });
      if (inview) { playCurrent(); } else { clearTimer(); }
    };
    var next = function () { go(idx + 1); };
    var prev = function () { go(idx - 1); };
    slides.forEach(function (s) {
      var v = s.querySelector("video");
      if (v) { v.addEventListener("ended", function () { if (inview && slides[idx] === s) { clearTimer(); timer = setTimeout(next, END_HOLD_MS); } }); }
    });
    dots.forEach(function (d, j) { d.addEventListener("click", function () { go(j); }); });
    if (prevBtn) { prevBtn.addEventListener("click", prev); }
    if (nextBtn) { nextBtn.addEventListener("click", next); }

    // Enlarge: full-screen the reel so the app text is easy to read on small screens.
    var frame = showcase.querySelector(".showcase-frame");
    var fsEl = function () { return document.fullscreenElement || document.webkitFullscreenElement; };
    var toggleFs = function () {
      if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      var req = frame.requestFullscreen || frame.webkitRequestFullscreen;
      if (req) { req.call(frame); return; }
      // iPhone Safari can only full-screen a <video> itself.
      var v = vidOf(idx); if (v && v.webkitEnterFullscreen) { v.webkitEnterFullscreen(); }
    };
    if (frame) {
      frame.addEventListener("click", function (e) {
        if (e.target.closest(".showcase-nav")) { return; }
        toggleFs();
      });
    }

    render();
    // Auto-play whenever the reel is on screen; pause (to save resources) when it
    // scrolls away, and resume from the current clip when it comes back.
    if ("IntersectionObserver" in window) {
      var sio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && !inview) { inview = true; playCurrent(); }
          else if (!en.isIntersecting && inview) {
            inview = false; clearTimer();
            var v = vidOf(idx); if (v) { try { v.pause(); } catch (e) {} }
          }
        });
      }, { threshold: 0.25 });
      sio.observe(showcase);
    } else {
      inview = true; playCurrent();
    }
  }
})();

/* ============================================================
   Analytics: Microsoft Clarity + lightweight event tracking.
   Clarity is privacy-friendly session analytics (heatmaps + recordings)
   used to understand where visitors hesitate (e.g. the download step).

   >>> TO ACTIVATE: create a free project at https://clarity.microsoft.com,
       copy its Project ID, and paste it below in place of PASTE_CLARITY_ID.
   Until then this block does nothing (no tracking, no errors).
   ============================================================ */
(function () {
  var CLARITY_ID = "yheruwpyeh"; // Microsoft Clarity project ID

  // Load Clarity only when a real ID is set.
  if (CLARITY_ID && CLARITY_ID !== "PASTE_CLARITY_ID") {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", CLARITY_ID);
  }

  // Fire a Clarity custom event (no-op if Clarity isn't loaded yet).
  function track(name) { try { if (window.clarity) { window.clarity("event", name); } } catch (e) {} }

  function onClick(selector, name) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.addEventListener("click", function () { track(name); });
    });
  }

  // Conversion-funnel events: who clicks Download / Buy.
  onClick('a[href*="SemantiNote-mac"]', "download_mac");
  onClick('a[href*="SemantiNote-win"]', "download_win");
  onClick('a[href*="buy.stripe"]', "click_buy");

  // Which button sent them to the download page (hero, pricing, final, …)?
  document.querySelectorAll("[data-track]").forEach(function (el) {
    el.addEventListener("click", function () { track(el.dataset.track); });
  });

  // Download reassurance: briefly show "Downloading… ✓" so the user knows it
  // started (the file downloads without changing the page, which otherwise looks
  // like nothing happened — and made Clarity flag a false "dead click").
  document.querySelectorAll('a[href*="SemantiNote-mac"], a[href*="SemantiNote-win"]').forEach(function (a) {
    a.addEventListener("click", function () {
      if (a.dataset.dlBusy) { return; }
      a.dataset.dlBusy = "1";
      var original = a.innerHTML;
      a.innerHTML = "Download started ✓";
      a.style.pointerEvents = "none";
      a.style.opacity = "0.85";
      setTimeout(function () {
        a.innerHTML = original;
        a.style.pointerEvents = "";
        a.style.opacity = "";
        delete a.dataset.dlBusy;
      }, 5000);
    });
  });

  // "Did they watch the demos?" — fire once when a feature demo scrolls into view
  // (the index hero clip is excluded so this reflects real demo engagement).
  var demoFired = false;
  var shots = document.querySelectorAll('img.shot[data-clip]');
  if (shots.length && "IntersectionObserver" in window) {
    var dobs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && !demoFired) { demoFired = true; track("demo_viewed"); }
      });
    }, { threshold: 0.4 });
    shots.forEach(function (s) {
      if ((s.getAttribute("src") || "").indexOf("hero") === -1) { dobs.observe(s); }
    });
  }

  // Homepage demo reel sits in the hero (always seen), so track real interest:
  // the first time a visitor clicks through the clips.
  var reelFired = false;
  document.querySelectorAll(".showcase-nav, .showcase-dot").forEach(function (b) {
    b.addEventListener("click", function () {
      if (!reelFired) { reelFired = true; track("demo_clicked"); }
    });
  });

  var slug = function (s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40); };

  // Which demo clips people pick by hand (‹ › or a dot) — e.g. "slide_diagrams", "slide_quick_ask".
  document.querySelectorAll(".showcase-nav, .showcase-dot").forEach(function (b) {
    b.addEventListener("click", function () {
      setTimeout(function () {
        var d = document.querySelector(".showcase-dot.active");
        if (d) { track("slide_" + slug(d.getAttribute("aria-label"))); }
      }, 0);
    });
  });
  onClick(".showcase-expand", "demo_enlarged");

  // How far down people read: each feature / section fires once when half of it is on screen
  // ("seen_f_diagrams" on the homepage, "seen_diagrams" on the Features page, "seen_pricing", …).
  if ("IntersectionObserver" in window) {
    var seenObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        // half of it on screen — or, for a section taller than the screen, it fills half the screen
        if (en.isIntersecting && (en.intersectionRatio >= 0.5 || en.intersectionRect.height >= window.innerHeight * 0.5)) {
          track("seen_" + slug(en.target.id)); seenObs.unobserve(en.target);
        }
      });
    }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5] });
    document.querySelectorAll(".feat-row[id], section[id]").forEach(function (el) { seenObs.observe(el); });
  }

  // Which questions people open — e.g. "faq_is_it_really_free".
  document.querySelectorAll("details").forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) { var q = d.querySelector("summary"); track("faq_" + slug(q ? q.textContent : "")); }
    });
  });

  // Tag each session with the visitor's computer, so recordings can be filtered by Mac / Windows / phone.
  try {
    var ua = navigator.userAgent || "";
    var os = /iPhone|iPad|Android/i.test(ua) ? "phone" : /Mac/i.test(ua) ? "mac" : /Win/i.test(ua) ? "windows" : "other";
    if (window.clarity) { window.clarity("set", "os", os); }
  } catch (e) {}

  // App Store taps (iPhone/iPad app) count as downloads too.
  document.querySelectorAll("a[data-appstore]").forEach(function (a) {
    a.addEventListener("click", function () { try { if (window.clarity) { window.clarity("event", "download_ios"); window.clarity("upgrade", "download"); } } catch (e) {} });
  });

  // Keep the recordings of sessions that downloaded or went to buy (Clarity samples the rest).
  document.querySelectorAll('a[href*="SemantiNote-mac"], a[href*="SemantiNote-win"], a[href*="buy.stripe"]').forEach(function (a) {
    a.addEventListener("click", function () { try { if (window.clarity) { window.clarity("upgrade", /stripe/.test(a.href) ? "buy" : "download"); } } catch (e) {} });
  });
})();
