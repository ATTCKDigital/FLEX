/**
 * Pure helpers for the color swatcher editor: keys, image-map cell keys and
 * filename matching (`…-{form}-{color}.{ext}`).
 */

/**
 * A URL-safe key from a label ("Marble White" → "marble-white").
 *
 * @param {string} text Label.
 * @return {string} Key.
 */
export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * The `images` attribute key of one cell.
 *
 * @param {string} form  Form key.
 * @param {string} color Color key.
 * @return {string} "{form}|{color}".
 */
export const cellKey = (form, color) => `${form}|${color}`;

/**
 * The slug of a media record's file name, without extension or WordPress
 * size / "-scaled" suffixes.
 *
 * @param {Object} attachment Media modal selection item.
 * @return {string} Slug.
 */
export function fileSlug(attachment) {
  const name =
    attachment.filename ||
    (attachment.url || "").split("/").pop() ||
    attachment.title ||
    "";

  return slugify(
    name.replace(/\.[a-z0-9]+$/i, "").replace(/-(scaled|\d+x\d+)$/i, ""),
  );
}

/**
 * Which form and color a file belongs to: the form key must appear as a
 * whole segment and the file must end with the color key. The longest
 * color key wins ("marble-white" over "white"), then the longest form key.
 *
 * @param {string} slug   File slug.
 * @param {Array}  forms  `[{ key }]`.
 * @param {Array}  colors `[{ key }]`.
 * @return {?{form: string, color: string}} Match, or null.
 */
export function matchFile(slug, forms, colors) {
  const padded = `-${slug}-`;
  const byLength = (a, b) => b.key.length - a.key.length;
  const color = [...colors]
    .sort(byLength)
    .find((c) => c.key && (slug === c.key || slug.endsWith(`-${c.key}`)));

  if (!color) {
    return null;
  }

  const head = `-${slug.slice(0, slug.length - color.key.length)}`;
  const form = [...forms]
    .sort(byLength)
    .find(
      (f) =>
        f.key && head.includes(`-${f.key}-`) && padded.includes(`-${f.key}-`),
    );

  return form ? { form: form.key, color: color.key } : null;
}

/**
 * Fill the image map from a batch of selected files.
 *
 * @param {Object} images    Current `images` attribute.
 * @param {Array}  selection Media modal selection.
 * @param {Array}  forms     Forms.
 * @param {Array}  colors    Colors.
 * @return {{images: Object, matched: number, unmatched: string[]}} Result.
 */
export function matchSelection(images, selection, forms, colors) {
  const next = { ...images };
  const unmatched = [];
  let matched = 0;

  (selection || []).forEach((attachment) => {
    const slug = fileSlug(attachment);
    const hit = matchFile(slug, forms, colors);

    if (!hit) {
      unmatched.push(slug);
      return;
    }

    next[cellKey(hit.form, hit.color)] = attachment.id;
    matched++;
  });

  return { images: next, matched, unmatched };
}

/**
 * Drop image-map cells whose form or color no longer exists.
 *
 * @param {Object} images Image map.
 * @param {Array}  forms  Forms.
 * @param {Array}  colors Colors.
 * @return {Object} Pruned map.
 */
export function pruneImages(images, forms, colors) {
  const formKeys = new Set(forms.map((f) => f.key));
  const colorKeys = new Set(colors.map((c) => c.key));
  const out = {};

  Object.entries(images || {}).forEach(([key, id]) => {
    const [form, color] = key.split("|");
    if (formKeys.has(form) && colorKeys.has(color) && id) {
      out[key] = id;
    }
  });

  return out;
}
