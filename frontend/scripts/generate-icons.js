/**
 * Icon Generation Script
 * 
 * This script helps generate PWA icons from a base image
 * 
 * Usage:
 * 1. Place a 512x512px PNG image as 'icon-base.png' in public/icons/
 * 2. Run: node scripts/generate-icons.js
 * 
 * Requirements:
 * - ImageMagick installed (for resize)
 * - Or use online tools instead
 */

const fs = require('fs');
const path = require('path');

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const baseIconPath = path.join(__dirname, '../public/icons/icon-base.png');
const outputDir = path.join(__dirname, '../public/icons');

console.log('PWA Icon Generator');
console.log('==================');
console.log('');
console.log('To generate icons:');
console.log('1. Place a 512x512px PNG image at: public/icons/icon-base.png');
console.log('2. Install ImageMagick: https://imagemagick.org/script/download.php');
console.log('3. Run this script with ImageMagick commands');
console.log('');
console.log('Or use online tools:');
console.log('- https://realfavicongenerator.net/');
console.log('- https://www.pwabuilder.com/imageGenerator');
console.log('');
console.log('Required icon sizes:');
sizes.forEach(size => {
  console.log(`  - icon-${size}x${size}.png`);
});

// Check if base icon exists
if (fs.existsSync(baseIconPath)) {
  console.log('');
  console.log('✓ Base icon found!');
  console.log('');
  console.log('To generate icons with ImageMagick, run:');
  sizes.forEach(size => {
    console.log(`magick convert "${baseIconPath}" -resize ${size}x${size} "${outputDir}/icon-${size}x${size}.png"`);
  });
} else {
  console.log('');
  console.log('⚠ Base icon not found at:', baseIconPath);
  console.log('Please create a 512x512px icon first.');
}

