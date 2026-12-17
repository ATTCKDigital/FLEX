/**
 * Sidebar: settings, forms, colors (with swatch image or hex), the image
 * grid, then the shared FLEX option panels.
 */
import BorderOptions from "../../../components/gb-component_border";
import DataComponentNameOptions from "../../../components/gb-component_data-component-name";
import MarginOptions from "../../../components/gb-component_margin";
import PaddingOptions from "../../../components/gb-component_padding";

import ItemList from "./item-list";
import ImageGrid from "./image-grid";
import { pruneImages } from "./match";

const { __ } = wp.i18n;
const { InspectorControls, MediaUpload, MediaUploadCheck } = wp.blockEditor;
const {
  Button,
  PanelBody,
  RangeControl,
  SelectControl,
  TextControl,
  ToggleControl,
} = wp.components;

/**
 * Swatch fields of one color: an image (preferred) or a hex fallback.
 *
 * @param {Object} media Preview data keyed by ID.
 * @return {Function} `( item, update ) => Element`.
 */
const swatchFields = (media) => (item, update) => {
  const swatch = item.swatchId ? media[item.swatchId] : null;
  return (
    <div className="color-swatcher-list__swatch">
      <MediaUploadCheck>
        <MediaUpload
          allowedTypes={["image"]}
          value={item.swatchId}
          onSelect={(a) => update({ swatchId: a.id })}
          render={({ open }) => (
            <Button variant="secondary" size="small" onClick={open}>
              {swatch ? (
                <img src={swatch.thumbUrl} alt="" />
              ) : (
                __("Swatch image", "flexlayout")
              )}
            </Button>
          )}
        />
      </MediaUploadCheck>
      {item.swatchId ? (
        <Button
          size="small"
          variant="link"
          isDestructive
          onClick={() => update({ swatchId: 0 })}
        >
          {__("Remove image", "flexlayout")}
        </Button>
      ) : null}
      <TextControl
        __nextHasNoMarginBottom
        __next40pxDefaultSize
        label={__("Color (hex, used without an image)", "flexlayout")}
        value={item.hex || ""}
        placeholder="#cccccc"
        onChange={(value) => update({ hex: value })}
      />
    </div>
  );
};

/**
 * @param {Object} props       Block edit props.
 * @param {Object} props.media Preview data keyed by ID.
 * @return {Element} Inspector controls.
 */
export default function Inspector(props) {
  const { attributes, setAttributes, media } = props;
  const forms = attributes.forms || [];
  const colors = attributes.colors || [];
  const images = attributes.images || {};

  const setForms = (next) =>
    setAttributes({ forms: next, images: pruneImages(images, next, colors) });
  const setColors = (next) =>
    setAttributes({ colors: next, images: pruneImages(images, forms, next) });

  return (
    <InspectorControls>
      <PanelBody title={__("Swatcher settings", "flexlayout")}>
        <SelectControl
          __nextHasNoMarginBottom
          __next40pxDefaultSize
          label={__("Color shown first", "flexlayout")}
          value={attributes.defaultColor || ""}
          options={[
            { label: __("First color", "flexlayout"), value: "" },
            ...colors
              .filter((c) => c.key)
              .map((c) => ({ label: c.label || c.key, value: c.key })),
          ]}
          onChange={(value) => setAttributes({ defaultColor: value })}
        />
        <ToggleControl
          __nextHasNoMarginBottom
          label={__("Preview on hover", "flexlayout")}
          help={__("Click or tap always selects.", "flexlayout")}
          checked={attributes.hoverPreview !== false}
          onChange={(value) => setAttributes({ hoverPreview: value })}
        />
        <RangeControl
          __nextHasNoMarginBottom
          __next40pxDefaultSize
          label={__("Forms per row on phones", "flexlayout")}
          min={1}
          max={6}
          value={attributes.columnsPhone || 3}
          onChange={(value) => setAttributes({ columnsPhone: value })}
        />
        <TextControl
          __nextHasNoMarginBottom
          __next40pxDefaultSize
          label={__("Accessible label", "flexlayout")}
          help={__("Names the swatch group for screen readers.", "flexlayout")}
          placeholder={__("Color", "flexlayout")}
          value={attributes.ariaLabel || ""}
          onChange={(value) => setAttributes({ ariaLabel: value })}
        />
      </PanelBody>
      <PanelBody title={__("Forms", "flexlayout")} initialOpen={!forms.length}>
        <ItemList
          items={forms}
          onChange={setForms}
          addLabel={__("Add form", "flexlayout")}
        />
      </PanelBody>
      <PanelBody
        title={__("Colors", "flexlayout")}
        initialOpen={!colors.length}
      >
        <ItemList
          items={colors}
          onChange={setColors}
          addLabel={__("Add color", "flexlayout")}
          renderExtra={swatchFields(media)}
        />
      </PanelBody>
      <PanelBody title={__("Images", "flexlayout")}>
        <ImageGrid
          forms={forms}
          colors={colors}
          images={images}
          media={media}
          onChange={(next) => setAttributes({ images: next })}
        />
      </PanelBody>
      <BorderOptions {...props} />
      <MarginOptions {...props} />
      <PaddingOptions {...props} />
      <DataComponentNameOptions {...props} />
    </InspectorControls>
  );
}
