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

// Material Design 3 page components (step 3):
//   - a snackbar confirms a copy from a code block (sphinx-copybutton marks
//     its button with the class "success");
//   - a back-to-top FAB appears after the first screen;
//   - a ripple on buttons, links of the app bar and the drawer, tabs and
//     the FAB, from the primary button only and not under reduced motion;
//   - an indicator that slides between the tabs of a tab set.
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function onReady(fn) {
    var done = false;
    function run() {
      if (done) return;
      done = true;
      fn();
    }
    if (document.readyState === "complete") {
      setTimeout(run, 0);
    } else {
      window.addEventListener("DOMContentLoaded", function () { setTimeout(run, 0); });
      window.addEventListener("load", run);
    }
  }

  // ------------------------------------------------------------------
  // Snackbar
  // ------------------------------------------------------------------
  var snackbar = null;
  var snackbarTimer = null;

  function showSnackbar(text) {
    if (!snackbar) {
      snackbar = document.createElement("div");
      snackbar.className = "md3-snackbar";
      snackbar.setAttribute("role", "status");
      snackbar.setAttribute("aria-live", "polite");
      document.body.appendChild(snackbar);
    }
    snackbar.textContent = text;
    // Restart the entry transition when a second copy follows quickly.
    snackbar.classList.remove("is-visible");
    void snackbar.offsetWidth;
    snackbar.classList.add("is-visible");
    clearTimeout(snackbarTimer);
    snackbarTimer = setTimeout(function () {
      snackbar.classList.remove("is-visible");
    }, 2500);
  }

  function watchCopyButtons() {
    if (!("MutationObserver" in window)) return;
    var observer = new MutationObserver(function (records) {
      records.forEach(function (record) {
        var el = record.target;
        if (el.classList.contains("success") &&
            !(record.oldValue || "").split(/\s+/).includes("success")) {
          showSnackbar("Copied to clipboard");
        }
      });
    });
    document.querySelectorAll("button.copybtn").forEach(function (button) {
      observer.observe(button, { attributes: true, attributeFilter: ["class"], attributeOldValue: true });
    });
  }

  // ------------------------------------------------------------------
  // Back-to-top FAB
  // ------------------------------------------------------------------
  function addFab() {
    var fab = document.createElement("button");
    fab.type = "button";
    fab.className = "md3-fab";
    fab.setAttribute("aria-label", "Back to top");
    fab.title = "Back to top";
    fab.tabIndex = -1;
    document.body.appendChild(fab);

    var visible = false;
    function update() {
      var show = window.scrollY > window.innerHeight;
      if (show !== visible) {
        visible = show;
        fab.classList.toggle("is-visible", show);
        fab.tabIndex = show ? 0 : -1;
      }
    }

    var queued = false;
    window.addEventListener("scroll", function () {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () {
        queued = false;
        update();
      });
    }, { passive: true });

    fab.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
      var brand = document.querySelector(".appbar__brand");
      if (brand) brand.focus({ preventScroll: true });
    });

    update();
  }

  // ------------------------------------------------------------------
  // Ripple
  // ------------------------------------------------------------------
  var RIPPLE_HOSTS = ".appbar__icon, .appbar__link, .docs a, .sd-tab-set > label, button.copybtn, .md3-fab";

  function addRipples() {
    document.querySelectorAll(RIPPLE_HOSTS).forEach(function (el) {
      el.classList.add("md3-ripple-host");
    });

    document.addEventListener("pointerdown", function (event) {
      if (event.button !== 0 || reduceMotion.matches) return;
      var host = event.target.closest && event.target.closest(".md3-ripple-host");
      if (!host) return;
      var box = host.getBoundingClientRect();
      var size = Math.max(box.width, box.height) * 2;
      var ripple = document.createElement("span");
      ripple.className = "md3-ripple";
      ripple.style.width = ripple.style.height = size + "px";
      ripple.style.left = (event.clientX - box.left - size / 2) + "px";
      ripple.style.top = (event.clientY - box.top - size / 2) + "px";
      host.appendChild(ripple);
      ripple.addEventListener("animationend", function () { ripple.remove(); });
    });
  }

  // ------------------------------------------------------------------
  // Tab indicator
  // ------------------------------------------------------------------
  function addTabIndicators() {
    document.querySelectorAll(".sd-tab-set").forEach(function (set) {
      var indicator = document.createElement("span");
      indicator.className = "md3-tab-indicator";
      indicator.setAttribute("aria-hidden", "true");
      set.appendChild(indicator);
      set.classList.add("md3-tabs");

      function move() {
        var input = set.querySelector(":scope > input:checked");
        var label = input && input.nextElementSibling;
        if (!label || set.offsetParent === null) return;
        indicator.style.width = label.offsetWidth + "px";
        indicator.style.transform = "translate(" + label.offsetLeft + "px, " +
          (label.offsetTop + label.offsetHeight - 3) + "px)";
      }

      set.addEventListener("change", move);
      window.addEventListener("resize", move);
      // A tab set inside another tab's content has no size until shown.
      document.addEventListener("change", function (event) {
        if (event.target.closest(".sd-tab-set") !== set) setTimeout(move, 0);
      });
      move();
    });
  }

  onReady(function () {
    watchCopyButtons();
    addFab();
    addRipples();
    addTabIndicators();
  });
})();
