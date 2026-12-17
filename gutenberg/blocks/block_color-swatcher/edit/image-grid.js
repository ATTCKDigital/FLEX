/**
 * Sidebar "Images" panel: pick a batch of images once and fill the grid by
 * file name, then fix any cell by hand. Rows are colors, columns are forms.
 */
import { cellKey, matchSelection } from "./match";

const { __, _n, sprintf } = wp.i18n;
const { MediaUpload, MediaUploadCheck } = wp.blockEditor;
const { Button, Notice } = wp.components;
const { useState } = wp.element;

const ALLOWED_TYPES = ["image"];

/**
 * @param {Object}   props          Props.
 * @param {Array}    props.forms    Forms.
 * @param {Array}    props.colors   Colors.
 * @param {Object}   props.images   Image map.
 * @param {Object}   props.media    Preview data keyed by ID.
 * @param {Function} props.onChange Receives the next image map.
 * @return {Element} Panel body.
 */
export default function ImageGrid({ forms, colors, images, media, onChange }) {
  const [report, setReport] = useState(null);

  if (!forms.length || !colors.length) {
    return <p>{__("Add forms and colors first.", "flexlayout")}</p>;
  }

  const total = forms.length * colors.length;
  const filled = forms.reduce(
    (n, f) => n + colors.filter((c) => images[cellKey(f.key, c.key)]).length,
    0,
  );

  const onBatch = (selection) => {
    const result = matchSelection(images, selection, forms, colors);
    onChange(result.images);
    setReport(result);
  };

  const setCell = (form, color, id) => {
    const next = { ...images };
    if (id) {
      next[cellKey(form, color)] = id;
    } else {
      delete next[cellKey(form, color)];
    }
    onChange(next);
  };

  return (
    <MediaUploadCheck>
      <MediaUpload
        multiple
        gallery={false}
        allowedTypes={ALLOWED_TYPES}
        onSelect={onBatch}
        render={({ open }) => (
          <Button variant="secondary" onClick={open}>
            {__("Select images to match by file name", "flexlayout")}
          </Button>
        )}
      />
      <p className="color-swatcher-grid__help">
        {__(
          "Name files …-{form key}-{color key}, e.g. lamp-flare-marble-white.webp. Click a cell to set or replace one image.",
          "flexlayout",
        )}
      </p>
      {report && (
        <Notice
          status={report.unmatched.length ? "warning" : "success"}
          onRemove={() => setReport(null)}
        >
          {sprintf(
            /* translators: %d: number of images. */
            _n(
              "%d image matched.",
              "%d images matched.",
              report.matched,
              "flexlayout",
            ),
            report.matched,
          )}
          {report.unmatched.length > 0 &&
            ` ${__("Not matched:", "flexlayout")} ${report.unmatched.join(
              ", ",
            )}`}
        </Notice>
      )}
      <p>
        {sprintf(
          /* translators: 1: filled cells, 2: all cells. */
          __(
            "%1$d of %2$d filled. A color shows only when every form has its image.",
            "flexlayout",
          ),
          filled,
          total,
        )}
      </p>
      <table className="color-swatcher-grid">
        <thead>
          <tr>
            <th scope="col">
              <span className="screen-reader-text">
                {__("Color", "flexlayout")}
              </span>
            </th>
            {forms.map((f) => (
              <th scope="col" key={f.key}>
                {f.label || f.key}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {colors.map((c) => (
            <tr key={c.key}>
              <th scope="row">{c.label || c.key}</th>
              {forms.map((f) => {
                const id = images[cellKey(f.key, c.key)];
                const item = id ? media[id] : null;
                const name = `${f.label || f.key}, ${c.label || c.key}`;
                return (
                  <td key={f.key}>
                    <MediaUpload
                      allowedTypes={ALLOWED_TYPES}
                      value={id}
                      onSelect={(a) => setCell(f.key, c.key, a.id)}
                      render={({ open }) => (
                        <button
                          type="button"
                          className={`color-swatcher-grid__cell${
                            id ? "" : " is-empty"
                          }`}
                          onClick={open}
                          aria-label={sprintf(
                            /* translators: %s: form and color. */
                            __("Choose image: %s", "flexlayout"),
                            name,
                          )}
                        >
                          {item ? <img src={item.thumbUrl} alt="" /> : "+"}
                        </button>
                      )}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </MediaUploadCheck>
  );
}
