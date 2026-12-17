/* =========================================================
   FinAssistance — landing scripts
   ========================================================= */

/* ---------------------------------------------------------
   Документы. Чтобы опубликовать документ — вставьте ссылку
   Google Drive в поле url. Пустой url = «Готовится к публикации».
   cat: corp — корпоративное управление,
        fin  — финансовая информация,
        sec  — ценные бумаги
   --------------------------------------------------------- */
const DOCUMENTS = [
  { title: "Устав", desc: "Устав общества, включая изменения и дополнения", cat: "corp",
    url: "https://drive.google.com/file/d/1vv06rmTIBcciUtZ51V3pGzdlY4E1dTkX/view?usp=sharing" },
  { title: "Бизнес-планы", desc: "Утверждённые бизнес-планы общества", cat: "fin", url: "" },
  { title: "Стратегия развития", desc: "Стратегия развития общества", cat: "corp", url: "" },
  { title: "Годовые отчёты", desc: "Годовые отчёты общества", cat: "fin", url: "" },
  { title: "Квартальные отчёты", desc: "Ежеквартальные отчёты общества", cat: "fin", url: "" },
  { title: "Проспекты эмиссии", desc: "Проспекты эмиссии ценных бумаг", cat: "sec", url: "" },
  { title: "Аудиторские заключения", desc: "Заключения аудиторской организации по результатам проверки годовой финансово-хозяйственной деятельности", cat: "fin", url: "" },
  { title: "Решения общего собрания", desc: "Итоги голосования по решениям общего собрания акционеров", cat: "corp", url: "" },
  { title: "Информация о собраниях", desc: "Материалы об общих собраниях акционеров: дата, время, место, повестка дня", cat: "corp", url: "" },
  { title: "Дивиденды", desc: "Сведения о начисленных и выплаченных дивидендах за последние 3 года", cat: "sec", url: "" },
  { title: "Аффилированные лица", desc: "Перечень аффилированных лиц общества", cat: "corp", url: "" },
];

const CATEGORIES = {
  corp: "Корпоративное управление",
  fin: "Финансовая информация",
  sec: "Ценные бумаги",
};

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Hero video ---------- */
(function heroVideo() {
  const video = document.getElementById("hero-video");
  if (!video) return;

  const small = window.matchMedia("(max-width: 768px)").matches;
  const sources = small
    ? [[video.dataset.srcMobileMp4, "video/mp4"]]
    : [[video.dataset.srcDesktopWebm, "video/webm"], [video.dataset.srcDesktopMp4, "video/mp4"]];

  for (const [src, type] of sources) {
    const s = document.createElement("source");
    s.src = src; s.type = type;
    video.appendChild(s);
  }

  if (reduceMotion) return; // оставляем постер
  video.load();
  const play = () => video.play().catch(() => {});
  video.addEventListener("canplay", play, { once: true });

  // пауза, когда hero вне экрана — экономим ресурсы
  new IntersectionObserver(([e]) => (e.isIntersecting ? play() : video.pause()), { threshold: 0.05 })
    .observe(video);
})();

/* ---------- Intro ---------- */
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("is-loaded")));

/* ---------- Header ---------- */
(function header() {
  const el = document.getElementById("header");
  const hero = document.querySelector(".hero");
  let lastY = window.scrollY;

  const update = () => {
    const y = window.scrollY;
    const pastHero = y > hero.offsetHeight - el.offsetHeight - 10;
    el.classList.toggle("is-solid", pastHero);
    // прячем при скролле вниз, показываем при скролле вверх
    el.classList.toggle("is-hidden", pastHero && y > lastY && y - lastY > 4 && !document.body.classList.contains("menu-open"));
    if (y < lastY - 4 || !pastHero) el.classList.remove("is-hidden");
    lastY = y;
  };
  window.addEventListener("scroll", update, { passive: true });
  update();

  // текущий раздел в навигации
  const links = [...document.querySelectorAll(".nav a")];
  const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const link = map.get(e.target.id);
      if (link && e.isIntersecting) {
        links.forEach((l) => l.classList.remove("is-current"));
        link.classList.add("is-current");
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
})();

/* ---------- Mobile menu ---------- */
(function menu() {
  const btn = document.getElementById("burger");
  const panel = document.getElementById("mobile-nav");
  const setOpen = (open) => {
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    document.body.classList.toggle("menu-open", open);
    if (open) {
      panel.hidden = false;
      requestAnimationFrame(() => panel.classList.add("is-open"));
    } else {
      panel.classList.remove("is-open");
      setTimeout(() => { if (!panel.classList.contains("is-open")) panel.hidden = true; }, 350);
    }
  };
  btn.addEventListener("click", () => setOpen(btn.getAttribute("aria-expanded") !== "true"));
  panel.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
})();

/* ---------- Scroll reveal ---------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("is-in");
    revealObserver.unobserve(e.target);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });

function observeReveals(root = document) {
  root.querySelectorAll(".reveal:not(.is-in)").forEach((el) => {
    // каскад для соседних элементов одной группы
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    const i = siblings.indexOf(el);
    if (i > 0) el.style.transitionDelay = `${Math.min(i, 5) * 80}ms`;
    revealObserver.observe(el);
  });
}
observeReveals();

/* ---------- Progress line in «Деятельность» ---------- */
(function pathProgress() {
  const path = document.querySelector(".path");
  if (!path) return;
  const steps = [...path.querySelectorAll(".path__step")];
  const io = new IntersectionObserver(() => {
    const done = steps.filter((s) => s.classList.contains("is-in")).length;
    path.style.setProperty("--progress", `${(done / steps.length) * 100}%`);
  });
  // пересчитываем, когда шаги появляются
  const mo = new MutationObserver(() => {
    const done = steps.filter((s) => s.classList.contains("is-in")).length;
    path.style.setProperty("--progress", `${(done / steps.length) * 100}%`);
  });
  steps.forEach((s) => mo.observe(s, { attributes: true, attributeFilter: ["class"] }));
  io.observe(path);
})();

/* ---------- Parallax ---------- */
(function parallax() {
  if (reduceMotion) return;
  const video = document.querySelector(".hero__video");
  const hero = document.querySelector(".hero");
  const stripes = document.querySelector(".strategy__bg img");
  const strategy = document.querySelector(".strategy");
  let ticking = false;

  const frame = () => {
    ticking = false;
    const vh = window.innerHeight;
    const y = window.scrollY;
    if (y < hero.offsetHeight) {
      const p = y / hero.offsetHeight;
      video.style.transform = `translate3d(0, ${p * 18}%, 0) scale(${1.06 + p * 0.06})`;
    }
    const r = strategy.getBoundingClientRect();
    if (r.bottom > 0 && r.top < vh) {
      const p = (vh - r.top) / (vh + r.height); // 0..1
      stripes.style.transform = `translate3d(0, ${-p * 12}%, 0)`;
    }
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }, { passive: true });
  frame();
})();

/* ---------- Documents ---------- */
const ICON_OPEN = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 10S5.5 4.5 10 4.5 17.5 10 17.5 10 14.5 15.5 10 15.5 2.5 10 2.5 10z"/><circle cx="10" cy="10" r="2.5"/></svg>';

function driveId(url) {
  const m = url.match(/\/d\/([\w-]+)/) || url.match(/[?&]id=([\w-]+)/);
  return m ? m[1] : null;
}

(function documents() {
  const list = document.getElementById("docs-list");
  const chips = [...document.querySelectorAll(".docs__filters .chip")];

  const render = (filter) => {
    list.innerHTML = "";
    DOCUMENTS
      .map((d, i) => ({ ...d, n: i + 1 }))
      .filter((d) => filter === "all" || d.cat === filter)
      .forEach((d, idx) => {
        const li = document.createElement("li");
        li.className = "doc" + (d.url ? " is-available" : "");
        li.style.animationDelay = `${idx * 35}ms`;
        li.innerHTML = `
          <span class="doc__num">${String(d.n).padStart(2, "0")}</span>
          <div>
            <h3 class="doc__title"></h3>
            <p class="doc__desc"></p>
          </div>
          <span class="doc__cat">${CATEGORIES[d.cat]}</span>
          <div class="doc__action">
            ${d.url
              ? `<button class="doc__open" type="button">Открыть ${ICON_OPEN}</button>`
              : `<span class="doc__pending">Готовится к публикации</span>`}
          </div>`;
        li.querySelector(".doc__title").textContent = d.title;
        li.querySelector(".doc__desc").textContent = d.desc;
        if (d.url) li.addEventListener("click", () => openViewer(d));
        list.appendChild(li);
      });
  };

  chips.forEach((chip) => chip.addEventListener("click", () => {
    chips.forEach((c) => { c.classList.toggle("is-active", c === chip); c.setAttribute("aria-selected", String(c === chip)); });
    render(chip.dataset.filter);
    chip.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }));

  render("all");
})();

/* ---------- Viewer ---------- */
const viewer = document.getElementById("viewer");
const viewerFrame = document.getElementById("viewer-iframe");

function openViewer(doc) {
  const id = driveId(doc.url);
  // если ссылка не Google Drive или <dialog> не поддерживается — просто открываем в новой вкладке
  if (!id || typeof viewer.showModal !== "function") {
    window.open(doc.url, "_blank", "noopener");
    return;
  }
  document.getElementById("viewer-title").textContent = doc.title;
  document.getElementById("viewer-kicker").textContent = CATEGORIES[doc.cat];
  document.getElementById("viewer-open").href = doc.url;
  viewerFrame.src = `https://drive.google.com/file/d/${id}/preview`;
  viewer.showModal();
  document.body.style.overflow = "hidden";
}

function closeViewer() { viewer.close(); }
viewer.addEventListener("close", () => {
  viewerFrame.src = "about:blank";
  document.body.style.overflow = "";
});
document.getElementById("viewer-close").addEventListener("click", closeViewer);
viewer.addEventListener("click", (e) => { if (e.target === viewer) closeViewer(); });

/* ---------- Contact form ---------- */
(function form() {
  const formEl = document.getElementById("contact-form");
  const status = formEl.querySelector(".form__status");
  const emailField = formEl.querySelector("#f-email").closest(".field");
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === "file:";

  formEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.className = "form__status"; status.textContent = "";

    const email = formEl.email.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    emailField.classList.toggle("is-invalid", !valid);
    if (!valid) { formEl.email.focus(); return; }

    const endpoint = formEl.dataset.endpoint;
    const btn = formEl.querySelector('button[type="submit"]');
    btn.disabled = true;

    try {
      if (endpoint) {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(Object.fromEntries(new FormData(formEl))),
        });
        if (!res.ok) throw new Error(res.status);
      } else if (!isLocal) {
        throw new Error("Form endpoint is not configured");
      } else {
        console.info("[form] endpoint не задан — локальная демонстрация отправки");
        await new Promise((r) => setTimeout(r, 500));
      }
      formEl.reset();
      status.classList.add("is-ok");
      status.textContent = "Спасибо! Обращение отправлено, мы свяжемся с вами.";
    } catch (err) {
      console.error(err);
      status.classList.add("is-err");
      status.textContent = "Не удалось отправить обращение. Попробуйте позже.";
    } finally {
      btn.disabled = false;
    }
  });

  formEl.email.addEventListener("input", () => emailField.classList.remove("is-invalid"));
})();
