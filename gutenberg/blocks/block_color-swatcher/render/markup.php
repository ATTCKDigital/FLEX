<?php
/**
 * Color swatcher block: markup.
 *
 * The forms render in the default color with real `src`s, so the block reads
 * correctly without JavaScript. The swatch row is `hidden` until the
 * ColorSwatcher component initialises. No inline scripts, no enqueues.
 *
 * @package FLEX
 */

namespace FLEX_LAYOUT_SYSTEM\Blocks\ColorSwatcher;

use function FLEX_LAYOUT_SYSTEM\Components\Margin\margin_options_classes;
use function FLEX_LAYOUT_SYSTEM\Components\Border\border_options_classes;
use function FLEX_LAYOUT_SYSTEM\Components\Padding\padding_options_classes;

const COMPONENT = 'ColorSwatcher';

/**
 * Root classes: base, `className`, the margin / padding / border option classes.
 *
 * @param array $attributes Block attributes.
 * @return string
 */
function root_classes( array $attributes ): string {
	$classes = implode(
		' ',
		[
			'component component-color-swatcher',
			field( $attributes, 'className' ),
			margin_options_classes( $attributes ),
			padding_options_classes( $attributes ),
			border_options_classes( $attributes ),
		]
	);

	return implode( ' ', array_unique( preg_split( '/\s+/', $classes, -1, PREG_SPLIT_NO_EMPTY ) ) );
}

/**
 * `data-component-name`: ColorSwatcher plus any names set in the editor.
 *
 * @param array $attributes Block attributes.
 * @return string
 */
function component_names( array $attributes ): string {
	$names   = preg_split( '/[\s,]+/', field( $attributes, 'dataComponentName' ), -1, PREG_SPLIT_NO_EMPTY );
	$names[] = COMPONENT;

	return implode( ' ', array_unique( $names ) );
}

/**
 * One form: its image in the default color, plus every color's URL for the component.
 *
 * @param array  $form    Resolved form.
 * @param array  $color   Default color.
 * @param string $default Default color key.
 * @return string
 */
function render_form( array $form, array $color, string $default ): string {
	$image = $form['images'][ $default ];
	$urls  = array_map( static fn( $item ) => $item['url'], $form['images'] );

	return sprintf(
		'<li class="component-color-swatcher__form" data-label="%1$s" data-images="%2$s"><img class="component-color-swatcher__image" src="%3$s" alt="%4$s" width="%5$d" height="%6$d" loading="lazy" decoding="async"></li>',
		esc_attr( $form['label'] ),
		esc_attr( (string) wp_json_encode( $urls ) ),
		esc_url( $image['url'] ),
		/* translators: 1: form name, 2: color name. */
		esc_attr( sprintf( __( '%1$s in %2$s', 'flexlayout' ), $form['label'], $color['label'] ) ),
		$image['width'],
		$image['height']
	);
}

/**
 * One swatch: a radio button whose name is the color (the image's alt, or
 * visually hidden text for a flat color).
 *
 * @param array $color    Resolved color.
 * @param bool  $selected Whether it is the default.
 * @return string
 */
function render_swatch( array $color, bool $selected ): string {
	$inner = $color['swatch']
		? sprintf(
			'<img src="%1$s" alt="%2$s" width="%3$d" height="%4$d" decoding="async">',
			esc_url( $color['swatch']['url'] ),
			esc_attr( $color['label'] ),
			$color['swatch']['width'],
			$color['swatch']['height']
		)
		: '<span class="screen-reader-text">' . esc_html( $color['label'] ) . '</span>';

	return sprintf(
		'<button type="button" role="radio" class="component-color-swatcher__swatch" data-color="%1$s" data-label="%2$s" aria-checked="%3$s" tabindex="%4$s"%5$s>%6$s</button>',
		esc_attr( $color['key'] ),
		esc_attr( $color['label'] ),
		$selected ? 'true' : 'false',
		$selected ? '0' : '-1',
		$color['hex'] ? ' style="--swatch-color:' . esc_attr( $color['hex'] ) . '"' : '',
		$inner
	);
}

/**
 * The block.
 *
 * @param array $attributes Block attributes.
 * @param array $model      resolve_model() result.
 * @return string
 */
function render_swatcher( array $attributes, array $model ): string {
	$default = $model['default'];
	$current = $model['colors'][ array_search( $default, array_column( $model['colors'], 'key' ), true ) ];
	$columns = max( 1, min( 6, (int) ( $attributes['columnsPhone'] ?? 3 ) ) );
	$label   = field( $attributes, 'ariaLabel' );
	$options = [ 'hover' => ! isset( $attributes['hoverPreview'] ) || (bool) $attributes['hoverPreview'] ];

	$forms = '';
	foreach ( $model['forms'] as $form ) {
		$forms .= render_form( $form, $current, $default );
	}

	$swatches = '';
	foreach ( $model['colors'] as $color ) {
		$swatches .= render_swatch( $color, $color['key'] === $default );
	}

	return sprintf(
		'<div class="%1$s" data-component-name="%2$s" data-component-options="%3$s" style="--color-swatcher-columns-phone:%4$d;--color-swatcher-forms:%5$d"><ul class="component-color-swatcher__forms" role="list">%6$s</ul><div class="component-color-swatcher__swatches" role="radiogroup" aria-label="%7$s" hidden>%8$s</div></div>',
		esc_attr( root_classes( $attributes ) ),
		esc_attr( component_names( $attributes ) ),
		esc_attr( (string) wp_json_encode( $options ) ),
		$columns,
		count( $model['forms'] ),
		$forms,
		esc_attr( '' !== $label ? $label : __( 'Color', 'flexlayout' ) ),
		$swatches
	);
}
