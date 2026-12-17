<?php
namespace FLEX_LAYOUT_SYSTEM\Blocks\Row;

use function FLEX_LAYOUT_SYSTEM\Components\BackgroundOptions\background_options_classes;
use function FLEX_LAYOUT_SYSTEM\Components\BackgroundOptions\background_options_mobile_styles;
use function FLEX_LAYOUT_SYSTEM\Components\BackgroundOptions\background_options_desktop_styles;
use function FLEX_LAYOUT_SYSTEM\Components\BackgroundOptions\background_options_background_image_wide_styles;
use function FLEX_LAYOUT_SYSTEM\Components\BackgroundOptions\background_options_video_output;

use function FLEX_LAYOUT_SYSTEM\Components\Border\border_options_classes;

use function FLEX_LAYOUT_SYSTEM\Components\Margin\margin_options_classes;

use function FLEX_LAYOUT_SYSTEM\Components\Padding\padding_options_classes;

use function FLEX_LAYOUT_SYSTEM\Components\RowHeight\row_height_options_classes;
use function FLEX_LAYOUT_SYSTEM\Components\RowHeight\row_height_mobile_options_classes;

use function FLEX_LAYOUT_SYSTEM\Components\Scroller\scroller_options_output;

use function FLEX_LAYOUT_SYSTEM\Components\LogoColor\logo_color_options_data_attributes;

add_action( 'init', __NAMESPACE__ . '\register_row_block' );

/**
 * Register the dynamic block.
 *
 * @since 2.1.0
 *
 * @return void
 */
function register_row_block() {
	// Only load if Gutenberg is available.
	if ( ! function_exists( 'register_block_type' ) ) {
		return;
	}

	// Register from block.json (name + attributes); keep the server render callback.
	register_block_type( __DIR__ . '/block.json', [
		'render_callback' => __NAMESPACE__ . '\render_row_block',
	] );
}

/**
 * Server rendering for /blocks/row
 */
function render_row_block($attributes, $content) {
	// Unique per row on the page: the row's background CSS is scoped to this id,
	// so two rows sharing a random id would swap backgrounds.
	static $rowCounter = 0;
	$rowCounter++;
	$sectionDataId = $rowCounter . mt_rand(100,999);
	$class = 'component-row';
	$class .= ' ' . $attributes['className'];
	$class .= $attributes['reverseMobile'] ? ' component-row-reverse-mobile' : '';
	$class .= background_options_classes($attributes);
	$class .= padding_options_classes($attributes);
	$class .= margin_options_classes($attributes);
	$class .= border_options_classes($attributes);
	$class .= row_height_options_classes($attributes);
	$class .= row_height_mobile_options_classes($attributes);

	// Apply relative link id (e.g., page.html#link)
	$id = array_key_exists('anchor', $attributes) ? " id=\"{$attributes['anchor']}\"" : "";

	// Apply data-component-name
	$dataComponentName = array_key_exists('dataComponentName', $attributes) ? " data-component-name=\"{$attributes['dataComponentName']}\"" : "";
	// $dataComponentOptions = array_key_exists('dataComponentOptions', $attributes) ? " data-component-options=\"{$attributes['dataComponentOptions']}\"" : "";

	$dataComponentOptions = "";

	if (array_key_exists('dataComponentOptions', $attributes)) {
		$dataOptions = htmlspecialchars($attributes['dataComponentOptions']);
		$dataComponentOptions = " data-component-options=\"{$dataOptions}\"";
	}

	// FLEX JS components get initialized when a DOM element has 
	// a 'component' class attribute AND a data-component-name attribute
	// NOTE: data-component-options is optional but must be stringified JSON
	if (array_key_exists('dataComponentName', $attributes)) {
		$dataComponentNameLowercase = strtolower($attributes['dataComponentName']);
		$class .= ' component component-' . $dataComponentNameLowercase;
	}

	// Apply background images
	$mobileImage = background_options_mobile_styles($attributes);
	$desktopImage = background_options_desktop_styles($attributes);
	$wideImage = background_options_background_image_wide_styles($attributes);


	// For the optional CSS class
	// TODO: (DP) Remove this in production, testing.
	if ($wideImage) {
		$isWide = '-wide';
	} else {
		$isWide = '';
	}

	if ($mobileImage || $desktopImage) {
		$styleBlock  = "<style>";
		$styleBlock .= 		".component-image-background.component-image-background" . $isWide . "[data-section-id=\"{$sectionDataId}\"]$wideImage{";
		$styleBlock .= 			"{$mobileImage}";
		$styleBlock .= 		"}";
		$styleBlock .= 		"@media only screen and (min-width: 768px){";
		$styleBlock .= 			".component-image-background.component-image-background" . $isWide . "[data-section-id=\"{$sectionDataId}\"]$wideImage{";
		$styleBlock .= 				"{$desktopImage}";
		$styleBlock .= 			"}";
		$styleBlock .= 		"}";
		$styleBlock .= "</style>";
	} else {
		$styleBlock = '';
	}

	// Apply logo color toggle indicator
	$dataLogoColor = logo_color_options_data_attributes($attributes);

	// Apply background video
	$innerContent = background_options_video_output($attributes);
	$innerContent .= scroller_options_output($attributes);

	$innerContent .= "<div class=\"flex-grid component-row-{$attributes['blockAlignment']} component-row-verticalAlignment-{$attributes['verticalAlignment']}\">{$content}</div>";

	// No inline background: $styleBlock paints colour rows. The inline value was always emitted as a
	// broken doubled attribute that browsers ignored, and existing pages are designed around that (v5.6.1).
	$output = "<section{$id} class=\"{$class}\" data-section-id=\"{$sectionDataId}\" data-logo-color=\"{$dataLogoColor}\" style=\"\" {$dataComponentName} {$dataComponentOptions}>{$styleBlock}{$innerContent}</section>";

	return $output;
}
