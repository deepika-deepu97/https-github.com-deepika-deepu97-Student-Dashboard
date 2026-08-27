import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

async function makeTransparent(inputPath, outputPath, options = {}) {
  const image = sharp(inputPath);
  const metadata = await image.metadata();
  const { width, height } = metadata;
  
  // Get raw RGBA buffer
  const rawBuffer = await image.ensureAlpha().raw().toBuffer();
  
  // Find background color from corners
  // Sample corners: (0,0), (width-1, 0), (0, height-1), (width-1, height-1)
  const getPixel = (x, y) => {
    const idx = (y * width + x) * 4;
    return {
      r: rawBuffer[idx],
      g: rawBuffer[idx + 1],
      b: rawBuffer[idx + 2],
      a: rawBuffer[idx + 3],
    };
  };

  // Sample corner colors
  const corners = [
    getPixel(0, 0),
    getPixel(width - 1, 0),
    getPixel(0, height - 1),
    getPixel(width - 1, height - 1),
    getPixel(Math.floor(width / 2), 0),
    getPixel(0, Math.floor(height / 2)),
    getPixel(width - 1, Math.floor(height / 2)),
  ];

  const avgR = corners.reduce((acc, c) => acc + c.r, 0) / corners.length;
  const avgG = corners.reduce((acc, c) => acc + c.g, 0) / corners.length;
  const avgB = corners.reduce((acc, c) => acc + c.b, 0) / corners.length;
  console.log(`Average background RGB: ${avgR}, ${avgG}, ${avgB}`);

  // BFS / Flood fill from borders to only remove connected background
  const visited = new Uint8Array(width * height);
  const queue = [];

  const colorDist = (r, g, b, targetR, targetG, targetB) => {
    return Math.sqrt(
      Math.pow(r - targetR, 2) +
      Math.pow(g - targetG, 2) +
      Math.pow(b - targetB, 2)
    );
  };

  const tolerance = options.tolerance || 45;

  // Add all border pixels to queue if they match background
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

    const dist = colorDist(r, g, b, avgR, avgG, avgB);
    
    // Check lightness / whiteness if background is white
    const isWhiteBg = (avgR > 220 && avgG > 220 && avgB > 220) && (r > 210 && g > 210 && b > 210);
    const isOrangeBg = (avgR > 200 && avgG > 90 && avgB < 50) && dist < tolerance;

    if (dist < tolerance || isWhiteBg || isOrangeBg) {
      visited[pos] = 1;
      
      // Check 4 neighbors
      if (cx > 0 && !visited[cy * width + (cx - 1)]) queue.push([cx - 1, cy]);
      if (cx < width - 1 && !visited[cy * width + (cx + 1)]) queue.push([cx + 1, cy]);
      if (cy > 0 && !visited[(cy - 1) * width + cx]) queue.push([cx, cy - 1]);
      if (cy < height - 1 && !visited[(cy + 1) * width + cx]) queue.push([cx, cy + 1]);
    }
  }

  // Set alpha for visited pixels, with smooth feathering around edges
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pos = y * width + x;
      const idx = pos * 4;

      if (visited[pos]) {
        rawBuffer[idx + 3] = 0; // completely transparent
      } else {
        // Check if adjacent to visited pixel for anti-aliasing
        let hasNeighborBg = false;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
              if (visited[ny * width + nx]) {
                hasNeighborBg = true;
                break;
              }
            }
          }
          if (hasNeighborBg) break;
        }

        if (hasNeighborBg) {
          const r = rawBuffer[idx];
          const g = rawBuffer[idx + 1];
          const b = rawBuffer[idx + 2];
          const dist = colorDist(r, g, b, avgR, avgG, avgB);
          // Smooth alpha transition on edge
          const alphaFactor = Math.min(1, Math.max(0.1, dist / (tolerance * 1.5)));
          rawBuffer[idx + 3] = Math.round(255 * alphaFactor);
        }
      }
    }
  }

  // Trim transparent pixels so bounding box is tight
  const trimmed = sharp(rawBuffer, {
    raw: {
      width,
      height,
      channels: 4,
    }
  }).trim();

  await trimmed
    .png({ compressionLevel: 9, quality: 100 })
    .toFile(outputPath);

  console.log(`Saved transparent trimmed image to ${outputPath}`);
}

async function run() {
  const imagesDir = path.resolve('./src/assets/images');
  await makeTransparent(
    path.join(imagesDir, 'graduate_3d_isolated_1787806263116.jpg'),
    path.join(imagesDir, 'graduate_3d_character_transparent.png'),
    { tolerance: 60 }
  );
  await makeTransparent(
    path.join(imagesDir, 'cute_student_grad_1787736426537.jpg'),
    path.join(imagesDir, 'cute_student_grad_transparent.png'),
    { tolerance: 60 }
  );
}

run().catch(console.error);
