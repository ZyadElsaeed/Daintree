const sharp = require('sharp');
const path = require('path');

const srcPath = path.join(__dirname, 'mobile', 'assets', 'images', 'splash-screen.png');
const outPath = srcPath;

sharp(srcPath)
  .metadata()
  .then(meta => {
    const statusBarHeight = Math.round(44 * (meta.height / 812));
    console.log('Cropping top', statusBarHeight, 'px (status bar) from', meta.width, 'x', meta.height);
    return sharp(srcPath)
      .extract({
        left: 0,
        top: statusBarHeight,
        width: meta.width,
        height: meta.height - statusBarHeight,
      })
      .png()
      .toBuffer();
  })
  .then(buffer => sharp(buffer).toFile(outPath))
  .then(() => console.log('Fixed splash saved'))
  .catch(err => console.error(err));
