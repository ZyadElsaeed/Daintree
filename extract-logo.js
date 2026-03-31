const sharp = require('sharp');
const path = require('path');

const srcPath = path.join(__dirname, 'mobile', 'assets', 'images', 'splash-screen.png');
const outPath = path.join(__dirname, 'mobile', 'assets', 'images', 'logo.png');

sharp(srcPath)
  .metadata()
  .then(meta => {
    console.log('Source image:', meta.width, 'x', meta.height);
    const logoLeft = Math.round(meta.width * 0.12);
    const logoTop = Math.round(meta.height * 0.28);
    const logoWidth = Math.round(meta.width * 0.76);
    const logoHeight = Math.round(meta.height * 0.36);
    console.log('Cropping:', logoLeft, logoTop, logoWidth, logoHeight);

    return sharp(srcPath)
      .extract({ left: logoLeft, top: logoTop, width: logoWidth, height: logoHeight })
      .png()
      .toFile(outPath);
  })
  .then(() => console.log('Logo saved to', outPath))
  .catch(err => console.error('Error:', err));
