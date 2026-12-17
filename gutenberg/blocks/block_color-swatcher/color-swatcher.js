/**
 * Color swatcher block (flexlayout/color-swatcher): editor registration.
 *
 * A dynamic block: `save` returns null and the server renders the markup
 * (color-swatcher.php). The whole block.json is passed so the editor
 * receives apiVersion 3.
 */
import metadata from "./block.json";
import Edit from "./edit/edit";

const { registerBlockType } = wp.blocks;

export default registerBlockType(metadata, {
  icon: "art",
  edit: Edit,
  save: () => null,
});
