# Website updates (5 Dec 2026)

Copy every file in this folder over the old one in your site folder. `site-tools.js` is new and sits next to `style.css`.

## about.html (not included, as it wasn't uploaded)
1. Change `style.css?v=7` to `style.css?v=8`.
2. Paste this on the line straight after the style.css link:

       <script src="site-tools.js?v=1"></script>

   That adds the text size toggle to the About page and loads the new styles.
3. Add Colorado Mesa University where you introduce yourself, e.g. "Digital Design student at Ulster University, currently on an exchange year at Colorado Mesa University."

The fade-in fix is in style.css, so About's sections will already show their backgrounds straight away.

## What changed
- **Fade-ins (every page):** section backgrounds are always visible, and only the content inside fades. Everything starts fading in just before it reaches the screen, with shorter, quicker moves. The Contact page Socials block is no longer blank white.
- **Portfolio:** the years and My Favourites are gone. A sticky filter (All / Digital Design / Graphic Design, with counts) sits on the left and follows you down the page; on phones it becomes a sticky bar along the top. The giant title is now 3D lettering that tilts towards the cursor and turns lime on hover (on phones it sways gently on its own).
- **Text size toggle (bottom left, every page):** a small A and a big A. Large text makes reading text 20% bigger, and the choice is remembered across pages.
- **Image viewer:** tap or click any case-study image to see it full size. This fixes the sheet's point about persona sheets and slides being unreadable on phones.
- **3D tilt:** removed from videos with play/pause controls (Bite and AVA). The portfolio card previews (The Shining, Bite) keep it.
- **Bite:** the spray cans sit on burnt orange (#C2410C), which keeps the black cans and the black, white and mint labels readable. "Up close" is now "In situ: the finished piece".
- **AI Transparency (all 12):** each one now says AI checked the spelling and grammar, and suggested edits that cut down on "I" sentences. The spec lines that said "none" now say "writing checks only" (or similar).
- **The Shining:** new "Choosing the fonts" section, plus a "The concept" statement after the brief.
- **Fewer "I"s:** about 400 → about 90 across the case studies, and sentences that open with "I" went from 120 → 13.
- **Concept statements** added to Grub, Mousepad and Pioneers (from the feedback sheet).
- **Colorado Mesa University:** added to the home page hero, the Contact page and the page descriptions.
- **style.css:** `overflow-x: hidden` on html/body is now `clip`, which still stops sideways scrolling but lets `position: sticky` work.

## Still to do by hand (from the feedback sheet: these need new image or video exports)
- Typos baked into images: "Cancel in 1 seconds" and "£-1.79" (Grub), "IRRESTABLE" (Anatomy of Sugar), and the Pinterest slide (Pioneers).
- Poster images for the Shining and Orion videos, so they don't open on a black frame.
- The Shining is called a "30-second" sequence, but it runs 0:33. Trim it, or change the text to "33-second".
- A square 32 × 32 favicon.
- More visuals and motion for Mousepad and Pioneers. A mockup for The Shining.
