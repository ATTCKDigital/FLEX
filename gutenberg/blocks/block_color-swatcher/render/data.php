<?php
/**
 * Color swatcher block: resolve stored attributes into a render model.
 *
 * Stored shape (block.json):
 *   forms   [ { key, label } ]
 *   colors  [ { key, label, swatchId?, hex? } ]
 *   images  { "{formKey}|{colorKey}": attachmentId }
 *
 * Only colors with an image for every listed form are kept, so a swatch never
 * leaves a form blank; forms without an image in the default color are dropped.
 *
 * @package FLEX
 */

namespace FLEX_LAYOUT_SYSTEM\Blocks\ColorSwatcher;

/**
 * A trimmed string field of an array ('' when absent or not a string).
 *
 * @param array  $source Array.
 * @param string $key    Key.
 * @return string
 */
function field( array $source, string $key ): string {
	return isset( $source[ $key ] ) && is_string( $source[ $key ] ) ? trim( $source[ $key ] ) : '';
}

/**
 * Valid `{ key, label }` items with unique keys.
 *
 * @param mixed $items Stored list.
 * @return array[]
 */
function keyed_items( $items ): array {
	$out  = [];
	$seen = [];

	foreach ( is_array( $items ) ? $items : [] as $item ) {
		$key = is_array( $item ) ? sanitize_title( field( $item, 'key' ) ) : '';

		if ( '' === $key || isset( $seen[ $key ] ) ) {
			continue;
		}

		$seen[ $key ] = true;
		$label        = field( $item, 'label' );
		$out[]        = array_merge( $item, [ 'key' => $key, 'label' => '' !== $label ? $label : $key ] );
	}

	return $out;
}

/**
 * Full-size image URL and dimensions of an attachment, or null.
 *
 * @param mixed $id Attachment ID.
 * @return array|null `{ id, url, width, height }`.
 */
function image_data( $id ): ?array {
	$id  = absint( $id );
	$src = $id ? wp_get_attachment_image_src( $id, 'full' ) : false;

	if ( ! $src ) {
		return null;
	}

	return [
		'id'     => $id,
		'url'    => $src[0],
		'width'  => (int) $src[1],
		'height' => (int) $src[2],
	];
}

/**
 * A `#rgb` / `#rrggbb` color, or ''.
 *
 * @param string $hex Stored value.
 * @return string
 */
function clean_hex( string $hex ): string {
	return preg_match( '/^#([0-9a-f]{3}){1,2}$/i', $hex ) ? strtolower( $hex ) : '';
}

/**
 * The render model.
 *
 * @param array $attributes Block attributes.
 * @return array `{ forms, colors, default }`; forms carry `images` keyed by color.
 */
function resolve_model( array $attributes ): array {
	$forms  = keyed_items( $attributes['forms'] ?? [] );
	$colors = keyed_items( $attributes['colors'] ?? [] );
	$stored = is_array( $attributes['images'] ?? null ) ? $attributes['images'] : [];

	foreach ( $forms as &$form ) {
		$form['images'] = [];

		foreach ( $colors as $color ) {
			$image = image_data( $stored[ $form['key'] . '|' . $color['key'] ] ?? 0 );

			if ( $image ) {
				$form['images'][ $color['key'] ] = $image;
			}
		}
	}
	unset( $form );

	$colors = array_values(
		array_filter(
			$colors,
			static function ( $color ) use ( $forms ) {
				foreach ( $forms as $form ) {
					if ( ! isset( $form['images'][ $color['key'] ] ) ) {
						return false;
					}
				}
				return true;
			}
		)
	);

	if ( ! $colors ) {
		return [ 'forms' => [], 'colors' => [], 'default' => '' ];
	}

	$keys    = array_column( $colors, 'key' );
	$wanted  = sanitize_title( field( $attributes, 'defaultColor' ) );
	$default = in_array( $wanted, $keys, true ) ? $wanted : $keys[0];

	foreach ( $colors as &$color ) {
		$color['swatch'] = image_data( $color['swatchId'] ?? 0 );
		$color['hex']    = clean_hex( field( $color, 'hex' ) );
	}
	unset( $color );

	return [
		'forms'   => $forms,
		'colors'  => $colors,
		'default' => $default,
	];
}
