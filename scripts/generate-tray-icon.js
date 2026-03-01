import { PNG } from "pngjs";
import { writeFileSync } from "fs";

const SIZE = 44;
const png = new PNG({ width: SIZE, height: SIZE, filterType: -1 });

function setPixel(x, y, r, g, b, a) {
  if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) return;
  const idx = (SIZE * y + x) << 2;
  png.data[idx] = r;
  png.data[idx + 1] = g;
  png.data[idx + 2] = b;
  png.data[idx + 3] = a;
}

function isInsideDroplet(px, py) {
  const cx = SIZE / 2;
  const circleY = 28;
  const circleR = 13;
  const tipY = 4;

  const dx = px - cx;
  const dy = py - circleY;
  if (dx * dx + dy * dy <= circleR * circleR) {
    return true;
  }

  if (py >= tipY && py <= circleY) {
    const t = (py - tipY) / (circleY - tipY);
    const halfWidth = t * circleR;
    if (Math.abs(px - cx) <= halfWidth) {
      return true;
    }
  }

  return false;
}

for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    if (isInsideDroplet(x + 0.5, y + 0.5)) {
      setPixel(x, y, 0, 0, 0, 255);
    } else {
      setPixel(x, y, 0, 0, 0, 0);
    }
  }
}

const buffer = PNG.sync.write(png);
writeFileSync("src-tauri/icons/tray-icon.png", buffer);
console.log(`Created tray-icon.png: ${buffer.length} bytes, ${SIZE}x${SIZE}`);
