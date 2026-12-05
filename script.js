/* =========================================================
   COFFEE SHOP TEMPLATE — interactions
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  /* -------------------------------------------------------
     MENU DATA — edit prices/descriptions here
     ------------------------------------------------------- */
  const MENU = {
    classic: [
      { n: "Espresso", d: "Bold, clean, pulled to order.", p: ["3.00", "3.50", "—"] },
      { n: "Latte", d: "Espresso and silky steamed milk.", p: ["4.25", "4.75", "5.25"] },
      { n: "Cappuccino", d: "Equal parts espresso, milk and foam.", p: ["4.00", "4.50", "5.00"] },
      { n: "Chai Latte", d: "Warm spice, steamed milk.", p: ["4.25", "4.75", "5.25"] },
      { n: "Mocha", d: "Espresso, chocolate, steamed milk.", p: ["4.50", "5.00", "5.50"] },
      { n: "Cold Brew", d: "Slow-steeped, smooth and strong.", p: ["4.00", "4.50", "5.00"] },
    ],
    signature: [
      { n: "House Mocha", d: "Dark chocolate with a hint of cinnamon.", p: ["4.75", "5.25", "5.75"], tag: "Fan fave" },
      { n: "White Mocha", d: "White chocolate, espresso, steamed milk.", p: ["4.75", "5.25", "5.75"] },
      { n: "Honey Oat Latte", d: "Local honey and oat milk.", p: ["4.75", "5.25", "5.75"] },
      { n: "Caramel Macchiato", d: "Vanilla, milk, espresso, caramel drizzle.", p: ["4.75", "5.25", "5.75"] },
      { n: "Cortado", d: "Espresso cut with a little warm milk.", p: ["4.00", "—", "—"] },
      { n: "Mint Mocha", d: "Cool, creamy and made for the patio.", p: ["4.75", "5.25", "5.75"], tag: "Seasonal" },
    ],
    blended: [
      { n: "Dark Chocolate", d: "Blended espresso and dark chocolate.", p: ["5.25", "5.75", "6.25"] },
      { n: "Caramel", d: "Blended caramel and espresso.", p: ["5.25", "5.75", "6.25"] },
      { n: "Cookies & Cream", d: "Cookies and cream, blended cold.", p: ["5.25", "5.75", "6.25"] },
      { n: "Coconut Mocha", d: "Espresso, chocolate and coconut.", p: ["5.25", "5.75", "6.25"] },
    ],
    eat: [
      { n: "Oatmeal", d: "Hearty, warm and ready to go.", p: ["", "", "5.95"] },
      { n: "Granola Bowl", d: "Yogurt, granola and fresh fruit.", p: ["", "", "6.50"] },
      { n: "Avocado Toast", d: "Sourdough, avocado, chili flake.", p: ["", "", "8.50"] },
      { n: "Pastries", d: "Ask what came out fresh this morning.", p: ["", "", "Daily"] },
    ],
  };

  /* -------------------------------------------------------
     PRELOADER
     ------------------------------------------------------- */
  const loader = $(".loader");
  const count = $(".loader__count");
  const bar = $(".loader__bar i");

  function finishLoading() {
    document.body.classList.remove("is-loading");
    document.body.classList.add("is-ready");
  }

  if (reduceMotion || !loader) {
    loader && loader.remove();
    finishLoading();
  } else {
    const duration = 1700;
    let start = null;
    const tick = (t) => {
      if (!start) start = t;
      const p = clamp((t - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      count.textContent = Math.round(eased * 100);
      bar.style.transform = `scaleX(${eased})`;
      if (p < 1) return requestAnimationFrame(tick);
      loader.classList.add("is-leaving");
      setTimeout(() => {
        loader.classList.add("is-done");
        setTimeout(finishLoading, 350);
        setTimeout(() => loader.remove(), 1300);
      }, 450);
    };
    requestAnimationFrame(tick);
  }

  /* -------------------------------------------------------
     CUSTOM CURSOR
     ------------------------------------------------------- */
  const cursor = $(".cursor");
  const dot = $(".cursor-dot");
  const label = $(".cursor__label");
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  const ring = { x: mouse.x, y: mouse.y };

  if (finePointer && !reduceMotion) {
    addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      dot.style.transform = `translate(${mouse.x}px, ${mouse.y}px)`;
    });
    document.addEventListener("mouseleave", () => { cursor.classList.add("is-hidden"); dot.classList.add("is-hidden"); });
    document.addEventListener("mouseenter", () => { cursor.classList.remove("is-hidden"); dot.classList.remove("is-hidden"); });

    $$("[data-cursor]").forEach((el) => {
      el.addEventListener("mouseenter", () => { label.textContent = el.dataset.cursor; cursor.classList.add("is-active"); });
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-active"));
    });
  } else {
    cursor && cursor.remove();
    dot && dot.remove();
  }

  /* -------------------------------------------------------
     MAGNETIC BUTTONS
     ------------------------------------------------------- */
  if (finePointer && !reduceMotion) {
    $$(".magnetic").forEach((btn) => {
      const inner = btn.querySelector("span");
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
        inner.style.transform = `translate(${x * 0.12}px, ${y * 0.15}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transition = "transform .6s cubic-bezier(.16,1,.3,1), color .5s";
        btn.style.transform = "";
        inner.style.transition = "transform .6s cubic-bezier(.16,1,.3,1)";
        inner.style.transform = "";
        setTimeout(() => { btn.style.transition = ""; inner.style.transition = ""; }, 600);
      });
    });
  }

  /* -------------------------------------------------------
     HERO ART TILT
     ------------------------------------------------------- */
  const tilt = $("[data-tilt]");
  if (tilt && finePointer && !reduceMotion) {
    const img = tilt.querySelector("img");
    tilt.addEventListener("mousemove", (e) => {
      const r = tilt.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      img.style.transform = `perspective(900px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) scale(1.03)`;
    });
    tilt.addEventListener("mouseleave", () => (img.style.transform = ""));
  }

  /* -------------------------------------------------------
     NAV + OVERLAY
     ------------------------------------------------------- */
  const nav = $(".nav");
  const toggle = $(".nav__toggle");
  const overlay = $(".overlay");
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    overlay.setAttribute("aria-hidden", !open);
  };
  toggle.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$(".overlay a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  /* -------------------------------------------------------
     MOBILE HERO — size each headline line to fill the width
     ------------------------------------------------------- */
  const heroTitle = $(".hero__title");
  const fitHero = () => {
    if (!heroTitle) return;
    const lines = $$(".line", heroTitle);
    if (innerWidth > 860) { lines.forEach((l) => { l.style.fontSize = ""; l.style.letterSpacing = ""; }); return; }
    const avail = heroTitle.clientWidth * 0.97;
    const SCALE = 0.8; // 1 = biggest possible; lower = smaller text (letter-spacing fills the rest)
    lines.forEach((l) => {
      const inner = l.firstElementChild;
      l.style.fontSize = "100px";
      l.style.letterSpacing = "0px";
      const w = inner.offsetWidth;
      if (!w) return;
      const size = Math.floor((100 * avail * SCALE) / w);
      l.style.fontSize = `${size}px`;
      const chars = inner.textContent.length;
      const gap = avail - inner.offsetWidth;
      if (chars > 1 && gap > 0) l.style.letterSpacing = `${gap / chars}px`;
    });
  };
  fitHero();
  addEventListener("resize", fitHero);
  addEventListener("load", fitHero);
  document.fonts && document.fonts.ready.then(fitHero);

  /* -------------------------------------------------------
     TEXT SPLITTING
     ------------------------------------------------------- */
  // Split headings into chars (keeps <em> styling)
  function splitChars(el) {
    let i = 0;
    const walk = (node, target) => {
      node.childNodes.forEach((child) => {
        if (child.nodeType === 3) {
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return target.appendChild(document.createTextNode(" "));
            const w = document.createElement("span");
            w.className = "word";
            [...part].forEach((ch) => {
              const c = document.createElement("span");
              c.className = "char";
              c.textContent = ch;
              c.style.transitionDelay = `${i++ * 0.025}s`;
              w.appendChild(c);
            });
            target.appendChild(w);
          });
        } else if (child.nodeType === 1) {
          const clone = child.cloneNode(false);
          walk(child, clone);
          target.appendChild(clone);
        }
      });
    };
    const frag = document.createDocumentFragment();
    walk(el, frag);
    el.innerHTML = "";
    el.appendChild(frag);
  }
  $$(".split").forEach(splitChars);

  // Split paragraph into words for scroll-scrubbed highlight
  const scrub = $(".scrub");
  let scrubWords = [];
  if (scrub) {
    scrub.innerHTML = scrub.textContent
      .trim()
      .split(/\s+/)
      .map((w) => `<span class="w">${w}</span>`)
      .join(" ");
    scrubWords = $$(".w", scrub);
  }

  /* -------------------------------------------------------
     TILE BAND (SVG line drawing)
     ------------------------------------------------------- */
  const tileRow = $(".tileband__row");
  if (tileRow) {
    const tileSVG = `
      <svg viewBox="0 0 100 100" class="spin">
        <rect class="draw" pathLength="1" x="0.5" y="0.5" width="99" height="99"/>
        <path class="draw" pathLength="1" d="M32 32 A18 18 0 0 1 68 32 A18 18 0 0 1 68 68 A18 18 0 0 1 32 68 A18 18 0 0 1 32 32 Z"/>
        <path class="draw" pathLength="1" d="M41 41 A9 9 0 0 1 59 41 A9 9 0 0 1 59 59 A9 9 0 0 1 41 59 A9 9 0 0 1 41 41 Z"/>
        <path class="draw" pathLength="1" d="M0 18 A18 18 0 0 0 18 0 M82 0 A18 18 0 0 0 100 18 M100 82 A18 18 0 0 0 82 100 M18 100 A18 18 0 0 0 0 82"/>
        <path class="draw" pathLength="1" d="M50 4 L56 10 L50 16 L44 10 Z M96 50 L90 56 L84 50 L90 44 Z M50 96 L44 90 L50 84 L56 90 Z M4 50 L10 44 L16 50 L10 56 Z"/>
        <circle class="dot" cx="50" cy="50" r="3"/>
      </svg>`;
    const n = Math.ceil(innerWidth / 140) + 1;
    tileRow.innerHTML = Array.from({ length: n }, () => tileSVG).join("");
  }

  /* -------------------------------------------------------
     MENU TABS
     ------------------------------------------------------- */
  const list = $("[data-list]");
  const tabs = $$(".tab");
  const indicator = $(".tab__indicator");

  const moveIndicator = (tab) => {
    if (!indicator) return;
    indicator.style.width = `${tab.offsetWidth}px`;
    indicator.style.transform = `translateX(${tab.offsetLeft}px)`;
  };

  const renderMenu = (key) => {
    list.innerHTML = MENU[key]
      .map(
        (item, i) => `
        <li class="menu__item" style="animation-delay:${i * 0.07}s">
          <span class="n">${item.n}${item.tag ? `<span class="tag">${item.tag}</span>` : ""}<span class="d">${item.d}</span></span>
          ${item.p.map((p) => `<span class="p">${p}</span>`).join("")}
        </li>`
      )
      .join("");
  };

  let switching = false;
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      if (tab.classList.contains("is-active") || switching) return;
      switching = true;
      tabs.forEach((t) => { t.classList.remove("is-active"); t.setAttribute("aria-selected", "false"); });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      moveIndicator(tab);
      const items = $$(".menu__item", list);
      items.forEach((it, i) => { it.style.animationDelay = `${i * 0.03}s`; it.classList.add("out"); });
      setTimeout(() => { renderMenu(tab.dataset.tab); switching = false; }, reduceMotion ? 0 : 300 + items.length * 30);
    });
  });
  renderMenu("classic");
  requestAnimationFrame(() => moveIndicator($(".tab.is-active")));
  addEventListener("resize", () => moveIndicator($(".tab.is-active")));
  document.fonts && document.fonts.ready.then(() => moveIndicator($(".tab.is-active")));

  /* -------------------------------------------------------
     REVEAL ON SCROLL
     ------------------------------------------------------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    },
    { threshold: 0.2, rootMargin: "0px 0px -8% 0px" }
  );
  $$(".reveal, .clip-reveal, .split, .tileband, .footer__word").forEach((el) => io.observe(el));

  /* -------------------------------------------------------
     MARQUEE (constant speed, fixed direction)
     ------------------------------------------------------- */
  const rows = $$(".marquee__row").map((row) => {
    const track = row.querySelector(".marquee__track");
    // duplicate for seamless loop
    for (let i = 0; i < 2; i++) row.appendChild(track.cloneNode(true));
    return { row, tracks: $$(".marquee__track", row), dir: +row.dataset.dir, x: 0, w: 0 };
  });
  const measureMarquee = () => rows.forEach((r) => (r.w = r.tracks[0].offsetWidth));
  measureMarquee();
  addEventListener("resize", measureMarquee);
  document.fonts && document.fonts.ready.then(measureMarquee);

  /* -------------------------------------------------------
     HORIZONTAL GALLERY
     ------------------------------------------------------- */
  const gallery = $(".gallery");
  const gTrack = $(".gallery__track");
  const gBar = $(".gallery__progress i");
  const gIntro = $(".gallery__intro");
  const horizontalOK = () => innerWidth > 760;

  const sizeGallery = () => {
    if (!horizontalOK()) { gallery.style.height = ""; gIntro.style.opacity = ""; gIntro.style.transform = ""; return; }
    const dist = gTrack.scrollWidth - innerWidth;
    gallery.style.height = `${dist + innerHeight}px`;
  };
  addEventListener("load", sizeGallery);
  addEventListener("resize", sizeGallery);
  sizeGallery();

  /* -------------------------------------------------------
     TOUCH: colorize photos when they're in the middle of the screen
     ------------------------------------------------------- */
  if (window.matchMedia("(hover: none)").matches) {
    const colorIO = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("is-color", e.isIntersecting)),
      { rootMargin: "-30% -15% -30% -15%", threshold: 0 }
    );
    $$(".story__wide, .pop__img, .card--img").forEach((el) => colorIO.observe(el));
  }

  /* -------------------------------------------------------
     SWIPE HINTS — fade out once the user starts swiping
     ------------------------------------------------------- */
  const hideHintOnScroll = (scroller, hint) => {
    if (!scroller || !hint) return;
    scroller.addEventListener("scroll", () => {
      if (scroller.scrollLeft > 30) hint.classList.add("is-seen");
    }, { passive: true });
  };
  hideHintOnScroll($(".popular__grid"), $(".hint--popular"));
  hideHintOnScroll(gTrack, $(".hint--gallery"));

  /* -------------------------------------------------------
     OPEN / CLOSED STATUS (Pacific time, 6am–7pm daily)
     ------------------------------------------------------- */
  // Set your hours (24h clock) and time zone here
  const OPEN_HOUR = 6, CLOSE_HOUR = 19;
  const TIME_ZONE = "America/Los_Angeles";
  const updateStatus = () => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: TIME_ZONE, hour: "numeric", minute: "numeric", hour12: false,
    }).formatToParts(new Date());
    const h = +parts.find((p) => p.type === "hour").value % 24;
    const open = h >= OPEN_HOUR && h < CLOSE_HOUR;
    $$(".open-status").forEach((el) => {
      el.textContent = open ? "Open now · until 7 PM" : "Closed · opens 6 AM";
    });
    $(".pulse").classList.toggle("is-closed", !open);
  };
  updateStatus();
  setInterval(updateStatus, 60000);

  /* -------------------------------------------------------
     MAIN LOOP — scroll-driven effects
     ------------------------------------------------------- */
  const parallaxEls = $$("[data-speed]");
  const footerYear = $(".year");
  if (footerYear) footerYear.textContent = new Date().getFullYear();

  let navY = scrollY;

  function frame() {
    const y = scrollY;
    const vh = innerHeight;

    // cursor ring follow
    if (cursor && cursor.isConnected) {
      ring.x = lerp(ring.x, mouse.x, 0.18);
      ring.y = lerp(ring.y, mouse.y, 0.18);
      cursor.style.transform = `translate(${ring.x}px, ${ring.y}px)`;
    }

    // nav hide/show
    if (Math.abs(y - navY) > 8) {
      nav.classList.toggle("is-hidden", y > navY && y > 200 && !document.body.classList.contains("menu-open"));
      navY = y;
    }

    if (!reduceMotion) {
      // marquee
      const MARQUEE_SPEED = 0.6; // pixels per frame
      rows.forEach((r) => {
        r.x -= MARQUEE_SPEED * r.dir;
        if (r.w) {
          if (r.x <= -r.w) r.x += r.w;
          if (r.x > 0) r.x -= r.w;
        }
        r.tracks.forEach((t) => (t.style.transform = `translate3d(${r.x}px,0,0)`));
      });

      // parallax
      parallaxEls.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const offset = r.top + r.height / 2 - vh / 2;
        el.style.transform = `translate3d(0, ${offset * -+el.dataset.speed}px, 0)`;
      });
    }

    // scrubbed words
    if (scrub) {
      const r = scrub.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
      const on = Math.floor(p * scrubWords.length * 1.05);
      scrubWords.forEach((w, i) => w.classList.toggle("on", i < on));
    }

    // horizontal gallery
    if (horizontalOK()) {
      const r = gallery.getBoundingClientRect();
      const total = gallery.offsetHeight - vh;
      const p = clamp(-r.top / total, 0, 1);
      const dist = gTrack.scrollWidth - innerWidth;
      gTrack.style.transform = `translate3d(${-p * dist}px,0,0)`;
      gBar.style.transform = `scaleX(${p})`;
      gIntro.style.opacity = 1 - clamp((p - 0.05) / 0.2, 0, 0.85);
      gIntro.style.transform = `translate3d(${-p * 120}px,0,0)`;
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
