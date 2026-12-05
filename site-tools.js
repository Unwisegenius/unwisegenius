/* ==========================================================================
   SITE TOOLS, shared by every page:
   1. the text size toggle in the bottom-left corner
   2. tap or click a case-study image to see it full size (so persona sheets,
      slides and drafts can be read on a phone)
   Load it in the <head>, straight after style.css:
       <script src="site-tools.js?v=1"></script>
   It sets the saved size before the page draws (so there's no jump),
   then builds the two buttons once the page has loaded.
   ========================================================================== */
(function () {
    var KEY = "ug-text-size";
    var root = document.documentElement;

    function saved() {
        try { return localStorage.getItem(KEY) === "large" ? "large" : "normal"; }
        catch (e) { return "normal"; }   // private browsing can block storage: just use normal
    }

    function apply(size) {
        root.classList.toggle("text-large", size === "large");
    }

    apply(saved());

    function build() {
        if (document.querySelector(".ts-toggle")) return;

        var group = document.createElement("div");
        group.className = "ts-toggle";
        group.setAttribute("role", "group");
        group.setAttribute("aria-label", "Text size");

        var buttons = [
            { size: "normal", cls: "ts-btn--small", label: "Normal text size" },
            { size: "large",  cls: "ts-btn--large", label: "Large text size" }
        ].map(function (b) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "ts-btn " + b.cls;
            btn.textContent = "A";
            btn.setAttribute("aria-label", b.label);
            btn.title = b.label;
            btn.dataset.size = b.size;
            btn.addEventListener("click", function () {
                apply(b.size);
                try { localStorage.setItem(KEY, b.size); } catch (e) {}
                sync();
            });
            group.appendChild(btn);
            return btn;
        });

        function sync() {
            var current = root.classList.contains("text-large") ? "large" : "normal";
            buttons.forEach(function (btn) {
                btn.setAttribute("aria-pressed", String(btn.dataset.size === current));
            });
        }

        sync();
        document.body.appendChild(group);

        // Sit just above the footer when it scrolls into view, so the footer logo is never covered
        var footer = document.querySelector("footer");
        if (footer) {
            var queued = false;
            var lift = function () {
                queued = false;
                var top = footer.getBoundingClientRect().top;
                var base = window.innerWidth <= 640 ? 10 : 16;
                var overlap = window.innerHeight - top;
                group.style.bottom = (overlap > 0 ? overlap + base : base) + "px";
            };
            var queue = function () {
                if (!queued) { queued = true; requestAnimationFrame(lift); }
            };
            window.addEventListener("scroll", queue, { passive: true });
            window.addEventListener("resize", queue);
            lift();
        }
    }

    /* ----------------------------------------------------------------------
       2. IMAGE VIEWER: case-study images open full size in a pop-up.
       Close with the X, Esc, or a click outside the image.
       Flipbooks, carousels, links and prototypes are left alone, because
       clicking already does something there.
       ---------------------------------------------------------------------- */
    function buildViewer() {
        var imgs = Array.prototype.filter.call(
            document.querySelectorAll(".cs-media img, .cs-hero-media img"),
            function (img) {
                return !img.closest("a, button, .cs-book, .cs-carousel, .cs-slide, .cs-face, .cs-proto-frame, .cs-proto-box, .cs-watch-box");
            }
        );
        if (!imgs.length || typeof HTMLDialogElement === "undefined") return;

        var dlg = document.createElement("dialog");
        dlg.className = "iv";
        dlg.setAttribute("aria-label", "Full-size image");
        dlg.innerHTML =
            '<button type="button" class="iv-close" aria-label="Close full-size image">&times;</button>' +
            '<figure class="iv-figure"><img class="iv-img" alt=""><figcaption class="iv-caption"></figcaption></figure>';
        document.body.appendChild(dlg);

        var big = dlg.querySelector(".iv-img");
        var cap = dlg.querySelector(".iv-caption");
        var lastFocus = null;

        function open(img) {
            lastFocus = document.activeElement;
            big.src = img.currentSrc || img.src;
            big.alt = img.alt || "";
            // Transparent images keep the colour they sit on (e.g. the spray cans on orange)
            var box = img.closest(".cs-media, .cs-hero-media");
            var bg = box ? getComputedStyle(box).backgroundColor : "";
            big.style.backgroundColor = (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") ? bg : "";
            var fig = img.closest("figure");
            var fc = fig && fig.querySelector("figcaption");
            cap.textContent = fc ? fc.textContent.trim() : "";
            cap.hidden = !cap.textContent;
            document.documentElement.classList.add("iv-open");
            dlg.showModal();
        }

        function close() { if (dlg.open) dlg.close(); }

        dlg.addEventListener("close", function () {
            document.documentElement.classList.remove("iv-open");
            big.removeAttribute("src");
            if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
        });
        dlg.querySelector(".iv-close").addEventListener("click", close);
        // A click on the dark area around the picture closes it
        dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });

        imgs.forEach(function (img) {
            var box = img.closest(".cs-media, .cs-hero-media");
            box.classList.add("iv-zoomable");
            box.setAttribute("role", "button");
            box.setAttribute("tabindex", "0");
            box.setAttribute("aria-label", "View full size: " + (img.alt || "image"));
            box.addEventListener("click", function () { open(img); });
            box.addEventListener("keydown", function (e) {
                if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(img); }
            });
        });
    }

    function init() {
        build();
        buildViewer();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
