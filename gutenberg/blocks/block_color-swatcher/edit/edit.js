/**
 * Color swatcher block editor: the sidebar and a canvas preview that uses the
 * front-end classes. Clicking a swatch in the canvas changes only the preview
 * (local state); the color shown first is a sidebar setting.
 */
import classnames from "classnames";

import { BorderOptionsClasses } from "../../../components/gb-component_border";
import { MarginOptionsClasses } from "../../../components/gb-component_margin";
import { PaddingOptionsClasses } from "../../../components/gb-component_padding";

import Inspector from "./inspector";
import useMedia from "./use-media";
import { cellKey } from "./match";

const { __ } = wp.i18n;
const { useBlockProps } = wp.blockEditor;
const { Placeholder } = wp.components;
const { useState } = wp.element;

/**
 * Colors with an image for every form (the server shows only these).
 *
 * @param {Array}  forms  Forms.
 * @param {Array}  colors Colors.
 * @param {Object} images Image map.
 * @return {Array} Complete colors.
 */
const completeColors = (forms, colors, images) =>
  colors.filter(
    (c) => c.key && forms.every((f) => images[cellKey(f.key, c.key)]),
  );

/**
 * @param {Object} props Block edit props.
 * @return {Element} Editor.
 */
export default function Edit(props) {
  const { attributes } = props;
  const forms = (attributes.forms || []).filter((f) => f.key);
  const colors = attributes.colors || [];
  const images = attributes.images || {};
  const media = useMedia([
    ...Object.values(images),
    ...colors.map((c) => c.swatchId),
  ]);
  const ready = completeColors(forms, colors, images);
  const [preview, setPreview] = useState("");

  const fallback =
    ready.find((c) => c.key === attributes.defaultColor) || ready[0];
  const current = ready.find((c) => c.key === preview) || fallback;

  const blockProps = useBlockProps({
    className: classnames(
      "component-color-swatcher",
      ...MarginOptionsClasses(props),
      ...PaddingOptionsClasses(props),
      ...BorderOptionsClasses(props),
    ),
    style: {
      "--color-swatcher-columns-phone": attributes.columnsPhone || 3,
      "--color-swatcher-forms": forms.length || 1,
    },
  });

  if (!forms.length || !current) {
    return (
      <div {...blockProps}>
        <Inspector {...props} media={media} />
        <Placeholder
          icon="art"
          label={__("Color swatcher", "flexlayout")}
          instructions={__(
            "In the sidebar, add forms and colors, then select the images. A color appears once every form has its image.",
            "flexlayout",
          )}
        />
      </div>
    );
  }

  return (
    <div {...blockProps}>
      <Inspector {...props} media={media} />
      <ul className="component-color-swatcher__forms" role="list">
        {forms.map((f) => {
          const item = media[images[cellKey(f.key, current.key)]];
          return (
            <li className="component-color-swatcher__form" key={f.key}>
              {item && (
                <img
                  className="component-color-swatcher__image"
                  src={item.url}
                  alt={`${f.label} in ${current.label}`}
                  width={item.width || undefined}
                  height={item.height || undefined}
                />
              )}
            </li>
          );
        })}
      </ul>
      <div
        className="component-color-swatcher__swatches"
        role="radiogroup"
        aria-label={attributes.ariaLabel || __("Color", "flexlayout")}
      >
        {ready.map((c) => {
          const swatch = c.swatchId ? media[c.swatchId] : null;
          return (
            <button
              type="button"
              role="radio"
              key={c.key}
              className="component-color-swatcher__swatch"
              aria-checked={c.key === current.key}
              style={c.hex ? { "--swatch-color": c.hex } : undefined}
              onClick={() => setPreview(c.key)}
            >
              {swatch ? (
                <img src={swatch.thumbUrl} alt={c.label} />
              ) : (
                <span className="screen-reader-text">{c.label}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
