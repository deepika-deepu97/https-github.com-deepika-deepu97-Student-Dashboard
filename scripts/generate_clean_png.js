import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

async function generateCleanTransparentCutout(inputPath, outputPath) {
  const image = sharp(inputPath);
  const metadata = await image.metadata();
  const { width, height } = metadata;
  
  const rawBuffer = await image.ensureAlpha().raw().toBuffer();
  
  // Flood fill from all borders to find outer white background
  const visited = new Uint8Array(width * height);
  const queue = [];

  for (let x = 0; x < width; x++) {
    queue.push([x, 0]);
    queue.push([x, height - 1]);
  }
  for (let y = 0; y < height; y++) {
    queue.push([0, y]);
    queue.push([width - 1, y]);
  }

  while (queue.length > 0) {
    const [cx, cy] = queue.shift();
    const pos = cy * width + cx;
    if (visited[pos]) continue;

    const idx = pos * 4;
    const r = rawBuffer[idx];
    const g = rawBuffer[idx + 1];
    const b = rawBuffer[idx + 2];

    // Background is near white
    const isBg = (r >= 238 && g >= 238 && b >= 238);

    if (isBg) {
      visited[pos] = 1;
      rawBuffer[idx + 3] = 0; // Alpha 0

      if (cx > 0 && !visited[cy * width + (cx - 1)]) queue.push([cx - 1, cy]);
      if (cx < width - 1 && !visited[cy * width + (cx + 1)]) queue.push([cx + 1, cy]);
      if (cy > 0 && !visited[(cy - 1) * width + cx]) queue.push([cx, cy - 1]);
      if (cy < height - 1 && !visited[(cy + 1) * width + cx]) queue.push([cx, cy + 1]);
    }
  }

  // Multi-pass edge anti-aliasing & de-haloing (remove white halos around dark hair/gown)
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const pos = y * width + x;
      const idx = pos * 4;
      
      if (!visited[pos]) {
        // Count surrounding background transparent pixels
        let transparentNeighbors = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (visited[(y + dy) * width + (x + dx)]) {
              transparentNeighbors++;
            }
          }
        }

        if (transparentNeighbors > 0) {
          const r = rawBuffer[idx];
          const g = rawBuffer[idx + 1];
          const b = rawBuffer[idx + 2];
          const brightness = (r + g + b) / 3;

          // If pixel was blended with white background, de-contaminate
          if (brightness > 220) {
            const alphaVal = Math.max(0.1, 1 - (brightness - 220) / 35);
            rawBuffer[idx + 3] = Math.round(255 * alphaVal * (1 - (transparentNeighbors / 8) * 0.4));
          } else if (transparentNeighbors >= 4) {
            rawBuffer[idx + 3] = Math.round(rawBuffer[idx + 3] * 0.85);
          }
        }
      }
    }
  }

  // Trim and add comfortable padding around the character
  const trimmedPng = await sharp(rawBuffer, {
    raw: { width, height, channels: 4 }
  })
  .trim()
  .png()
  .toBuffer();

  // Load trimmed buffer and extend with transparent padding for perfect sticker feel
  await sharp(trimmedPng)
    .extend({
      top: 16,
      bottom: 16,
      left: 16,
      right: 16,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    })
    .png({ compressionLevel: 9, quality: 100 })
    .toFile(outputPath);

  console.log(`Generated high-quality transparent illustration: ${outputPath}`);
}

async function run() {
  const imagesDir = path.resolve('./src/assets/images');
  await generateCleanTransparentCutout(
    path.join(imagesDir, 'grad_boy_pure_white_1787806607332.jpg'),
    path.join(imagesDir, 'graduate_3d_character_transparent.png')
  );
}

run().catch(console.error);
