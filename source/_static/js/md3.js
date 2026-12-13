// Material Design 3 behaviour of the documentation site (aursu/minio):
//   - --appbar-h: the height of the sticky app bar, for the sticky sidebar,
//     the table of contents and anchor offsets;
//   - the navigation drawer: on wide screens the menu button collapses it and
//     the choice is kept (localStorage "docs-drawer"); on narrow screens it
//     opens as a modal drawer over a scrim, closed by the scrim, the close
//     button or Escape, and the choice is never kept;
//   - the table of contents follows the reading position: the link of the
//     section being read is marked, with a sliding indicator.
(function () {
  "use strict";

  var root = document.documentElement;
  var WIDE = "(min-width: 992px)"; // the theme's lg breakpoint
  var wide = window.matchMedia(WIDE);
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // ------------------------------------------------------------------
  // App bar height
  // ------------------------------------------------------------------
  var appbar = document.querySelector(".appbar");

  function setAppbarHeight() {
    if (appbar) {
      root.style.setProperty("--appbar-h", appbar.offsetHeight + "px");
    }
  }

  setAppbarHeight();
  if (appbar && "ResizeObserver" in window) {
    new ResizeObserver(setAppbarHeight).observe(appbar);
  } else {
    window.addEventListener("resize", setAppbarHeight);
  }

  // ------------------------------------------------------------------
  // Navigation drawer
  // ------------------------------------------------------------------
  var toggle = document.getElementById("drawer-toggle");
  var drawer = document.getElementById("docs-drawer");

  function modalOpen() {
    return root.classList.contains("doc-active");
  }

  function syncToggle() {
    if (!toggle) return;
    var open = wide.matches ? !root.classList.contains("drawer-collapsed") : modalOpen();
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Hide navigation" : "Show navigation");
  }

  function closeModal() {
    root.classList.remove("doc-active");
    document.querySelectorAll(".aside-backdrop").forEach(function (el) {
      el.remove();
    });
    syncToggle();
  }

  function openModal() {
    root.classList.add("doc-active");
    // The theme's own close handlers remove .aside-backdrop too.
    var scrim = document.createElement("div");
    scrim.className = "aside-backdrop";
    scrim.addEventListener("click", closeModal);
    drawer.insertAdjacentElement("afterend", scrim);
    var current = drawer.querySelector("a.current") || drawer.querySelector("a");
    if (current) current.focus({ preventScroll: true });
    syncToggle();
  }

  if (toggle && drawer) {
    toggle.addEventListener("click", function (event) {
      if (event.button !== 0) return;
      if (wide.matches) {
        var collapsed = root.classList.toggle("drawer-collapsed");
        try {
          localStorage.setItem("docs-drawer", collapsed ? "collapsed" : "open");
        } catch (e) {}
        syncToggle();
      } else if (modalOpen()) {
        closeModal();
      } else {
        openModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && modalOpen()) {
        closeModal();
        toggle.focus();
      }
    });

    // Crossing the breakpoint: a modal drawer closes; wide screens get the
    // kept choice back.
    wide.addEventListener("change", function () {
      closeModal();
      var kept = null;
      try { kept = localStorage.getItem("docs-drawer"); } catch (e) {}
      root.classList.toggle("drawer-collapsed", wide.matches && kept === "collapsed");
      syncToggle();
    });

    // The theme's close button and its backdrop handler.
    document.querySelectorAll(".hide-aside").forEach(function (el) {
      el.addEventListener("click", function () {
        setTimeout(syncToggle, 0);
      });
    });

    syncToggle();
  }

  // ------------------------------------------------------------------
  // Table of contents: the section being read
  // ------------------------------------------------------------------
  function initScrollSpy() {
    var toc = document.querySelector("#table-of-contents > ul");
    if (!toc) return;

    var links = Array.prototype.slice.call(
      toc.querySelectorAll('a.reference.internal[href^="#"]')
    );
    var entries = [];
    links.forEach(function (link) {
      var id = decodeURIComponent(link.getAttribute("href").slice(1));
      var target = document.getElementById(id);
      if (target) entries.push({ link: link, target: target });
    });
    if (entries.length === 0) return;

    var indicator = document.createElement("span");
    indicator.className = "toc-indicator";
    indicator.setAttribute("aria-hidden", "true");
    toc.appendChild(indicator);

    var active = null;

    function moveIndicator(link) {
      if (!link || toc.offsetParent === null) {
        indicator.style.opacity = "0";
        return;
      }
      var tocBox = toc.getBoundingClientRect();
      var box = link.getBoundingClientRect();
      indicator.style.opacity = "1";
      indicator.style.height = box.height + "px";
      indicator.style.transform = "translateY(" + (box.top - tocBox.top) + "px)";
    }

    function update() {
      // The anchor offset (scroll-padding-top), plus a little.
      var offset = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + 8;
      var current = entries[0];
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].target.getBoundingClientRect().top - offset <= 0) {
          current = entries[i];
        } else {
          break;
        }
      }
      // At the end of the page the last sections cannot reach the top.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = entries[entries.length - 1];
      }
      if (current.link !== active) {
        if (active) {
          active.classList.remove("is-active");
          active.removeAttribute("aria-current");
        }
        active = current.link;
        active.classList.add("is-active");
        active.setAttribute("aria-current", "location");
      }
      moveIndicator(active);
    }

    var queued = false;
    function schedule() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () {
        queued = false;
        update();
      });
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
  }

  // main.js moves the table of contents into the aside on DOMContentLoaded
  // (both scripts are deferred and run before it); start after that, once.
  var spyStarted = false;
  function startScrollSpy() {
    if (spyStarted) return;
    spyStarted = true;
    setTimeout(initScrollSpy, 0);
  }
  if (document.readyState === "complete") {
    startScrollSpy();
  } else {
    window.addEventListener("DOMContentLoaded", startScrollSpy);
    window.addEventListener("load", startScrollSpy);
  }

  // Smooth scrolling to anchors only when motion is welcome.
  function syncScrollBehavior() {
    root.style.scrollBehavior = reduceMotion.matches ? "auto" : "smooth";
  }
  syncScrollBehavior();
  reduceMotion.addEventListener("change", syncScrollBehavior);
})();
