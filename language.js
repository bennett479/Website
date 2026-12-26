// English is the static fallback. Each German translation sits beside its source.
const siteLanguage = (() => {
  const key = "bennett-mende-language";
  const root = document.documentElement;
  const menu = document.querySelector(".site-menu-panel");
  const toggle = document.querySelector(".menu-toggle");
  const savedLanguage = () => {
    try { return localStorage.getItem(key) === "de" ? "de" : "en"; }
    catch { return null; }
  };
  let language = savedLanguage() || "en";
  const text = (en, de) => language === "de" ? de : en;

  const picker = document.createElement("div");
  picker.className = "language-picker";
  picker.setAttribute("role", "group");
  picker.setAttribute("aria-labelledby", "language-heading");
  picker.innerHTML = `
    <div class="language-caption">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>
      </svg>
      <span id="language-heading" data-de="Sprache">Language</span>
      <svg class="language-ridge" viewBox="0 0 104 26" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.3" aria-hidden="true">
        <circle cx="79" cy="11" r="6.8" fill="currentColor" stroke="none" opacity=".27"/>
        <path d="m1 24 14-7 7 3L39 8l8 6L60 2l23 19 8-5 12 8M35 24l12-10m7-6 5 1 4-2 5 2m-35 3 5 3 5-4"/>
      </svg>
    </div>
    <div class="language-options">
      <button type="button" lang="de" data-language="de"><img src="assets/flag-de.svg" alt="" width="25" height="15">Deutsch</button>
      <button type="button" lang="en" data-language="en"><img src="assets/flag-us.svg" alt="" width="25" height="15">English</button>
    </div>`;
  menu.append(picker);

  // Only replace text-only elements. Links, icons, form values and open details survive.
  const translations = [];
  for (const attr of ["", "aria-label", "placeholder", "content", "href"]) {
    const source = attr ? "data-de-" + attr : "data-de";
    for (const node of document.querySelectorAll("[" + source + "]")) {
      const en = attr ? node.getAttribute(attr) : node.textContent;
      const de = node.getAttribute(source);
      translations.push(() => {
        if (attr) node.setAttribute(attr, text(en, de));
        else node.textContent = text(en, de);
      });
    }
  }
  for (const node of document.querySelectorAll("[data-decimal]")) {
    const en = node.textContent;
    translations.push(() => { node.textContent = text(en, en.replaceAll(".", ",")); });
  }

  function month(iso, long = false) {
    const date = new Date(iso + "-01T00:00:00Z");
    const label = date.toLocaleString(text("en-US", "de-DE"), {
      month: long ? "long" : "short", timeZone: "UTC"
    });
    return label.replace(/\.$/, "") + " " + date.getUTCFullYear();
  }

  function duration(total) {
    const years = Math.floor(total / 12);
    const months = total % 12;
    return [
      years && years + " " + (years === 1 ? text("year", "Jahr") : text("years", "Jahre")),
      months && months + " " + (months === 1 ? text("month", "Monat") : text("months", "Monate"))
    ].filter(Boolean).join(" ");
  }

  function updateControls() {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-label", open ? text("Close navigation", "Navigation schließen")
      : text("Open navigation", "Navigation öffnen"));
    document.querySelector(".theme-toggle")?.setAttribute("aria-label", text("Night mode", "Nachtmodus"));
  }

  function apply(next) {
    document.dispatchEvent(new Event("site-language-changing"));
    language = next;
    root.lang = next;
    for (const render of translations) render();
    for (const node of document.querySelectorAll('time[datetime]')) {
      if (/^\d{4}-\d{2}$/.test(node.dateTime)) {
        node.textContent = month(node.dateTime, node.hasAttribute("data-long"));
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(node.dateTime)) {
        node.textContent = new Date(node.dateTime).toLocaleDateString(text("en-US", "de-DE"), {
          day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
        });
      }
    }
    for (const node of document.querySelectorAll("[data-months]")) {
      node.textContent = duration(Number(node.dataset.months));
    }
    for (const button of picker.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button.dataset.language === next));
    }
    updateControls();
    document.dispatchEvent(new Event("site-language-change"));
  }

  apply(language);
  document.addEventListener("DOMContentLoaded", updateControls);
  picker.addEventListener("click", event => {
    const button = event.target.closest("button[data-language]");
    if (!button) return;
    const next = button.dataset.language;
    if (language !== next) apply(next);
    try { localStorage.setItem(key, next); }
    catch { /* The current page still switches when storage is disabled. */ }
    toggle.focus({preventScroll: true});
  });
  function sync() {
    const next = savedLanguage();
    if (next && next !== language) apply(next);
  }
  window.addEventListener("pageshow", event => { if (event.persisted) sync(); });
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) sync();
  });
  return { text, month, duration, updateControls };
})();
