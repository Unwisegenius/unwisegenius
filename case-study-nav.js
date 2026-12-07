/* ==========================================================================
   CASE STUDY SIDE CONTENTS
   Copies the page's own Contents list (#contents .cs-contents) into the empty
   margin on the left of the screen. It appears once you scroll past the
   Summary, follows the scroll, highlights the section you're reading, and
   every item jumps straight to its section.

   - It never moves or resizes the case study text: it only uses the empty
     space to the left of it, and the titles shrink until they fit there.
   - No box: the text takes the colour of the band behind it
     (dark on lime, pink and white; white on purple).
   - Laptops and tablets only. Phones use the Contents in the Summary.

   To use on a page: add before </body>
       <script src="case-study-nav.js?v=2"></script>
   ========================================================================== */
(function () {
    const source = document.querySelector("#contents .cs-contents");
    if (!source) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const MIN_SCREEN = 768;   // narrower than this (phones): no sidebar
    const MIN_FONT = 12;      // px: smallest size for whole words. Below this, long words break with a hyphen instead
    const MIN_HYPH = 10;      // px: smallest size at all; if the list still doesn't fit, the sidebar stays hidden
    const GAP = 10;           // px kept clear between the sidebar and the case study text

    // Sections the list points to, in page order
    const targets = [...source.querySelectorAll('a[href^="#"]')]
        .map(a => document.getElementById(a.getAttribute("href").slice(1)))
        .filter(Boolean);
    if (!targets.length) return;

    /* ---------- STYLES (prefixed cs-side so they never clash) ---------- */
    const style = document.createElement("style");
    style.textContent = `
        .cs-side {
            position: fixed;
            top: 50%;
            left: 0;
            z-index: 50;
            box-sizing: border-box;
            padding-left: clamp(8px, 1.4vw, 24px);
            transform: translateY(-50%);
            opacity: 0;
            visibility: hidden;
            transition: opacity 0.35s ease, visibility 0s linear 0.35s;
        }
        .cs-side.is-shown {
            opacity: 1;
            visibility: visible;
            transition-delay: 0s;
        }

        .cs-side .cs-contents {
            list-style: none;
            margin: 0;
            padding: 0;
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            gap: 0.55em;
            justify-items: stretch;
        }

        /* Number on its own small line, title underneath: it fits a narrow margin */
        .cs-side .cs-contents a {
            position: relative;
            display: block;
            padding: 0 0 0 0.5em;
            font-size: 1em;
            font-weight: 700;
            line-height: 1.15;
            text-decoration: none;
            overflow-wrap: normal;
            word-break: normal;
            hyphens: none;
            opacity: 0.55;
            transform: none;
            transition: opacity 0.25s ease, color 0.25s ease;
        }
        .cs-side .cs-contents a::before,
        .cs-side .cs-contents a::after { content: none; }

        .cs-side .cs-side-word { display: inline-block; white-space: nowrap; }

        /* Very narrow margins: long words break with a hyphen rather than getting too small to read */
        .cs-side.is-hyphenated .cs-side-word { display: inline; white-space: normal; }
        .cs-side.is-hyphenated .cs-contents a {
            -webkit-hyphens: auto;
            hyphens: auto;
            overflow-wrap: anywhere;
        }

        .cs-side .cs-contents .cs-num {
            display: block;
            font-size: 0.75em;
            opacity: 1;
            margin-bottom: 0.1em;
        }

        .cs-side .cs-contents a:hover { opacity: 0.85; transform: none; color: inherit; }

        /* The section you're reading: full strength, with a line beside it */
        .cs-side .cs-contents a[aria-current] { opacity: 1; }
        .cs-side .cs-contents a[aria-current]::before {
            content: "";
            position: absolute;
            left: 0;
            top: 0.1em;
            bottom: 0.1em;
            width: 3px;
            border-radius: 2px;
            color: inherit;
            background-color: currentColor;
            opacity: 1;
            transform: none;
        }

        .cs-side .cs-contents a:focus-visible {
            opacity: 1;
            outline: 2px solid currentColor;
            outline-offset: 3px;
            border-radius: 4px;
        }

        @media (prefers-reduced-motion: reduce) {
            .cs-side, .cs-side .cs-contents a { transition: none; }
        }
    `;
    document.head.appendChild(style);

    /* ---------- BUILD THE SIDEBAR ---------- */
    const nav = document.createElement("nav");
    nav.className = "cs-side";
    nav.setAttribute("aria-label", "Case study contents");

    const list = source.cloneNode(true);
    list.querySelectorAll("li").forEach(li => { li.className = ""; });   // no scroll-in animation classes
    const links = [...list.querySelectorAll('a[href^="#"]')];
    // Each word in its own span, so the longest word can be measured against the margin
    links.forEach(a => {
        [...a.childNodes].forEach(node => {
            if (node.nodeType !== 3 || !node.textContent.trim()) return;
            const frag = document.createDocumentFragment();
            node.textContent.trim().split(/\s+/).forEach((w, i) => {
                if (i) frag.appendChild(document.createTextNode(" "));
                const s = document.createElement("span");
                s.className = "cs-side-word";
                s.textContent = w;
                frag.appendChild(s);
            });
            node.replaceWith(frag);
        });
    });
    const words = [...list.querySelectorAll(".cs-side-word")];
    nav.appendChild(list);
    document.body.appendChild(nav);

    // Largest size allowed: the same size as the Contents list in the Summary
    const sourceLink = source.querySelector("a");
    const fontFamily = getComputedStyle(sourceLink).fontFamily;
    nav.style.fontFamily = fontFamily;

    /* ---------- JUMP TO A SECTION ---------- */
    links.forEach(a => {
        a.addEventListener("click", e => {
            const target = document.getElementById(a.getAttribute("href").slice(1));
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
            history.replaceState(null, "", a.getAttribute("href"));
            if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
            target.focus({ preventScroll: true });
        });
    });

    /* ---------- FIT INTO THE EMPTY MARGIN ---------- */
    let fits = false;

    function fit() {
        const wrap = targets[0].querySelector(".cs-wrap") || targets[0];
        const margin = wrap.getBoundingClientRect().left;   // empty space left of the text
        const maxFont = parseFloat(getComputedStyle(sourceLink).fontSize) || 20;

        if (window.innerWidth < MIN_SCREEN || margin < 56) { fits = false; return; }

        nav.style.width = Math.floor(margin - GAP) + "px";
        const maxH = window.innerHeight - 200;

        // Largest size where every title fits the width (whole words only) and the list fits the height
        nav.classList.remove("is-hyphenated");
        fits = false;
        for (let size = maxFont; size >= MIN_FONT; size -= 0.5) {
            nav.style.fontSize = size + "px";
            const room = nav.clientWidth - parseFloat(getComputedStyle(nav).paddingLeft)
                       - parseFloat(getComputedStyle(links[0]).paddingLeft);
            const tooWide = words.some(w => w.offsetWidth > room);
            if (!tooWide && nav.scrollHeight <= maxH) { fits = true; return; }
        }

        // Still too wide: keep the text readable and let long words break with a hyphen
        nav.classList.add("is-hyphenated");
        for (let size = MIN_FONT; size >= MIN_HYPH; size -= 0.5) {
            nav.style.fontSize = size + "px";
            if (nav.scrollHeight <= maxH) { fits = true; return; }
        }
    }

    /* ---------- COLOUR, SHOW / HIDE, HIGHLIGHT ---------- */
    let ticking = false;

    // The text colour of whichever band sits behind a point (bands set dark or white text)
    function colourBehind(x, y) {
        const els = document.elementsFromPoint(x, y);
        for (const el of els) {
            if (nav.contains(el)) continue;
            const band = el.closest("section, nav, footer, header, main > *");
            if (band) return getComputedStyle(band).color;
        }
        return "#111111";
    }

    function update() {
        ticking = false;
        const vh = window.innerHeight;
        const line = vh * 0.35;

        const firstTop = targets[0].getBoundingClientRect().top;
        const lastBottom = targets[targets.length - 1].getBoundingClientRect().bottom;
        const shown = fits && firstTop <= vh * 0.6 && lastBottom > vh * 0.4;
        nav.classList.toggle("is-shown", shown);
        if (!shown) return;

        // Highlight the section you're reading
        // The section whose top most recently passed the line
        let idx = 0, best = -Infinity;
        targets.forEach((t, i) => {
            if (!t.isConnected) return;
            const top = t.getBoundingClientRect().top;
            if (top <= line && top > best) { best = top; idx = i; }
        });
        links.forEach((a, i) => {
            if (i === idx) a.setAttribute("aria-current", "location");
            else a.removeAttribute("aria-current");
        });

        // Each item takes the colour of the band behind it, so it reads on every colour
        links.forEach(a => {
            const r = a.getBoundingClientRect();
            a.style.color = colourBehind(r.left + r.width / 2, r.top + r.height / 2);
        });
    }

    function refresh() { fit(); update(); }
    function onScroll() {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", refresh);
    window.addEventListener("load", refresh);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    // The text size toggle (bottom left) changes the page's text size, so re-fit when it's used
    // Images loading in change where the sections sit, so check again whenever the page's height changes
    if ("ResizeObserver" in window) new ResizeObserver(onScroll).observe(document.body);
    new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
    refresh();
})();
