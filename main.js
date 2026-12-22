/* YourBrand – site scripts (no libraries needed) */

/* Business details from config.js */
(function () {
  const c = SITE_CONFIG;
  if (c.brand !== "YourBrand") {
    const swap = (s) => s.split("YourBrand").join(c.brand);
    document.title = swap(document.title);
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) if (walk.currentNode.data.includes("YourBrand")) walk.currentNode.data = swap(walk.currentNode.data);
    document.querySelectorAll('[aria-label*="YourBrand"]').forEach((e) => e.setAttribute("aria-label", swap(e.getAttribute("aria-label"))));
  }
  if (c.phone !== "918857817192") {
    const local = c.phone.replace(/^91(?=\d{10}$)/, "");
    const show = local.length === 10 ? "+91 " + local.slice(0, 5) + " " + local.slice(5) : "+" + c.phone;
    document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
      a.href = "tel:+" + c.phone;
      if (/\d{5}/.test(a.textContent)) a.textContent = show;
    });
    document.querySelectorAll('a[href*="wa.me/"]').forEach((a) => (a.href = a.href.replace(/wa\.me\/\d+/, "wa.me/" + c.phone)));
  }
  if (c.email) document.querySelectorAll("[data-email]").forEach((li) => {
    const a = li.querySelector("a");
    a.href = "mailto:" + c.email;
    a.textContent = c.email;
    li.hidden = false;
  });
  const photos = { founder: [c.founderPhoto, "Shaunak Kathavate"], cofounder: [c.cofounderPhoto, "Pranav Pyati"] };
  document.querySelectorAll("[data-photo]").forEach((box) => {
    const [src, alt] = photos[box.dataset.photo];
    if (!src) return;
    const img = new Image();
    img.alt = alt;
    img.src = src;
    box.appendChild(img);
  });

  // Sample design slider
  const slides = document.querySelector(".slides");
  document.querySelectorAll("[data-slide]").forEach((b) => b.addEventListener("click", () => {
    const step = slides.firstElementChild.offsetWidth + 24;
    const max = slides.scrollWidth - slides.clientWidth;
    const dir = Number(b.dataset.slide);
    let to = slides.scrollLeft + dir * step;
    if (dir > 0 && slides.scrollLeft >= max - 4) to = 0;
    if (dir < 0 && slides.scrollLeft <= 4) to = max;
    slides.scrollTo({ left: to, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }));

  // Tool stack
  const nodes = [...document.querySelectorAll(".node")];
  nodes.forEach((n) => n.addEventListener("click", () => {
    nodes.forEach((m) => m.setAttribute("aria-pressed", String(m === n)));
    document.querySelector(".hub b").textContent = n.textContent;
    document.querySelector(".hub p").textContent = n.dataset.tools;
  }));

  // Close the Connect menu when clicking elsewhere
  const connect = document.querySelector(".connect");
  document.addEventListener("click", (e) => { if (!connect.contains(e.target)) connect.open = false; });
})();

(function () {
  // Mobile menu
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  // Footer year
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll progress bar + header shadow
  const header = document.querySelector(".site-header");
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  let ticking = false;
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0) + ")";
    if (header) header.classList.toggle("scrolled", scrollY > 8);
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Count-up numbers
  const countUp = (el) => {
    const target = parseFloat(el.dataset.count);
    if (reduceMotion) { el.textContent = target; return; }
    const dur = 1400;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // Scroll reveal (works on every page that uses these components)
  const revealSel = ".section-head, .own-cards article, .stat, .founder, .ind, .steps li";
  const groups = new Map();
  document.querySelectorAll(revealSel).forEach((el) => {
    if (el.closest(".hero")) return;
    el.classList.add("reveal");
    const siblings = groups.get(el.parentElement) || 0;
    el.style.setProperty("--d", Math.min(siblings, 6) * 0.08 + "s");
    groups.set(el.parentElement, siblings + 1);
  });

  const counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        el.classList.add("in");
        io.unobserve(el);
        // hand back to the element's own hover transitions once revealed
        const done = (ev) => {
          if (ev.target !== el || ev.propertyName !== "transform") return;
          el.removeEventListener("transitionend", done);
          el.classList.remove("reveal", "in");
          el.style.removeProperty("--d");
        };
        el.addEventListener("transitionend", done);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        // hero chips appear after their entrance animation
        setTimeout(() => countUp(e.target), e.target.closest(".hero") ? 900 : 0);
        cio.unobserve(e.target);
      });
    }, { threshold: 0.5 });
    counters.forEach((el) => cio.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
    counters.forEach((el) => (el.textContent = el.dataset.count));
  }

  // Cursor-following glow on cards
  if (!reduceMotion) {
    document.querySelectorAll(".card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - r.left + "px");
        card.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
  }

  // Tabs (project desk)
  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (e) => {
        const dir = /Right|Down/.test(e.key) ? 1 : /Left|Up/.test(e.key) ? -1 : 0;
        if (!/^Arrow/.test(e.key)) return;
        e.preventDefault();
        const next = tabs[(i + dir + tabs.length) % tabs.length];
        next.focus();
        select(next);
      });
    });
  });

  // Mega menus: hover on desktop, button everywhere
  const megas = [...document.querySelectorAll(".has-mega")];
  const setMega = (li, open) => {
    li.classList.toggle("open", open);
    li.querySelector(".mega-btn").setAttribute("aria-expanded", String(open));
  };
  const wide = window.matchMedia("(min-width: 1021px)");
  const canHover = window.matchMedia("(hover: hover) and (min-width: 1021px)");
  megas.forEach((li) => {
    li.querySelector(".mega-btn").addEventListener("click", (e) => {
      // a mouse user already opened it by hovering, so a click shouldn't close it
      const open = canHover.matches && e.detail > 0 ? true : !li.classList.contains("open");
      megas.forEach((m) => setMega(m, m === li && open));
    });
    li.addEventListener("mouseenter", () => { if (canHover.matches) megas.forEach((m) => setMega(m, m === li)); });
    li.addEventListener("mouseleave", () => { if (canHover.matches) setMega(li, false); });
    li.addEventListener("focusout", (e) => { if (wide.matches && e.relatedTarget && !li.contains(e.relatedTarget)) setMega(li, false); });
    li.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !li.classList.contains("open")) return;
      setMega(li, false);
      li.querySelector(".mega-btn").focus();
    });
    li.querySelectorAll(".mega a").forEach((a) => a.addEventListener("click", () => setMega(li, false)));
  });
  document.addEventListener("click", (e) => {
    if (wide.matches) megas.forEach((li) => { if (!li.contains(e.target)) setMega(li, false); });
  });

  // Names used by the designs, plan finder and contact form
  const TYPES = {
    clinics: { label: "Clinic", industry: "Clinic / healthcare" },
    coaching: { label: "Coaching institute", industry: "Coaching / education" },
    restaurants: { label: "Restaurant or café", industry: "Restaurant / food" },
    "real-estate": { label: "Real estate", industry: "Real estate" },
    manufacturers: { label: "Manufacturer", industry: "Manufacturing / export" },
    salons: { label: "Salon, gym or spa", industry: "Salon / gym / wellness" },
    retail: { label: "Shop or D2C brand", industry: "Retail / D2C" },
    professionals: { label: "CA, legal or consultant", industry: "Professional services" },
    other: { label: "Something else", industry: "Other" }
  };

  // Sample designs: filter by goal
  const filters = [...document.querySelectorAll("[data-filter]")];
  filters.forEach((btn) => btn.addEventListener("click", () => {
    let shown = 0;
    filters.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    document.querySelectorAll(".design-grid .design").forEach((card) => {
      const on = btn.dataset.filter === "all" || card.dataset.tags.split(" ").includes(btn.dataset.filter);
      card.hidden = !on;
      if (on) shown++;
    });
    document.getElementById("filter-count").textContent = shown + (shown === 1 ? " design" : " designs");
  }));

  // Sample designs: preview with the visitor's own name and colour
  const preview = document.getElementById("preview");
  if (preview) {
    const COLOURS = [["Teal", "#0F766E"], ["Blue", "#1E4E79"], ["Plum", "#8A2F5D"], ["Brick", "#9F2D20"], ["Charcoal", "#2B333D"]];
    const stage = preview.querySelector(".preview-stage");
    const nameInput = document.getElementById("preview-name");
    const swatches = preview.querySelector(".swatches");
    const use = document.getElementById("preview-use");
    const views = [...preview.querySelectorAll("[data-view]")];
    let key = "", placeholder = "", view = innerWidth < 600 ? "mobile" : "desktop";

    const update = () => {
      const site = stage.querySelector(".site");
      const name = nameInput.value.trim();
      const picked = swatches.querySelector('[aria-pressed="true"]');
      site.querySelector(".s-name").textContent = name || placeholder;
      site.style.setProperty("--c", picked.dataset.colour);
      stage.firstElementChild.classList.toggle("is-mobile", view === "mobile");
      views.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
      const q = new URLSearchParams({ design: key, colour: picked.dataset.name });
      if (name) q.set("business", name);
      use.href = "contact.html?" + q;
    };
    const press = (btn) => [...swatches.children].forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));

    const open = (card) => {
      key = card.dataset.design;
      const frame = card.querySelector(".frame").cloneNode(true);
      placeholder = frame.querySelector(".s-name").textContent;
      const original = frame.querySelector(".site").style.getPropertyValue("--c").trim();
      nameInput.placeholder = placeholder;
      document.getElementById("preview-title").textContent = card.querySelector("h3").textContent;
      stage.replaceChildren(frame);
      swatches.replaceChildren(...[["Original", original], ...COLOURS.filter((c) => c[1] !== original)].map(([name, hex]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "swatch";
        b.dataset.name = name;
        b.dataset.colour = hex;
        b.style.setProperty("--sw", hex);
        b.setAttribute("aria-label", name);
        b.title = name;
        b.addEventListener("click", () => { press(b); update(); });
        return b;
      }));
      press(swatches.firstElementChild);
      update();
      preview.showModal();
      document.documentElement.style.overflow = "hidden";
      stage.scrollTop = 0;
    };

    nameInput.addEventListener("input", update);
    views.forEach((b) => b.addEventListener("click", () => { view = b.dataset.view; update(); }));
    preview.querySelector("[data-close]").addEventListener("click", () => preview.close());
    preview.addEventListener("click", (e) => { if (e.target === preview) preview.close(); });
    preview.addEventListener("close", () => {
      document.documentElement.style.overflow = "";
      if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    });
    document.querySelectorAll("[data-preview]").forEach((b) => b.addEventListener("click", () => open(b.closest(".design"))));

    // Links such as designs.html#clinics open that design directly
    const fromHash = () => {
      const card = [...document.querySelectorAll(".design-grid .design")].find((c) => "#" + c.id === location.hash);
      if (card && !preview.open) open(card);
    };
    addEventListener("hashchange", fromHash);
    fromHash();
  }

  // Plan finder. Keep names and prices the same as pricing.html.
  const PLANS = {
    website: { name: "Presence Starter", price: "from ₹12,000, then ₹999/month", why: "A mobile website of up to 5 pages, with your domain, business email and Google profile set up. If you need more pages, Growth Partner covers up to 15." },
    google: { name: "Growth Partner", price: "from ₹25,000, then from ₹4,999/month", why: "Service and area pages, Google profile management and a system for collecting reviews, which together help nearby customers find you." },
    enquiries: { name: "Automate & Grow", price: "from ₹40,000, then from ₹9,999/month", why: "WhatsApp automation, booking or CRM setup and an AI chat assistant, plus everything in Growth Partner." },
    sell: { name: "Commerce", price: "from ₹50,000, then from ₹7,999/month", why: "An online store for up to 50 products, with UPI, card and COD payments, shipping and GST-ready invoices." },
    all: { name: "Digital & AI Department", price: "custom monthly retainer", why: "Everything we offer, managed for you, including ads and staff training, with priority support and a monthly strategy meeting." }
  };
  const SITE_NOTES = {
    none: "You're starting fresh, so we'll set up your domain and hosting too.",
    old: "The free audit will show whether to improve your current site or rebuild it.",
    ok: "Your site already works, so ask us to quote only for what's missing."
  };
  const finder = document.getElementById("finder-form");
  if (finder) {
    const out = document.getElementById("finder-result");
    const el = (tag, text, cls) => {
      const n = document.createElement(tag);
      n.textContent = text;
      if (cls) n.className = cls;
      return n;
    };
    const link = (text, href, cls) => { const a = el("a", text, cls); a.href = href; return a; };
    finder.addEventListener("submit", (e) => e.preventDefault());
    const show = () => {
      const a = Object.fromEntries(new FormData(finder));
      const left = 3 - Object.keys(a).length;
      if (left) {
        if (left < 3) out.querySelector("h3").textContent = left === 1 ? "One more answer" : "Two more answers";
        return;
      }
      const plan = PLANS[a.goal];
      const q = new URLSearchParams({ plan: plan.name, type: a.type });
      out.replaceChildren(
        el("p", "We'd suggest"),
        el("h3", plan.name),
        el("p", plan.price, "finder-price"),
        el("p", plan.why),
        el("p", SITE_NOTES[a.site]),
        link("Get a quote for this plan", "contact.html?" + q, "btn btn-primary"),
        a.type === "other" ? link("Browse sample designs", "designs.html") : link("See a sample design for your business", "designs.html#" + a.type)
      );
    };
    finder.addEventListener("change", show);
    addEventListener("pageshow", show); // answers can be restored by the back button
  }

  // Contact form: carry over the plan, design or web address the visitor picked
  function prefillContact(form) {
    const q = new URLSearchParams(location.search);
    const get = (k) => (q.get(k) || "").trim().slice(0, 80);
    const typeKey = get("design") || get("type");
    const type = Object.keys(TYPES).includes(typeKey) ? TYPES[typeKey] : null;
    const parts = [];
    if (get("plan")) parts.push(get("plan") + " plan");
    if (get("design") && type) parts.push(type.label + " design" + (get("colour") ? " (" + get("colour").toLowerCase() + " colour)" : ""));
    if (get("domain")) parts.push("web address " + get("domain"));
    if (type) form.elements.industry.value = type.industry;
    if (get("business")) form.elements.business.value = get("business");
    if (!parts.length) return;

    if (get("design") || get("domain")) form.querySelector('[name="services"][value="Website"]').checked = true;
    const box = document.getElementById("picked");
    const start = document.getElementById("f-start");
    start.value = parts.join(", ");
    document.getElementById("picked-text").textContent = start.value;
    box.hidden = false;
    document.getElementById("picked-clear").addEventListener("click", () => {
      start.value = "";
      box.hidden = true;
      document.getElementById("f-name").focus();
    });
  }

  // Free audit form -> WhatsApp (and optionally Formspree)
  const form = document.getElementById("audit-form");
  if (!form) return;
  const note = document.getElementById("form-note");
  prefillContact(form);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[required]").forEach((el) => {
      const bad = el.type === "checkbox" ? !el.checked : !el.value.trim();
      el.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    if (!ok) {
      note.textContent = "Please fill in the required fields marked *.";
      note.classList.add("error");
      return;
    }
    note.classList.remove("error");

    const fd = new FormData(form);
    const d = Object.fromEntries(fd.entries());
    const services = fd.getAll("services");
    const lines = [
      d.starting_point ? "Hi! I'd like to get started with " + SITE_CONFIG.brand + "." : "Hi! I'd like a proposal for my business.",
      "",
      d.starting_point ? "Starting with: " + d.starting_point : "",
      services.length ? "Interested in: " + services.join(", ") : "",
      "Name: " + d.name,
      "Business: " + d.business,
      "Phone: " + d.phone,
      "City: " + d.city,
      d.industry ? "Type of business: " + d.industry : "",
      d.website ? "Website / listing: " + d.website : "",
      d.message ? "Message: " + d.message : ""
    ].filter((l, i) => l !== "" || i === 1);

    if (SITE_CONFIG.formspreeId) {
      try {
        await fetch("https://formspree.io/f/" + SITE_CONFIG.formspreeId, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form)
        });
      } catch (err) { /* WhatsApp still works if this fails */ }
    }

    const url = "https://wa.me/" + SITE_CONFIG.phone + "?text=" + encodeURIComponent(lines.join("\n"));
    window.open(url, "_blank", "noopener");
    note.textContent = "Thank you! WhatsApp has opened with your details. Just press send.";
  });
})();
