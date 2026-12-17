/**
 * Sidebar list editor for forms and colors: label (the key follows the label
 * until it is edited by hand), reorder, remove, add, plus optional extra
 * fields per item (the color's swatch).
 */
import { slugify } from "./match";

const { __ } = wp.i18n;
const { Button, TextControl } = wp.components;

/**
 * @param {Object}   props             Props.
 * @param {Array}    props.items       `[{ key, label, … }]`.
 * @param {Function} props.onChange    Receives the next list.
 * @param {string}   props.addLabel    "Add form" / "Add color".
 * @param {Function} [props.renderExtra] `( item, update ) => Element`.
 * @return {Element} List.
 */
export default function ItemList({ items, onChange, addLabel, renderExtra }) {
  const update = (index, patch) =>
    onChange(
      items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );

  const move = (index, by) => {
    const next = [...items];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    onChange(next);
  };

  const setLabel = (index, label) => {
    const item = items[index];
    const follows = !item.key || item.key === slugify(item.label);
    update(index, follows ? { label, key: slugify(label) } : { label });
  };

  return (
    <div className="color-swatcher-list">
      {items.map((item, index) => (
        <div className="color-swatcher-list__item" key={index}>
          <TextControl
            __nextHasNoMarginBottom
            __next40pxDefaultSize
            label={__("Name", "flexlayout")}
            value={item.label || ""}
            onChange={(value) => setLabel(index, value)}
          />
          <TextControl
            __nextHasNoMarginBottom
            __next40pxDefaultSize
            label={__("Filename key", "flexlayout")}
            help={__("Matched against image file names.", "flexlayout")}
            value={item.key || ""}
            onChange={(value) => update(index, { key: slugify(value) })}
          />
          {renderExtra && renderExtra(item, (patch) => update(index, patch))}
          <div className="color-swatcher-list__actions">
            <Button
              size="small"
              icon="arrow-up-alt2"
              label={__("Move up", "flexlayout")}
              disabled={index === 0}
              onClick={() => move(index, -1)}
            />
            <Button
              size="small"
              icon="arrow-down-alt2"
              label={__("Move down", "flexlayout")}
              disabled={index === items.length - 1}
              onClick={() => move(index, 1)}
            />
            <Button
              size="small"
              isDestructive
              variant="tertiary"
              onClick={() => onChange(items.filter((_, i) => i !== index))}
            >
              {__("Remove", "flexlayout")}
            </Button>
          </div>
        </div>
      ))}
      <Button
        variant="secondary"
        onClick={() => onChange([...items, { key: "", label: "" }])}
      >
        {addLabel}
      </Button>
    </div>
  );
}
