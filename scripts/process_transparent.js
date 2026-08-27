import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

async function processImage(inputPath, outputPath, mode = 'white') {
  const image = sharp(inputPath);
  const metadata = await image.metadata();
  const { width, height } = metadata;
  
  const rawBuffer = await image.ensureAlpha().raw().toBuffer();
  
  const getPixel = (x, y) => {
    const idx = (y * width + x) * 4;
    return {
      r: rawBuffer[idx],
      g: rawBuffer[idx + 1],
      b: rawBuffer[idx + 2],
      a: rawBuffer[idx + 3],
    };
  };

  // Inspect corners
  const corners = [
    getPixel(0, 0),
    getPixel(width - 1, 0),
    getPixel(0, height - 1),
    getPixel(width - 1, height - 1),
    getPixel(Math.floor(width / 2), 0),
    getPixel(0, Math.floor(height / 2)),
    getPixel(width - 1, Math.floor(height / 2)),
  ];

  console.log(`Processing ${path.basename(inputPath)} (mode: ${mode})`);
  console.log('Corners:', corners.map(c => `(${c.r},${c.g},${c.b})`).join(' '));

  const visited = new Uint8Array(width * height);
  const alphaMap = new Float32Array(width * height);
  alphaMap.fill(1.0); // 1 = solid, 0 = transparent

  if (mode === 'green') {
    // Green screen keying
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const r = rawBuffer[idx];
        const g = rawBuffer[idx + 1];
        const b = rawBuffer[idx + 2];

        // Green difference key
        // Green dominates over red and blue
        const maxRB = Math.max(r, b);
        const greenDiff = g - maxRB;

        if (greenDiff > 30) {
          // Definitely background green
          alphaMap[y * width + x] = 0.0;
          visited[y * width + x] = 1;
        } else if (greenDiff > 5) {
          // Edge transition
          const t = (greenDiff - 5) / 25;
          alphaMap[y * width + x] = Math.max(0, 1 - t);
          // Despill green
          rawBuffer[idx + 1] = Math.round(maxRB);
        } else {
          alphaMap[y * width + x] = 1.0;
          // Slight despill if green is slightly higher than RB
          if (g > maxRB) {
            rawBuffer[idx + 1] = maxRB;
          }
        }
      }
    }
  } else {
    // Flood fill from borders for white or solid background
    const avgR = corners.reduce((acc, c) => acc + c.r, 0) / corners.length;
    const avgG = corners.reduce((acc, c) => acc + c.g, 0) / corners.length;
    const avgB = corners.reduce((acc, c) => acc + c.b, 0) / corners.length;

    const queue = [];
    for (let x = 0; x < width; x++) {
      queue.push([x, 0]);
      queue.push([x, height - 1]);
    }
    for (let y = 0; y < height; y++) {
      queue.push([0, y]);
      queue.push([width - 1, y]);
    }

    const isBgColor = (r, g, b) => {
      // If white background:
      if (avgR > 230 && avgG > 230 && avgB > 230) {
        return (r >= 235 && g >= 235 && b >= 235) ||
               (Math.abs(r - avgR) < 30 && Math.abs(g - avgG) < 30 && Math.abs(b - avgB) < 30);
      }
      const dist = Math.sqrt(Math.pow(r - avgR, 2) + Math.pow(g - avgG, 2) + Math.pow(b - avgB, 2));
      return dist < 40;
    };

    while (queue.length > 0) {
      const [cx, cy] = queue.shift();
      const pos = cy * width + cx;
      if (visited[pos]) continue;

      const idx = pos * 4;
      const r = rawBuffer[idx];
      const g = rawBuffer[idx + 1];
      const b = rawBuffer[idx + 2];

      if (isBgColor(r, g, b)) {
        visited[pos] = 1;
        alphaMap[pos] = 0.0;

        if (cx > 0 && !visited[cy * width + (cx - 1)]) queue.push([cx - 1, cy]);
        if (cx < width - 1 && !visited[cy * width + (cx + 1)]) queue.push([cx + 1, cy]);
        if (cy > 0 && !visited[(cy - 1) * width + cx]) queue.push([cx, cy - 1]);
        if (cy < height - 1 && !visited[(cy + 1) * width + cx]) queue.push([cx, cy + 1]);
      }
    }

    // Edge softening / anti-aliasing
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const pos = y * width + x;
        if (!visited[pos]) {
          // Check if near background
          let bgCount = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (visited[(y + dy) * width + (x + dx)]) bgCount++;
            }
          }
          if (bgCount > 0) {
            const idx = pos * 4;
            const r = rawBuffer[idx];
            const g = rawBuffer[idx + 1];
            const b = rawBuffer[idx + 2];
            const brightness = (r + g + b) / 3;
            if (brightness > 230) {
              const fade = Math.max(0.2, 1 - (brightness - 230) / 25);
              alphaMap[pos] = fade * (1 - (bgCount / 9) * 0.5);
            }
          }
        }
      }
    }
  }

  // Apply alphaMap to rawBuffer
  for (let i = 0; i < width * height; i++) {
    const idx = i * 4;
    rawBuffer[idx + 3] = Math.round(rawBuffer[idx + 3] * alphaMap[i]);
  }

  // Trim extra empty transparent border with nice padding
  const trimmed = sharp(rawBuffer, {
    raw: { width, height, channels: 4 }
  }).trim();

  await trimmed
    .png({ compressionLevel: 9, quality: 100 })
    .toFile(outputPath);

  console.log(`Saved transparent image to ${outputPath}`);
}

async function run() {
  const imagesDir = path.resolve('./src/assets/images');
  await processImage(
    path.join(imagesDir, 'grad_boy_pure_white_1787806607332.jpg'),
    path.join(imagesDir, 'graduate_3d_clean_transparent.png'),
    'white'
  );
  await processImage(
    path.join(imagesDir, 'solo_grad_cutout_1787806589646.jpg'),
    path.join(imagesDir, 'graduate_3d_green_transparent.png'),
    'green'
  );
}

run().catch(console.error);
