/**
 * ColorSwatcher component (flexlayout/color-swatcher front end).
 *
 * Markup comes from render/markup.php. Each form `<li>` carries
 * `data-images` (color key → URL); the swatches are an ARIA radio group.
 *
 * - Hover (when `options.hover`) previews a color; leaving the swatch row
 *   returns to the selected one.
 * - Click / tap / Space / Enter selects. Arrow, Home and End keys move the
 *   selection (radio-group pattern, roving tabindex).
 * - Every color is preloaded on the first pointer or focus contact.
 * - Changes crossfade via the `is-changing` class (CSS; none under
 *   prefers-reduced-motion).
 */
const FADE_MS = 200;
const DECODE_WAIT_MS = 400;

function ColorSwatcher($el, options = {}) {
  const root = $el[0];
  const row = root.querySelector(".component-color-swatcher__swatches");
  const swatches = Array.from(
    root.querySelectorAll(".component-color-swatcher__swatch"),
  );
  const forms = Array.from(
    root.querySelectorAll(".component-color-swatcher__form"),
  ).map((li) => ({
    li,
    img: li.querySelector("img"),
    label: li.dataset.label || "",
    images: JSON.parse(li.dataset.images || "{}"),
  }));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let selected = (
    swatches.find((s) => s.getAttribute("aria-checked") === "true") ||
    swatches[0]
  ).dataset.color;
  let shown = selected;
  let preloaded = false;
  let token = 0;

  const labelOf = (key) => {
    const swatch = swatches.find((s) => s.dataset.color === key);
    return swatch ? swatch.dataset.label : key;
  };

  function preload() {
    if (preloaded) {
      return;
    }
    preloaded = true;
    forms.forEach((form) =>
      Object.values(form.images).forEach((url) => {
        const image = new Image();
        image.decoding = "async";
        image.src = url;
      }),
    );
  }

  // Wait for the image to decode, but never longer than DECODE_WAIT_MS:
  // on a slow network the swap still happens and the image fills in.
  function decode(url) {
    const image = new Image();
    image.src = url;
    const decoded = image.decode
      ? image.decode().catch(() => {})
      : Promise.resolve();
    const cap = new Promise((resolve) =>
      window.setTimeout(resolve, DECODE_WAIT_MS),
    );
    return Promise.race([decoded, cap]);
  }

  function paint(key) {
    const colorLabel = labelOf(key);
    forms.forEach((form) => {
      form.img.src = form.images[key];
      form.img.alt = `${form.label} in ${colorLabel}`;
    });
  }

  function show(key) {
    if (key === shown || !key) {
      return;
    }
    shown = key;
    const mine = ++token;

    Promise.all(forms.map((form) => decode(form.images[key]))).then(() => {
      if (mine !== token) {
        return;
      }
      if (reduceMotion.matches) {
        paint(key);
        return;
      }
      root.classList.add("is-changing");
      window.setTimeout(() => {
        if (mine === token) {
          paint(key);
        }
        root.classList.remove("is-changing");
      }, FADE_MS);
    });
  }

  function select(swatch, focus) {
    selected = swatch.dataset.color;
    swatches.forEach((s) => {
      const on = s === swatch;
      s.setAttribute("aria-checked", on ? "true" : "false");
      s.tabIndex = on ? 0 : -1;
    });
    if (focus) {
      swatch.focus();
    }
    show(selected);
  }

  function onKey(event) {
    const index = swatches.indexOf(event.target);
    if (index < 0) {
      return;
    }
    const last = swatches.length - 1;
    const moves = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      select(swatches[moves[event.key]], true);
    }
  }

  this.init = function () {
    if (!row || !swatches.length || !forms.length) {
      return this;
    }

    row.addEventListener("pointerenter", preload);
    row.addEventListener("focusin", preload);
    row.addEventListener("keydown", onKey);
    swatches.forEach((swatch) => {
      swatch.addEventListener("click", () => select(swatch, false));
      if (options.hover !== false) {
        swatch.addEventListener("pointerenter", (event) => {
          if (event.pointerType === "mouse") {
            show(swatch.dataset.color);
          }
        });
      }
    });
    if (options.hover !== false) {
      row.addEventListener("pointerleave", () => show(selected));
    }

    row.hidden = false;
    root.classList.add("is-ready");

    return this;
  };

  return this.init();
}

export default ColorSwatcher;
