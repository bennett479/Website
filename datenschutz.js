// One set of chapter links serves both the desktop index and the mobile dropdown.
(() => {
  const nav = document.querySelector(".privacy-index");
  const links = nav.querySelector(".chapter-links");
  const items = [...links.querySelectorAll("a")];
  const sections = items.map(link => document.getElementById(link.hash.slice(1)));
  const count = nav.querySelector(".chapter-count");
  const button = nav.querySelector(".chapter-toggle");
  const current = nav.querySelector(".chapter-current");
  const compact = matchMedia("(max-width: 960px), (max-height: 530px)");
  const number = value => String(value).padStart(2, "0");
  let active = -1;
  let readingLine = 0;
  let scheduled = false;

  function showChapter(index) {
    if (active === index) return;
    items[active]?.removeAttribute("aria-current");
    active = index;
    items[index].setAttribute("aria-current", "location");
    count.textContent = number(index + 1) + " / " + number(items.length);
    current.textContent = items[index].textContent;
    nav.style.setProperty("--chapter-progress", (index + 1) / items.length);
  }

  function update() {
    scheduled = false;
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    let index = 0;
    for (let i = 1; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top > readingLine) break;
      index = i;
    }
    showChapter(atEnd ? sections.length - 1 : index);
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }

  function expand(open) {
    button.setAttribute("aria-expanded", String(open));
    links.hidden = compact.matches && !open;
    if (open) {
      const bounds = nav.getBoundingClientRect();
      if (bounds.bottom + links.offsetHeight + 32 > innerHeight) {
        nav.scrollIntoView({block: "start", behavior: "instant"});
      }
      const item = items[active];
      links.scrollTop = Math.max(0, item.offsetTop - links.clientHeight / 2);
    }
  }

  function layout() {
    nav.classList.toggle("is-compact", compact.matches);
    button.hidden = !compact.matches;
    expand(false);
    // Include the global scroll-padding and allow a little headroom at the anchor.
    readingLine = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
      + parseFloat(getComputedStyle(sections[0]).scrollMarginTop) + 10;
    update();
  }

  button.addEventListener("click", () => expand(links.hidden));
  nav.addEventListener("keydown", event => {
    if (!compact.matches || links.hidden) return;
    if (event.key === "Escape") {
      expand(false);
      button.focus({preventScroll: true});
    }
  });
  links.addEventListener("click", event => {
    if (!event.target.closest("a") || !compact.matches) return;
    expand(false);
    button.focus({preventScroll: true});
  });
  for (const event of ["click", "focusin"]) {
    document.addEventListener(event, e => {
      if (compact.matches && !links.hidden && !nav.contains(e.target)) expand(false);
    });
  }

  // Keep the paragraph in view when the translation changes line breaks above it.
  let bookmark;
  document.addEventListener("site-language-changing", () => {
    bookmark = null;
    if (sections[0].getBoundingClientRect().top > readingLine) return;
    const node = [...document.querySelectorAll(".privacy-text :is(h2,h3,p,li,address)")]
      .find(el => el.getBoundingClientRect().bottom >= readingLine);
    if (node) bookmark = { node, top: node.getBoundingClientRect().top };
  });
  document.addEventListener("site-language-change", () => {
    if (bookmark) {
      // Measure after the language picker closes, so scrollbars cannot shift the text.
      const {node, top} = bookmark;
      requestAnimationFrame(() => {
        scrollBy({top: node.getBoundingClientRect().top - top, behavior: "instant"});
        update();
      });
      bookmark = null;
    }
    active = -1;
    for (const item of items) item.removeAttribute("aria-current");
    layout();
  });
  window.addEventListener("scroll", schedule, {passive: true});
  window.addEventListener("resize", layout);
  window.addEventListener("pageshow", schedule);
  document.fonts?.ready.then(schedule);
  layout();
})();
