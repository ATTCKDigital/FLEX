# Changelog

All notable changes to FLEX. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and FLEX uses [Semantic Versioning](https://semver.org/). Upgrade steps for every breaking change: [UPGRADING.md](UPGRADING.md).

## [5.11.0] - 2026-12-17

The date is the release date; the `v5.11.0` tag is applied to the merge commit on `develop`. This is a minor release. It adds the **Color swatcher** block. Stored markup of existing blocks is unchanged, so existing content stays valid. A child build must import the block's SCSS (see [UPGRADING.md](UPGRADING.md#v5110)).

### Added

- **`flexlayout/color-swatcher` block (title "Color swatcher").** A dynamic block (`save: null`, apiVersion 3, `block.json`) that shows a row of product forms in one color, with a row of round color swatches underneath. Hovering a swatch previews that color (can be turned off); click, tap, Space or Enter selects it; arrow, Home and End keys move the selection (ARIA radio group, roving tabindex). Changes crossfade over 200 ms (none under `prefers-reduced-motion`). Every color is preloaded on the first pointer or focus contact; a swap waits at most 400 ms for images to decode. Each image's alt text names the form and the color ("Flare in Damask Blue"); the swatches have no visible label, and the color name is the swatch's accessible name.
- **Editor:** Forms and Colors lists (name, key, move, remove; a color has a swatch image and/or hex), a forms × colors image grid, and a multi-select upload that fills the grid by filename (`<form>-<color>`, longest color match wins, `-scaled` and `-WxH` suffixes ignored) with per-cell manual override. Settings: color shown first, hover preview, phone columns (1–6, default 3), accessible label, plus the shared border, margin, padding and data-component-name option sets.
- **Server render:** only colors with an image for every form are shown; the first color is shown when the chosen default is missing. Without JavaScript the first color renders and the swatch row stays hidden.
- Files: `gutenberg/blocks/block_color-swatcher/` (`edit/`, `render/`, `swatcher.js`, `_color-swatcher.scss`, `_color-swatcher-inspector.scss`); registered in `blocks.js`, `config/theme-configs/flex-layout-system.php`, the default `config/global-variables/blocks.php` and `js/load-components.js` (component `ColorSwatcher`).

### Changed

- Nothing.

### Removed

- Nothing.

## [5.10.3] - 2026-12-16

The date is the release date; the `v5.10.3` tag is applied to the merge commit on `develop`. Patch release, no upgrade steps.

### Fixed

- **Rows sometimes showed another row's background.** The row block gave each row a random `data-section-id` between 10 and 1000 and scoped its background CSS to that id, so on long pages two rows could draw the same id and one row's background-color rule applied to both (seen as dark text on a dark band). Each row's id now starts with a per-request counter followed by three random digits, so ids are unique on the page, as column ids already were. File: `gutenberg/blocks/block_row/row.php`.

## [5.10.2] - 2026-11-11

The date is the release date; the `v5.10.2` tag is applied to the merge commit on `develop`. Patch release, no upgrade steps.

### Fixed

- **Two play buttons on YouTube videos without a thumbnail.** The video block drew its own play and close buttons over the YouTube player even when no thumbnail was chosen, so YouTube's play button showed with FLEX's circle on top. Those buttons are now rendered only when the block has a thumbnail (they start the video from the thumbnail) or for uploaded and Brightcove videos, as before. A thumbnail now counts only when it has a URL. File: `gutenberg/blocks/block_video/video.php`.

## [5.10.1] - 2026-11-11

The date is the release date; the `v5.10.1` tag is applied to the merge commit on `develop`. Patch release, no upgrade steps.

### Fixed

- **YouTube embeds show "Error 153" on some phones.** The video block's YouTube player now passes `origin` and `widget_referrer` (the page URL) in `playerVars`, so YouTube can identify the embedding site when the browser strips the `Referer` header from the cross-origin iframe (seen in iOS browsers). File: `gutenberg/blocks/block_video/play-video.js`.

## [5.10.0] - 2026-10-30

The date is the release date; the `v5.10.0` tag is applied to the merge commit on `develop`. This is a minor release: every addition is opt-in. A child theme that does not adopt the new `editor-canvas` entry keeps its current enqueues, and the deprecated single-file partials still compile to equivalent CSS. Sites on WordPress 7.1 or later should adopt it; see [UPGRADING.md](UPGRADING.md#v5100).

### Added

- **Editor canvas stylesheet for the iframed editor.** WordPress 7.1+ always renders the post editor's block canvas in an iframe, and core copies `block_editor_styles` (admin.css) into it, where its `body` rules showed white text on a white canvas. A child can now build its block-canvas styles as `dist/editor-canvas.css` (entry `scss/editor-canvas.scss`). FLEX loads it on `enqueue_block_assets`: always inside the editor iframe, in the outer editor document only below WordPress 7.1, never on the front end, and not at all when the child has not built it. File: `config/theme-configs/editor-canvas-styles.php` (included from `functions.php`).
- `flex_enqueue_editor_canvas_styles()`, `flex_editor_canvas_in_outer_document()`, and the filters `flex_editor_canvas_in_outer_document` (bool) and `flex_editor_canvas_style_dependencies` (`string[] $deps, bool $iframe_pass`; only registered handles are kept).
- Sass context flag `$flex-editor-canvas` (default `false`), the internal `$flex-editor-scope`, and the mixins `in-editor`, `front-end-only` and `outside-editor-canvas` in `scss/_sass-utils.scss`.
- Partials split into canvas and chrome halves: `scss/_admin-chrome.scss`, `scss/_admin-canvas.scss` (+ `scss/admin-canvas/*`), `block_image-carousel/_image-carousel-canvas.scss` + `_image-carousel-inspector.scss`, `block_button/_button-canvas.scss` + `_button-inspector.scss`, `block_video/_editor-canvas.scss` + `_editor-inspector.scss`, `gb-component_background-options/_editor-canvas.scss` + `_editor-inspector.scss`. Reference entries `scss/editor-canvas.scss` and `scss/editor-chrome.scss`.

### Changed

- The `.wp-admin &` editor overrides (`_grid`, `_component`, `_hidden`, `_global`, `block_video/_video`) and `body:not(.wp-admin) &` (`_component`) use the new mixins. Output is unchanged unless `$flex-editor-canvas` is true.
- Canvas rules that relied on outer-document ancestors (`.edit-post-visual-editor`, `.wp-core-ui`, `.block-editor .component-source`, `.edit-post-visual-editor__post-title-wrapper`) are scoped to `.editor-styles-wrapper` / `.editor-visual-editor__post-title-wrapper` in the canvas partials.

### Deprecated (removal in v6.0.0)

- `_admin-styles.scss`, `_image-carousel-admin.scss`, `_button-admin.scss`, `block_video/_editor.scss` and `gb-component_background-options/_editor.scss` as single files. Each is now a shim that imports its canvas and inspector halves. The shims compile to **equivalent** CSS (same rules and declarations); the order of some rules differs from v5.9.3, so the output is not byte-identical.

### Fixed

- **Block editor on WordPress 7.1+.** With the `editor-canvas` entry adopted, block content in the editor is styled as on 6.8 (fonts, dark text, grid, row themes, ACF block previews) instead of white-on-white text.

## [5.9.3] - 2026-10-29

The date is the release date; the `v5.9.3` tag is applied to the merge commit on `develop`. This is a patch release; stored content is unchanged and there is nothing to do when upgrading from v5.9.2.

### Fixed

- **List block renders its items again.** The block declared `content` as an array, but the editor saves list items as an HTML string of `<li>` elements, and every stored List block holds that string. WordPress drops attribute values that fail the declared type, so every list rendered as an empty `<ul>` and showed the "Write list…" placeholder in the editor. `content` is now a string, and the block renders it as FLEX v3 did: `<div class="component-list component align-…">` around a plain `<ul>`/`<ol>`, with the block's class name, spacing and border classes and text colour on the wrapper. The unreachable array-to-HTML converter and the debug `error_log` calls that ran on every render are removed. Files: `gutenberg/blocks/block_list/block.json`, `gutenberg/blocks/block_list/list.php`.

## [5.9.2] - 2026-10-28

The date is the release date; the `v5.9.2` tag is applied to the merge commit on `develop`. This is a patch release with no markup or option changes; nothing to do when upgrading from v5.9.1.

### Fixed

- **Carousel captions and controls on dark rows.** In a row with light text (`data-logo-color="logo-color-light"`), the Carousel block's caption, prev/next arrows and active-thumbnail bar now render white. They use `currentcolor`, and the row's own white comes from `color("text", "white")` in `scss/_global.scss`, which child palettes without a `text.white` entry compile to nothing, so they stayed in the dark body colour. The block now sets the colour itself. File: `gutenberg/blocks/block_image-carousel/_image-carousel.scss`.

## [5.9.1] - 2026-10-22

The date is the release date; the `v5.9.1` tag is applied to the merge commit on `develop`. This is a patch release with no markup or option changes; nothing to do when upgrading from v5.9.0.

### Fixed

- **Carousel thumbnails keep their neighbours in view.** When the active slide changes (thumbnail click, arrow, key or swipe), the scrolling thumbnail row now shows the previous and next thumbnails as well as the active one, so the visitor can see there is more to select without scrolling the row by hand. When three thumbnails do not fit (narrow rows), the active thumbnail is centred so both neighbours peek in from the edges. Only the row scrolls, never the page; the scroll is instant under `prefers-reduced-motion`. File: `components/component_carousel/modules/nav-thumbs.js`.

## [5.9.0] - 2026-10-21

The date is the release date; the `v5.9.0` tag is applied to the merge commit on `develop`. This is a minor release. It adds the **Carousel** block and extends `component_carousel`, which is now lazy-loaded as its own `carousel` chunk. Stored markup of existing blocks is unchanged, so existing content stays valid. A child build must set `output.publicPath` for the chunk and import the block's SCSS (see [UPGRADING.md](UPGRADING.md#v590)).

### Added

- **`flexlayout/image-carousel` block (title "Carousel").** A dynamic block (`save: null`, apiVersion 3, `block.json`) for a slideshow of Media Library images: multi-select, add, reorder, remove and replace slides, per-slide alt text and caption, optional arrows, loop (on by default), aspect ratio (auto, 16:9, 4:3, 1:1, 3:4) and an accessible label, plus the shared margin, padding, border and data-component-name option sets. The server render uses the attachment functions (`srcset`/`sizes`, `width`/`height`, `medium` thumbnails), loads the first slide eagerly and defers the rest, skips deleted or non-image attachments, and renders a usable first slide and caption without JavaScript. The editor preview matches the front end and never changes saved attributes. Files: `gutenberg/blocks/block_image-carousel/` (`edit/`, `render/`, `_image-carousel.scss`, `_image-carousel-admin.scss`); registered in `blocks.js`, `config/theme-configs/flex-layout-system.php` and the default `config/global-variables/blocks.php`.
- **`component_carousel` options** (read from `data-component-options`; absent or invalid keys keep the v5.8.5 behaviour): `layout` (`"peek"` default, or `"stage"`: one slide at a time with a cross-fade), `nav` (`"dots"` default, or `"thumbs"`: thumbnail buttons with `aria-current` in a horizontally scrolling row), `arrows`, `loop` (`true` wraps, `false` clamps and disables the arrows at the ends, unset keeps the old edge rules), `autoplay` and `swipeThreshold` (px).
- **Accessibility:** a polite live region announces "Slide N of M" (plus the caption) for user changes only (thumbnail, dot, arrow, key, swipe), never for load or autoplay; Home / End in the thumbnail layout; focus follows the active thumbnail; a two-tone focus ring on thumbnails and arrows; no animation under `prefers-reduced-motion`.
- **Instance API:** `instance.goTo( index, { source } )`, read-only `instance.index` and `instance.count`.
- **Deferred images:** slides load on demand with the next slide in the direction of travel preloaded (`modules/lazy-images.js`); `modules/motion.js` reads the reduced-motion setting.

### Changed

- **`component_carousel` is lazy-loaded.** `js/load-components.js` registers a small `carousel-loader.js` stub under the unchanged `Carousel` key; the component loads with a dynamic `import()` as the `carousel` chunk, only on pages with a Carousel element, and initialises **asynchronously**. `carousel.goNext` / `carousel.goPrev` triggered before it loads are queued and replayed. `main.js` is about 4.7 KB smaller.
- **← / → act only on the focused carousel**, for legacy markup too. In v5.8.5 a `body` key listener moved every carousel on the page from anywhere.
- **Swipe uses pointer events** (touch and pen; a mouse drag never swipes), with a dominant-axis check so vertical page scrolling stays free. The legacy swipe surface gets an inline `touch-action: pan-y pinch-zoom` when it has none.
- **Legacy carousels get a live region:** a visually hidden polite region is appended to the root and announces arrow, dot, key and swipe changes.
- **Legacy autoplay does not advance under `prefers-reduced-motion`.**
- **`arrows: false`** in `data-component-options` now also unbinds the arrows of legacy (peek) markup.
- **`FLEX.slideUpdate`** passes `{ id, index }` in the stage layout; the legacy payload is unchanged.
- **Console logging removed** from `component_carousel`.
- **Module decomposition:** the 609-line `carousel.js` is now an orchestrator plus `modules/` (`options`, `state`, `layout-peek`, `layout-stage`, `slide-classes`, `stage-mode`, `stage-nav`, `nav-arrows`, `nav-dots`, `nav-thumbs`, `keyboard`, `swipe`, `a11y`, `lazy-images`, `motion`, `autoplay`, `slide-extras`); every file is under 300 lines. Option-less markup behaves as in v5.8.5 apart from the changes above (slide order, dot state, disabled arrows, autoplay cadence, tab order and events were compared step by step).

### Removed

- Nothing.

### Notes

- **`output.publicPath` is required** for the `carousel` chunk on any project that renders `data-component-name="Carousel"` (the block, or hand-built markup). Without it the chunk URL resolves relative to the page and the carousel stays on its static first slide.
- `components/component_carousel/_carousel.js` is not imported anywhere and is dead code; it is kept for now and flagged for removal in a later major release.
- No `screen-reader-text` utility exists in FLEX: the block's status element and the legacy live region hide themselves.

## [5.8.5] - 2026-10-16

The date is the release date; the `v5.8.5` tag is applied to the merge commit on `develop`. This is a patch release. It fixes the accordion (+) icon alignment (CSS) and a background-options render regression (PHP). No block, attribute or **stored** markup change (the child build's `main.js`/`admin.js`/`constellation.js`/`lottie.js` are byte-identical) — so existing content stays valid and there are no upgrade steps. The background-options fix changes **rendered** output only: a dormant/default colour on a block whose background type is not `color` is no longer painted inline.

### Fixed

- **Accordion (+) icon alignment.** The ring and the two `+` bars were slightly oversized/offset. The ring is now `37×37` (was `38×38`), the horizontal bar sits at `left: 11px` (was `12px`) and the vertical bar at `left: -59px` (was `-64px`), centring the `+` inside the ring. CSS only. `components/component_accordion/_accordion.scss`.
- **Background options no longer paint a dormant colour background.** `background_options_inline_styles()` emitted `background-color` whenever a `backgroundColor` value existed and the `backgroundType` was `color`, **empty, or null** — so a default/left-over colour on a block whose type was never set to `color` (e.g. a case-study testimonial/Share column carrying a stray `#ffffff`, or the colour-picker's `#1d1d1d` default) rendered as a solid background versus production, which leaves such blocks transparent. It now paints only when `backgroundType === 'color'`, matching the sibling `background_options_desktop_styles()` / `_mobile_styles()` and the pre-modernization render. Stored attributes are untouched; only the emitted inline style changes. `gutenberg/components/gb-component_background-options/inline-styles.php`.

## [5.8.4] - 2026-10-16

The date is the release date; the `v5.8.4` tag is applied to the merge commit on `develop`. This is a patch release. CSS only (the mobile nav) — no block, attribute, stored markup, PHP or JS change (the child build's `main.js`/`admin.js` are byte-identical) — so existing content stays valid and there are no upgrade steps.

### Fixed

- **Mobile flyout nav: tapping/hovering a menu link no longer draws an underline.** The `.menu-item a:hover` underline (the animated `::after` bar) was not behind a breakpoint, so it fired inside the mobile flyout (≤ tablet-landscape). It is now wrapped in the `tablet-landscape` (horizontal-nav) media query, so only the desktop nav shows the hover underline, matching production. `components/component_nav/_nav.scss`.

## [5.8.3] - 2026-10-16

The date is the release date; the `v5.8.3` tag is applied to the merge commit on `develop`. This is a patch release. CSS only (the mobile nav hamburger) — no block, attribute, stored markup, PHP or JS change (the child build's `main.js`/`admin.js` are byte-identical) — so existing content stays valid and there are no upgrade steps.

### Fixed

- **Mobile nav: the hamburger no longer overlaps the say-hello (chat) icon, and its bars stay white when the nav is scrolled.** `.component-header .hamburger-wrapper` had been given `right: 0` / `width` / `height`, overriding a child theme's `right: 40px` / `width: 50px` and pushing the hamburger on top of the chat icon — those three declarations are removed so the wrapper sits to the left of the icon again. `.backgroundNav.logoDark .hamburger` coloured the bars `brand-primary` when scrolled, turning them near-invisible on the dark scrolled nav — both `.backgroundNav` colour blocks are removed, so the bars fall back to white (and the `.blog` / `.black-nav` dark contexts still apply). `components/component_nav/_nav.scss`, `scss/_iconography.scss`.

## [5.8.2] - 2026-10-16

The date is the release date; the `v5.8.2` tag is applied to the merge commit on `develop`. This is a patch release. JS only (the constellation line shader) — no block, attribute, stored markup, PHP or CSS change (the child build's `main.js`/`admin.js`/`style.css`/`admin.css` are byte-identical; only `constellation.js` changes) — so existing content stays valid and there are no upgrade steps.

### Changed

- **Constellation hero: the hover pulse is slower and gentler.** Hovering a dot sent a bright band racing outwards along the links and flaring the lines to full white. The ripple now travels ~4× slower (`RIPPLE_SPEED` 200 → 50) and at about half the intensity (`RIPPLE_GAIN` 12 → 6), and line brightness is clamped to 75% (`min( finalAlpha, 0.75 )`), so the pulse reads as a soft glow rather than a hard flash. `js/constellation/line-material.js` — the line fragment shader only; the resting breathing glow, the dots and the camera are unchanged.

## [5.8.1] - 2026-10-15

The date is the release date; the `v5.8.1` tag is applied to the merge commit on `develop`. This is a patch release. CSS only — no block, attribute, stored markup, PHP or JS change (the child build's `main.js`/`admin.js` are byte-identical) — so existing content stays valid and there are no upgrade steps.

### Fixed

- **A bottom- or centre-aligned row now aligns the content of every column, not only the columns that opt in at the column level.** A column with the default (`top`) vertical alignment stretches to the full row height (`min-height: 100%` from its `component-*-background` class) and is `display: block`, so the row's `align-items` had nothing to push and the content sat at the top of the row — service-area hero headers (heading + "Start Your Project" button) sat at the top instead of the bottom. Each direct-child column of a `component-row-verticalAlignment-bottom` / `-center` row is now a flex column justified to the row's alignment. The selector doubles `.component-column` so it beats the grid's `.flex-grid.flex-grid .flex-*` `display: inline-block`, a `:not()` leaves a column that opts into a different alignment to its own rule, and the child combinator keeps nested rows unaffected. Restores the pre-v5 (production) hero layout. `scss/_component.scss`.

## [5.8.0] - 2026-10-09

The date is the release date; the `v5.8.0` tag is applied to the merge commit on `develop`. This is a minor release. The two removed blocks were never loaded on any FLEX site, so nothing that currently works is removed. See [UPGRADING.md § v5.8.0](UPGRADING.md#v580).

### Removed

- **`block_text`** (`flexlayout/text`). Use **`flexlayout/paragraph`**. Its PHP was not included (and failed to parse: it echoed before its `namespace`), and its editor import was commented out. Stored `text` blocks keep their markup but render nothing, as before.
- **`block_carousel`** (`flexlayout/carousel`). Use the **`component_carousel`** component. Its editor import and PHP include were commented out, and its `register_carousel.php` still pointed at a `block.json` deleted in v4.0.0.
- **The "Block: Carousel" ACF field group** (`config/acf-configs/acf-json/group_60014c4dbea69.json`). Its location rule was "block == all", so it added an unused `carousel` repeater to every ACF block's sidebar. Values already saved in that field stay stored and unused.
- `flexlayout/carousel` and `flexlayout/text` are removed from the default allow-list in `config/global-variables/blocks.php`, and the default ACF register list is now empty (it was `['carousel']`).

### Fixed

- **`map`** registered itself as `flexlayout/image`, which would have replaced the real image block if `map.js` were ever imported. It now registers `flexlayout/map`. It is still not imported.

### Changed

- `gutenberg/blocks/README.md`: FLEX holds only generic blocks; client-specific blocks belong in the child theme. The deprecated blocks without a replacement (`users`, `testimonial`, `testimonialcarousel`, `map`, `slides`, `socialmedia`) are kept so they can be fixed later.

## [5.7.0] - 2026-10-08

The date is the release date; the `v5.7.0` tag is applied to the merge commit on `develop`. This is a minor release. Block names, stored attributes, `save` output and PHP include paths are preserved, existing content stays valid, and the front-end output is unchanged. The editor markup of the three container blocks changes, so read [UPGRADING.md § v5.7.0](UPGRADING.md#v570) if your child theme styles the editor.

### Changed

- **`row`, `column` and `popup` now register from a per-block `block.json` at `apiVersion` 3.** This is batch 3b, the last of the FLEX `block.json` migration, and uses the same pattern as v5.3.0–v5.6.0. All 17 FLEX blocks are now at apiVersion 3.
  - Attributes are the flattened JS ∪ PHP union, including the shared component sets: `row` 97, `column` 107, `popup` 105.
  - `save` stays a bare `<InnerBlocks.Content />`, so stored content validates exactly as before. Render callbacks are untouched.
  - The editors are named `Edit` components using `useBlockProps()` and `useInnerBlocksProps()`. The row's block root is now its `<section>`, with the inner blocks on `div.flex-grid`. `column` and `popup` keep a wrapper `div` (block props) around an inner `div` that holds the background and the inner blocks.
  - `column.align` is declared as a string with no default; the editor class is `column-align-${align ?? ''}`, as before.
  - `scss/_admin-styles.scss`: the editor grid CSS is rewritten for the new DOM so the editor looks the same as before (frame on core's alignment wrapper, v1 margin collapse reproduced, margin classes kept, nested-row borders).

### Fixed

- **`row`: opening a post no longer writes a random `dataSectionId`.** The editor set `props.attributes.dataSectionId = mtRand(10, 1000)` during every render, which changed attributes on open and gave the wide-image `<style>` a new id each time. The id now comes from `useInstanceId()` and is passed to `BackgroundOptionsImageWide()`, which takes it as an optional second argument (other callers are unchanged). `dataSectionId` is declared as a string with the default `"undefined"`, which is what it has always evaluated to; nothing on the front end reads it.

## [5.6.1] - 2026-10-08

The date is the release date; the `v5.6.1` tag is applied to the merge commit on `develop`. This is a patch release for the `row` block's markup only. Nothing changes on screen, and there are no [UPGRADING.md](UPGRADING.md) steps.

### Fixed

- **`row`: no more doubled `style` attribute.** `render_row_block()` wrapped the inline background in `style="…"` and then wrapped it again, so 1,429 of 1,942 rows on attck2026 output invalid HTML like `style="style="background-color: …; ""`. Browsers ignored that value and parsed the rest as junk attributes.
  - Rows now output one empty `style=""`, the same as rows without a colour always did.
  - Colour rows (`backgroundType: color`) are still painted by the `<style>` block the render emits for them.
  - The inline value was deliberately **not** turned into a working style. 71 rows on attck2026 store a colour with no `backgroundType`, and those colours have never displayed. Making them visible broke text contrast and background images on published pages: black text on #1d1d1d, a white band hiding a photo background, and dark text on navy. Pages were designed around them staying hidden.
  - Verified on attck2026 (local):
    - Every row render differs only by that attribute.
    - Computed row colours and full-page screenshots of 24 pages at 1440 and 390 px are unchanged, apart from differences measured in two identical runs (accordion and scroll-in animations).
- `row.php` no longer imports `background_options_inline_styles`, which it no longer calls.

## [5.6.0] - 2026-10-08

The date is the release date; the `v5.6.0` tag is applied to the merge commit on `develop`. This is a minor release: additive and backwards-compatible. Names, stored attributes and PHP include paths are preserved, existing content stays valid, and the front-end output is unchanged. There is one optional consumer note: [UPGRADING.md § v5.6.0](UPGRADING.md#v560).

### Changed

- **`video` and `posts` now register from a per-block `block.json` at `apiVersion` 3.** This is batch 3 of the `block.json` migration and uses the same pattern as v5.3.0–v5.5.0. `save` stays `null`, render callbacks are untouched, and the single `dist/admin.js` bundle is unchanged.
  - `video` (45 attributes: its own, margin and border). Where the JS and PHP declarations differed, the PHP defaults win: `''` for `className`, `controls`, `videoType`, `youtubeVideo` and `brightcoveVideo`, and `false` for `showControls`. The JS-only `brightcoveAccount` is now declared too, with no default. The editor is a named `Edit` with `useBlockProps()` on a single root.
  - `posts` (81 attributes: its own, margin and padding). The editor calls `useBlockProps()` inside the `withSelect`-wrapped `EditBlock`.

### Fixed

- **`posts`: the server-side attribute registration is complete.** `posts.php` passed the margin and padding attribute sets to `register_block_type()` outside `attributes`, so they were never registered. It also lacked the editor's `selectedPosts`, which should have made the editor's ServerSideRender preview fail REST attribute validation (inferred from the registration, not re-run on v5.5.0). `block.json` now registers the full JS ∪ PHP union. Neither margin nor padding declares a default, so the front-end output is unchanged.

## [5.5.0] - 2026-10-07

The date is the release date; the `v5.5.0` tag is applied to the merge commit on `develop`. A minor release: additive and backwards-compatible. Names, attributes and PHP include paths are preserved, existing content stays valid, and the front-end output is unchanged. Optional consumer note: [UPGRADING.md § v5.5.0](UPGRADING.md#v550).

### Changed

- **`feed` and `quote` now register from a per-block `block.json` at `apiVersion` 3** (batch 2b of the `block.json` migration; same pattern as v5.3.0/v5.4.0). PHP registers with `register_block_type( __DIR__ . '/block.json', [ 'render_callback' => … ] )`; JS passes the imported `metadata` to `registerBlockType` with `useBlockProps()` on a single root. `save` stays `null`; render callbacks are untouched; the single `dist/admin.js` bundle is unchanged.
  - `feed` (66 attributes): the `withSelect`-wrapped editor is now a named `FeedEdit` that calls `useBlockProps()` before any early return, so its loading, empty and populated states all render inside the block root.
  - `quote` (94 attributes) is the first block to flatten the shared **`background-options`** component into `block.json`: the 15 keys its JS and PHP declarations share, plus the JS-only `backgroundImageWide` (boolean, no default) and `dataSectionId` (string; its default is kept as the literal `"undefined"` that the JS declaration has always evaluated to). No JS↔PHP default differed, so there is no editor-visible change.
- `quote.php` no longer imports `background_options_video_output`, which it never called. (The quote front end has never output background video; only the editor preview does. Unchanged.)

## [5.4.1] - 2026-10-06

The date is the release date; the `v5.4.1` tag is applied to the merge commit on `develop`. A patch release: bug fixes to the `feed` block only. No breaking changes, so no [UPGRADING.md](UPGRADING.md) steps.

### Fixed

- **`feed`: the excerpt-length setting now reaches the front end.** The editor wrote `excerptLength` (default 15) but the render read `excerptWordLimit` (default 19), so the setting never applied. Both sides now use `excerptWordLimit` (type `number`, default 19 — the value the front end has always used); `excerptLength` is removed.
- **`feed`: its settings panel appears in the editor again.** `edit` returned `( (<InspectorControls/>), (<div/>) )` — a comma operator that discarded the panel. It now returns both in a Fragment. Three inert dropdowns (post type, category, number of posts — hardcoded options, never wired to anything) are removed; only the excerpt-length control remains.
- **`feed`: balanced markup.** The render opened two wrapper `<div>`s but closed one.
- **`feed`: each item shows its own date** (`get_the_time()` was called without the post ID, so every item showed the current page's date) **and its own content when it has no manual excerpt** (`get_the_content()` was passed the post ID as its first argument — the "more" link text — instead of its third).
- Known limitation (unchanged): a post built only from dynamic blocks has no text in its raw content, so without a manual excerpt its feed excerpt is empty.

## [5.4.0] - 2026-10-06

The date is the release date; the `v5.4.0` tag is applied to the merge commit on `develop`. A minor release: additive and backwards-compatible. Names, attributes and PHP include paths are preserved, so existing posts stay valid and the front end is visually unchanged. The one optional consumer note is [UPGRADING.md § v5.4.0](UPGRADING.md#v540) (a child that overrides one of these block PHP files must ship its own `block.json`).

### Changed

- **The `paragraph`, `heading`, `image`, `share` and `animated-gif` blocks now register from a per-block `block.json` at `apiVersion` 3** (batch 2 of the `block.json` migration; same pattern as v5.3.0 — see [gutenberg/blocks/README.md](gutenberg/blocks/README.md#block-registration-blockjson--apiversion-3)). Each `block.json` carries the full flattened attribute union of the block's JS + PHP own attributes and its spread-in component sets (paragraph 75, heading 84, image 80, share 77, animated-gif 80), plus `supports`/`styles` where the block defined them (`paragraph` 9 styles, `heading` 6 styles + `supports.html: false`). PHP registers with `register_block_type( __DIR__ . '/block.json', [ 'render_callback' => … ] )`; JS passes the imported `metadata` to `registerBlockType` with `useBlockProps()` on a single Fragment root (multi-root `image`/`animated-gif` edits collapsed). `save` stays `null`; render callbacks are untouched; the single `dist/admin.js` bundle is unchanged.
- **Two reconciled defaults** (where the JS and PHP declarations disagreed):
  - `heading.hangingQuoteClass` defaults to `'hide-hanging-quote'` (the editor's value). The heading editor's on-load hook sets this value on every mount, so any other default would mark every post containing a heading as having unsaved changes. Server-side, headings that never stored the attribute now render with a `hide-hanging-quote` wrapper class — which has no CSS rule (only `.show-hanging-quote` is styled), so pages are visually unchanged.
  - `share`'s `facebook`/`twitter`/`linkedin`/`email` default to boolean `false` (PHP had the string `'false'` on a `boolean` attribute). Output-neutral: the render's `== 'true'` comparison treats both the same.
- `className` is declared with default `''` on all five (each render reads it unguarded); `animated-gif`'s `dataComponentName`/`dataComponentOptions` are now also registered server-side (its render already read them defensively).
- `feed` and `quote` are deferred to a later batch: `feed` has a pre-existing editor↔render attribute mismatch (`excerptLength` vs `excerptWordLimit`) that deserves a deliberate fix, and `quote` depends on the `background-options` component.

## [5.3.0] - 2026-10-06

The date is the release date; the `v5.3.0` tag is applied to the merge commit on `develop`. A minor release: additive and backwards-compatible. Names, attributes and PHP include paths are preserved, so existing posts stay valid and the **front-end output is unchanged**. The one optional consumer note is [UPGRADING.md § v5.3.0](UPGRADING.md#v530) (a child that overrides one of these block PHP files must ship its own `block.json`).

### Changed

- **The `hr`, `source`, `shortcode`, `list` and `button` blocks now register from a per-block `block.json` at `apiVersion` 3** (batch 1 of the `block.json` migration). Each block's metadata (unchanged `name`, `title`, `category`, `keywords`, `textdomain`, and the full flattened `attributes` set — own attributes plus the spread-in margin/padding/border/background-color/text-colors/data-component-name component sets) moves into `gutenberg/blocks/block_<x>/block.json`. PHP registers with `register_block_type( __DIR__ . '/block.json', [ 'render_callback' => … ] )`; JS passes the imported `metadata` to `registerBlockType( metadata, { icon, edit, save } )` and uses `useBlockProps()` on a single block-canvas root. `save` stays `null`; the single editor bundle (`dist/admin.js`) is unchanged (no `editorScript`, no new webpack entry). Every block **name** and **attribute** is preserved, so existing content stays valid (`isValid === true`) and the server render callbacks — and therefore the front-end output — are byte-identical. See [gutenberg/blocks/README.md](gutenberg/blocks/README.md#block-registration-blockjson--apiversion-3) for the pattern.
- **One editor-only reconciliation (`hr`):** `hr`'s `block.json` declares `align: center` and `HRWidth: 100%` — the PHP/server defaults the front end has always used. The editor preview of an `hr` block with no stored alignment now reflects these (centered, full width) instead of the previous blank preview. The front-end render is unchanged. The other four blocks have no editor-visible change. `className` is declared with default `''` on `source`/`shortcode`/`list`/`button` to match their render reading `$attributes['className']`.
- Subsequent block batches (quote/share/feed/animated-gif/paragraph/image/heading; then row/column/popup/video/posts), the ACF blocks, and the cleanup of the deprecated/orphan blocks are follow-up releases.

## [5.2.0] - 2026-09-30

The date is the release date; the `v5.2.0` tag is applied to the merge commit on `develop`. A minor release: additive and backwards-compatible, with **byte-identical compiled CSS** — no visible change for any consumer. No breaking changes; the one optional consumer step is [UPGRADING.md § v5.2.0](UPGRADING.md#v520) (dropping your own Sass deprecation silences).

### Changed

- **FLEX's internal Sass now uses the `sass:map`, `sass:string` and `sass:color` module functions instead of the deprecated global built-ins and legacy colour functions.** The eight global built-in calls in `scss/_colors.scss` and `scss/_sass-utils.scss` (`map-get` → `map.get`, `map-has-key` → `map.has-key`, `map-keys` → `map.keys`, `unquote` → `string.unquote`) and the thirty deprecated colour-function calls in the admin colour partials `scss/_admin-color-scheme.scss` and `scss/_admin-color-scheme-dev.scss` (`lighten` / `darken` → `color.adjust($lightness:)`, `mix` → `color.mix`, `desaturate` → `color.adjust($saturation:)`, `hue` → `color.hue`) now call the namespaced module functions. **The compiled CSS is unchanged (byte-identical for all five stylesheets).** Consumers can now drop the `global-builtin` and `color-functions` Dart Sass deprecation silences from their build; dropping `global-builtin` also requires `quietDeps: true` (or equivalent), because the bundled Font Awesome vendor SCSS still uses global built-ins we don't control ([UPGRADING.md § v5.2.0](UPGRADING.md#v520)). The `@import` → `@use`/`@forward` module migration — and the `import` deprecation silence it needs — remain for a future FLEX release.
- **Re-enabled the `scss/no-global-function-names` stylelint rule** (`stylelint.config.cjs`), now that FLEX's own SCSS calls only namespaced module functions. `scss/load-no-partial-leading-underscore` stays deferred to the `@use`/`@forward` migration.

## [5.1.0] - 2026-09-29

The date is the release date; the `v5.1.0` tag is applied to the merge commit on `develop`. A minor release: additive and backwards-compatible for consumers, except the intentional column-stacking change below, which is a visible layout fix (the reason for the minor bump rather than a patch). No breaking changes, so no [UPGRADING.md](UPGRADING.md) steps.

### Fixed

- **Centre- and bottom-aligned columns stack their blocks vertically again.** `.component-column-verticalAlignment-center` and `.component-column-verticalAlignment-bottom` set `flex-direction: column` (it had been commented out), so a column holding more than one block stacks them vertically instead of laying them out as a non-wrapping row that spilled out of the column and widened narrow viewports. The block editor now matches the front end: the editor-only `justify-content: center` override for bottom columns — which only made sense for the old row direction — is removed. No opt-out class. This is the one visible layout change for consumers: every layout that relied on the side-by-side row behaviour will now stack (on attck2026 it corrected 14 pages, all of which were already broken); compare centre/bottom columns after upgrading.
- **Long unbreakable strings wrap instead of widening the page on narrow viewports.** Raw URLs and non-breaking link chains in paragraph links (`.component-paragraph a`), raw-URL quote sources (`.component-quote .quote-company`), and a quote word too wide for its column in a wider fallback font (`.component-quote .quote-text`) now wrap with `overflow-wrap: break-word` rather than pushing the page past the viewport. `break-word` splits a word only when it cannot fit on a line by itself, so ordinary words, headings and labels lay out exactly as before (min-content sizing is unchanged). The rule is deliberately scoped to these elements rather than applied site-wide on `body`, so it never splits ordinary labels or headings that only just miss their column.
- **The quote closing mark stays inside the viewport on phones.** `.component-quote .quote-text` gets 12 px horizontal padding below the tablet-portrait breakpoint, so the opening and closing quote marks (offset 12 px) no longer sit past the edge in full-bleed columns. Tablet and desktop quotes are unchanged.

## [5.0.0] - 2026-09-26

The date is the release date; the `v5.0.0` tag is applied to the merge commit on `develop`. Upgrade steps: [UPGRADING.md § v5.0.0](UPGRADING.md#v500).

### Breaking

- three.js r125 is gone: the `three-js-global` handle, `js/three.min.js` and the global `window.THREE` are removed. Code that used them must import `three` and bundle it in the child build.
- The constellation no longer loads site-wide. FLEX enqueues nothing for it on `wp_enqueue_scripts`; a template that renders `#constellation-container` opts in with `flex_enqueue_constellation()`.
- The child build must emit the bundle: pin `"three": "0.186.1"` (exact) in the child `package.json` and add the `constellation` entry (`FLEX/js/constellation/index.js`), which produces `dist/constellation.js` and `dist/constellation.asset.php` ([build contract](UPGRADING.md#build-contract)).
- `js/constellation.js` is replaced by the ES modules in `js/constellation/`.

### Added

- `flex_enqueue_constellation()`: enqueues the `constellation` handle from the child's `dist/constellation.js` (dependencies and content-hash version from `constellation.asset.php`, footer). It enqueues nothing and returns `false` when the manifest is missing or invalid or the bundle file is missing, so the page renders without the animation and requests no missing file. FLEX never calls it, so other pages, the block editor and wp-admin never load the script.
- `flex_constellation_skip_concat()` on `js_do_concat`: keeps `constellation` out of Jetpack Boost's JS concatenation (a no-op without Boost or Page Optimize).
- WebGL2 check before the renderer is created: without WebGL2 the hero stays static, with no console errors.
- `pagehide` / `pageshow` lifecycle: the loop pauses when the page enters the back/forward cache and resumes from it (one loop, never two); a real leave removes every listener and disposes geometries, materials and the renderer. WebGL context loss pauses the loop; a restore resumes it.

### Changed

- three.js **0.186.1** from npm replaces the vendored r125 UMD build. The constellation is ten ES modules in `js/constellation/` with named `three` imports, compiled by the child build into `dist/constellation.js`. `package.json` declares `three` (exact pin, for lint only).
- The hero starts on `DOMContentLoaded`, or immediately when the DOM is already parsed.
- Motion runs on time since page load: the camera zooms in from radius 8 (towards 2), as written.
- At rest, dots and links breathe slowly and faintly (about ±5%, about ten times slower than the old twinkle) instead of twinkling, pulsing and shimmering.
- Hovering a dot sends one ripple outwards: each linked dot flashes once (50 ms later per hop) and one bright band travels along the links. The looping hover waves on dots and links are removed.
- Hover growth peaks at 3× the dot size (1.5× hover × a one-shot swell of up to 2×), half of the previous ≈ 6×.

### Removed

- `js/three.min.js` (three.js r125), `js/constellation.js`, the `three-js-global` handle and their ESLint / Prettier ignore entries.
- Unused shader uniforms (`linePositions`; particle `activeParticleIndex`, `effectRadius`, `maxEffectDistance`; line `effectRadius`).

### Fixed

- The twinkle, pulse and zoom-in were frozen: the shaders received epoch seconds (≈ 1.79e9) as a 32-bit float, which only changes every 128 s, so the motion jumped about every two minutes and the camera had long been clamped at its minimum radius. Time since page load fixes it.
- Pages without the hero no longer download three.js and the constellation script (≈ 655 KB uncompressed on attck).

## [4.0.2] - 2026-09-25

### Fixed

- `js/constellation.js`: pages without `#constellation-container` no longer throw a `TypeError`. The script loads on every page but only the hero has the container; it now returns before creating the scene, so non-hero pages also skip the WebGL renderer and the animation loop.

## [4.0.1] - 2026-09-24

### Fixed

- `component_wcag`: interactive **elements** registered by components (component_carousel's arrows and dots) now get `tabindex`, `role`, `aria-label` and Enter/Space handling. The handler referenced an undefined variable and threw a `ReferenceError` for every such registration; it also accepts nested arrays and skips missing nodes (a carousel without arrows).
- Front-end scripts no longer break when a third-party embed removes the global `jQuery`: Mailchimp's signup code calls `jQuery.noConflict(true)`, which strips WordPress's jQuery whenever its own `mc-validate.js` fails to load (ad blockers, network errors). Since v4.0.0 uses WordPress's jQuery, that stopped every theme component and the typing animation. `flex_protect_jquery_global()` captures the instance after `jquery-core` and restores it before `afp_script`.
- `component_cf7`: the double-submit guard (disabled submit button + `cta-disabled` class) could fail to apply because an unused waiting-label calculation read `.length` of an unset value and threw first. The unused calculation is removed; the button label stays unchanged by design.

## [4.0.0] - 2026-09-24

The date is the release date; the `v4.0.0` tag is applied to the merge commit on `develop`.

### Breaking

- FLEX ships source only: the standalone webpack 4 build (`webpack.config.babel.js`, Babel/PostCSS/legacy ESLint configs, Husky, BundleAnalyzer on port 8888) is removed; the child theme owns the build ([reference child build](UPGRADING.md#reference-child-build)).
- Node 24 LTS required (`.nvmrc`, `engines` `>=24.15.0 <25`, `engine-strict`).
- Enqueues read the child's `dist/*.asset.php` manifests; `dist/style.css` / `dist/print.css` load through the new `flex-style` / `flex-print` handles, and their `<link>`s are removed from `header.php` (child `header.php` overrides must drop theirs).
- jQuery is WordPress's external (no bundled copy, `window.jQuery` no longer overwritten); lodash `noConflict()` removed from the editor bundle.
- Font Awesome 6.7.2 from npm replaces the vendored Font Awesome 5 fonts; `$fa-font-path` defaults to `"fonts/fontawesome"` in the child's `dist/`; family `"Font Awesome 6 Free"`.
- Customizer colors are printed at runtime as inline CSS custom properties (`flex_customizer_colors_css()` on `flex-style`, the block editor settings/`block_editor_styles`, and TinyMCE); WordPress no longer writes `scss/_css-vars.scss`, which is deleted along with its imports. Child SCSS must drop any `_css-vars` import/forward ([details](UPGRADING.md#customizer-colors-are-printed-at-runtime)).
- IE-era polyfills and their call sites removed (`css-vars-ponyfill`, `es6-object-assign`, `string.prototype.repeat`, `babel-polyfill`, `fitie`).
- `__GET_STARTED_HERE/` starter kit, `.githooks/`, `gutenberg/blocks/example-blocks/` and the carousel/slides `block.json` files removed.

### Added

- `flex_customizer_colors_css()`.
- `flex_get_asset_manifest()` and `flex_versioned_asset_url()`; content-hash versions for theme CSS/JS, the TinyMCE editor style and the Dev admin color scheme.
- `gutenberg/editor-globals.js`: declares the WordPress editor handles FLEX editor code reads as `wp.*` globals.
- `!default` on every top-level configuration variable in `_sizing`, `_media-queries`, `_colors`, `_fonts`, `_layout`, `_admin-color-scheme-dev` and `_admin-color-scheme`, so children can configure FLEX before importing it.
- WordPress lint/format presets (`@wordpress/scripts` 36.0.0) with documented FLEX overrides: `eslint.config.cjs`, `stylelint.config.cjs`, `.prettierignore`, `.stylelintignore`; `.git-blame-ignore-revs` for the mechanical reformatting commits.
- `CHANGELOG.md` and `UPGRADING.md`.

### Changed

- `package.json` declares exactly the packages FLEX source imports (`@wordpress/*` at the WordPress 6.8 line, including the previously undeclared `@wordpress/hooks`; `classnames`, `jquery`, `lodash`, `@fortawesome/fontawesome-free`); `@wordpress/scripts` 36.0.0 is the only dev dependency.
- `afp_script`, `block_editor_scripts` and `block_editor_styles` take dependencies and versions from the manifests (handles unchanged).
- `_forms.scss` uses `$fa-style-family`; SCSS imports use bare package names without `.scss` extensions.
- FLEX JS, SCSS and Markdown reformatted with wp-prettier and brought to 0 ESLint / Stylelint / Prettier findings (behaviour-neutral; see [UPGRADING.md § Lint presets](UPGRADING.md#lint-presets) for the few rendered-CSS differences).
- `.stylelintrc.json` replaced by the commented `stylelint.config.cjs`.

### Deprecated

- Disabled blocks `block_carousel`, `block_slides`, `block_text`, `block_social_media`, `block_users`: kept but unmaintained and excluded from linting; removal planned for v5.

### Removed

- Build tooling and unused packages: webpack 4, Babel 7, node-sass, PostCSS configs, Husky, `@vimeo/player`, `imagesloaded`, `jquery-bridget`, Bourbon, and the IE polyfills above.
- Vendored Font Awesome 5 webfonts (`assets/fonts/Fontawesome`).
- `scss/_css-vars.scss` and the `after_setup_theme` hook that rewrote it (`tabor_gutenberg_colors()`); no runtime writes to the theme directory remain.

### Fixed

- Builds from a clean checkout no longer compile the committed placeholder brand colors: the site's customizer colors apply at runtime.
- TinyMCE editor content now has the `--color-*` custom properties `wysiwyg.css` uses.
- Seven blocks (animated-gif, button, heading, image, map, paragraph, quote) now take `onReplace` from their props, so removing an emptied block with Backspace no longer throws a `ReferenceError`.
- JSX comma-sequence expressions in the column and popup editor markup that modern parsers reject.
- Debug tooling (`js/debug.js`) read undefined `debugModeStatus` / `breakpointsModeStatus` variables in its status getters.

## [3.4.0]

= `6366dac`, the last pre-v4 `develop`. Pin this tag until you migrate to v4 (see [UPGRADING.md](UPGRADING.md#pin-v340-first)).

[5.2.0]: https://github.com/ATTCKDigital/FLEX/compare/v5.1.0...v5.2.0
[5.1.0]: https://github.com/ATTCKDigital/FLEX/compare/v5.0.0...v5.1.0
[5.0.0]: https://github.com/ATTCKDigital/FLEX/compare/v4.0.2...v5.0.0
[4.0.0]: https://github.com/ATTCKDigital/FLEX/compare/v3.4.0...v4.0.0
[3.4.0]: https://github.com/ATTCKDigital/FLEX/releases/tag/v3.4.0
