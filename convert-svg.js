const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const svgPath = path.join(__dirname, 'Splash.svg');
const outPath = path.join(__dirname, 'mobile', 'assets', 'images', 'splash-screen.png');

const svgBuffer = fs.readFileSync(svgPath);

sharp(svgBuffer, { density: 300 })
  .resize(1125, 2436)
  .png({ quality: 100 })
  .toFile(outPath)
  .then(() => console.log('Converted SVG to PNG at', outPath))
  .catch(err => console.error('Error:', err));
