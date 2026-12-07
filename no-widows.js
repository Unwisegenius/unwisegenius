/* ==========================================================================
   NO WIDOWS
   Keeps at least three words on the last line of every paragraph, list item
   and caption in a case study, so no line ends with one or two words alone.
   It joins the last three words with non-breaking spaces when the page loads.

   Version 2: it now checks there is ROOM first. The old version joined the
   words everywhere, so in narrow boxes (the Process at a Glance cards, the
   project specifications, captions in 3-column grids, phones) the joined words
   were wider than the box and ran off the edge, which cut the text off.
   Now it only joins them when they take up less than 60% of the line, and it
   re-checks when the window is resized.
   ========================================================================== */
(function () {
    var WORDS_TO_KEEP = 3;    // words that always stay together on the last line
    var MIN_WORDS     = 6;    // skip very short lines (labels, one-liners)
    var MAX_SHARE     = 0.6;  // only join if the joined words fill less than 60% of the line

    var SELECTOR = ".cs-band p, .cs-band li, .cs-band figcaption";
    var changed = [];         // every text node we edited, with its original text, so resizing can undo it

    // How wide the last few words are when they sit together on one line
    function lastWordsWidth(el) {
        var words = el.textContent.trim().split(/\s+/).slice(-WORDS_TO_KEEP).join(" ");
        var probe = document.createElement("span");
        probe.textContent = words;
        probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;left:-9999px;top:0";
        el.appendChild(probe);
        var w = probe.getBoundingClientRect().width;
        el.removeChild(probe);
        return w;
    }

    function keepLastWordsTogether(el) {
        if (el.textContent.trim().split(/\s+/).length < MIN_WORDS) return;

        // Not enough room (narrow card, phone, hidden element): leave the text alone
        var lineWidth = el.clientWidth;
        if (!lineWidth || lastWordsWidth(el) > lineWidth * MAX_SHARE) return;

        // Every text node inside the element, in reading order
        var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        var nodes = [];
        var node;
        while ((node = walker.nextNode())) nodes.push(node);

        var joinsLeft = WORDS_TO_KEEP - 1;
        var seenWord = false;

        // Walk backwards from the end, swapping the last few gaps between words for &nbsp;
        for (var i = nodes.length - 1; i >= 0 && joinsLeft > 0; i--) {
            var original = nodes[i].data;
            var chars = original.split("");
            for (var c = chars.length - 1; c >= 0 && joinsLeft > 0; c--) {
                // A gap that is already a no-break space still counts as one of the joins,
                // so running twice (a list item and the paragraph inside it) never joins more words
                if (!/\s/.test(chars[c])) { seenWord = true; continue; }
                if (!seenWord) continue;                     // trailing space at the very end
                var start = c;
                while (start > 0 && /\s/.test(chars[start - 1])) start--;
                chars.splice(start, c - start + 1, "\u00A0");
                c = start;
                joinsLeft--;
                seenWord = false;
            }
            var updated = chars.join("");
            if (updated !== original) {
                changed.push({ node: nodes[i], original: original });
                nodes[i].data = updated;
            }
        }
    }

    function run() {
        document.querySelectorAll(SELECTOR).forEach(keepLastWordsTogether);
    }

    function undo() {
        // Newest edits first, so a node edited twice ends up back at its very first text
        for (var i = changed.length - 1; i >= 0; i--) changed[i].node.data = changed[i].original;
        changed = [];
    }

    // Wait for the web fonts, so the widths are measured in the real typeface
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
    else run();

    // Window resized (or phone rotated): undo and check again at the new width
    var lastWidth = window.innerWidth;
    var timer = null;
    window.addEventListener("resize", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
            if (window.innerWidth === lastWidth) return;
            lastWidth = window.innerWidth;
            undo();
            run();
        }, 200);
    });
})();
