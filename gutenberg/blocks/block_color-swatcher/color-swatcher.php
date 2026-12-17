<?php
/**
 * Color swatcher block (flexlayout/color-swatcher): registration and server render.
 *
 * A dynamic block (apiVersion 3, metadata from block.json). A row of product
 * forms (one image per form and color) above a row of round color swatches;
 * picking a swatch recolors every form. render/data.php resolves the stored
 * attachment IDs, render/markup.php builds the HTML. The front end is the
 * `ColorSwatcher` FLEX component (swatcher.js).
 *
 * @package FLEX
 */

namespace FLEX_LAYOUT_SYSTEM\Blocks\ColorSwatcher;

require_once __DIR__ . '/render/data.php';
require_once __DIR__ . '/render/markup.php';

add_action( 'init', __NAMESPACE__ . '\register_color_swatcher_block' );

/**
 * Register the dynamic block from block.json.
 *
 * @return void
 */
function register_color_swatcher_block() {
	if ( ! function_exists( 'register_block_type' ) ) {
		return;
	}

	register_block_type(
		__DIR__ . '/block.json',
		[
			'render_callback' => __NAMESPACE__ . '\render_color_swatcher_block',
		]
	);
}

/**
 * Server render.
 *
 * @param array $attributes Block attributes.
 * @return string '' until at least one form has an image in the default color.
 */
function render_color_swatcher_block( array $attributes ): string {
	$model = resolve_model( $attributes );

	if ( ! $model['forms'] ) {
		return '';
	}

	return render_swatcher( $attributes, $model );
}
