const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const svgPath = path.join(__dirname, 'Splash.svg');
const logoPath = path.join(__dirname, 'mobile', 'assets', 'images', 'logo.png');

const svgBuffer = fs.readFileSync(svgPath);

sharp(svgBuffer, { density: 300 })
  .resize(1125, 2436)
  .png()
  .toBuffer()
  .then(buf => sharp(buf).metadata().then(m => ({ buf, m })))
  .then(({ buf, m }) => {
    const left = Math.round(m.width * 0.05);
    const top = Math.round(m.height * 0.22);
    const w = Math.round(m.width * 0.90);
    const h = Math.round(m.height * 0.45);
    console.log('Full image:', m.width, 'x', m.height);
    console.log('Extracting logo:', left, top, w, h);
    return sharp(buf)
      .extract({ left, top, width: w, height: h })
      .png()
      .toFile(logoPath);
  })
  .then(() => {
    return sharp(logoPath).metadata();
  })
  .then(m => console.log('Logo saved:', m.width, 'x', m.height))
  .catch(err => console.error(err));
