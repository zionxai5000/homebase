import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

function png(size, paint) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = paint(x + 0.5, y + 0.5, size);
      const i = row + 1 + x * 4;
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
      raw[i + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(zlib.crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

function insideRound(x, y, size, radius) {
  const r = radius;
  const s = size;
  if (x >= r && x <= s - r) return y >= 0 && y <= s;
  if (y >= r && y <= s - r) return x >= 0 && x <= s;
  const cx = x < r ? r : s - r;
  const cy = y < r ? r : s - r;
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}

function paint(x, y, size) {
  const n = (v) => v / size;
  const nx = n(x);
  const ny = n(y);
  if (!insideRound(x, y, size, size * 0.22)) return [0, 0, 0, 0];
  let color = [12, 124, 55, 255];
  const inRoof =
    ny >= 0.2 &&
    ny <= 0.46 &&
    Math.abs(nx - 0.5) <= (ny - 0.18) * 0.95;
  const inWall = nx >= 0.3 && nx <= 0.7 && ny >= 0.42 && ny <= 0.78;
  const inDoor = nx >= 0.44 && nx <= 0.56 && ny >= 0.56 && ny <= 0.78;
  const inWindow = nx >= 0.34 && nx <= 0.42 && ny >= 0.5 && ny <= 0.6;
  if (inRoof || inWall) color = [255, 248, 236, 255];
  if (inDoor) color = [249, 184, 45, 255];
  if (inWindow) color = [43, 169, 224, 255];
  const dots = [0.3, 0.4, 0.5, 0.6, 0.7];
  const dotColors = [
    [249, 184, 45],
    [43, 169, 224],
    [239, 93, 168],
    [247, 148, 32],
    [155, 93, 229],
  ];
  dots.forEach((dx, index) => {
    if ((nx - dx) ** 2 + (ny - 0.88) ** 2 < 0.012 ** 2) color = [...dotColors[index], 255];
  });
  return color;
}

const dir = path.join(process.cwd(), "public", "icons");
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "icon-192.png"), png(192, paint));
fs.writeFileSync(path.join(dir, "icon-512.png"), png(512, paint));
console.log("wrote icons");
