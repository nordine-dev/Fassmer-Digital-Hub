import zlib from 'node:zlib';
import { AppError } from './AppError.js';

export const MAX_LOGO_BYTES = 300 * 1024;
const MAX_SIDE = 2000;
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
const reject = (message, field) => {
  throw new AppError(400, message, [{ field, message }]);
};

// The PDF library decodes PNG files asynchronously and would crash the server on a damaged one,
// so every PNG is decoded here once before it is stored.
function isValidPng(file) {
  const parts = [];
  let header;
  let palette = false;
  let ended = false;
  for (let at = 8; at + 12 <= file.length && !ended; ) {
    const length = file.readUInt32BE(at);
    const type = file.toString('latin1', at + 4, at + 8);
    if (at + 12 + length > file.length) return false;
    const data = file.subarray(at + 8, at + 8 + length);
    if (type === 'IHDR') header = data;
    if (type === 'PLTE') palette = length > 0 && length % 3 === 0;
    if (type === 'IDAT') parts.push(data);
    ended = type === 'IEND';
    at += 12 + length;
  }
  if (!ended || header?.length !== 13) return false;
  const [width, height] = [header.readUInt32BE(0), header.readUInt32BE(4)];
  const [depth, colour, , , interlace] = header.subarray(8);
  if (!width || !height || width > MAX_SIDE || height > MAX_SIDE || depth !== 8 || interlace !== 0 || !CHANNELS[colour]) return false;
  if (colour === 3 && !palette) return false;
  const row = 1 + width * CHANNELS[colour];
  try {
    const pixels = zlib.inflateSync(Buffer.concat(parts), { maxOutputLength: row * height });
    if (pixels.length !== row * height) return false;
    for (let at = 0; at < pixels.length; at += row) if (pixels[at] > 4) return false;
    return true;
  } catch {
    return false;
  }
}

function isValidJpeg(file) {
  if (file.length < 4 || file.readUInt16BE(0) !== 0xffd8) return false;
  for (let at = 2; at + 9 < file.length; ) {
    if (file[at] !== 0xff) return false;
    const marker = file[at + 1];
    // Start of frame: the size of the picture.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      const [height, width] = [file.readUInt16BE(at + 5), file.readUInt16BE(at + 7)];
      return width > 0 && height > 0 && width <= MAX_SIDE && height <= MAX_SIDE;
    }
    at += 2 + file.readUInt16BE(at + 2);
  }
  return false;
}

/** Checks the content itself, not the name or type claimed by the browser. */
function readPicture(base64, field, tooLarge) {
  const data = Buffer.from(base64, 'base64');
  if (data.length > MAX_LOGO_BYTES) reject(tooLarge, field);
  if (data.subarray(0, 8).equals(PNG)) {
    if (isValidPng(data)) return { data, contentType: 'image/png' };
  } else if (isValidJpeg(data)) return { data, contentType: 'image/jpeg' };
  return reject('Verwenden Sie eine PNG- oder JPEG-Datei mit höchstens 2000 × 2000 Pixeln (PNG mit 8 Bit, ohne Interlacing)', field);
}

export const readLogo = (base64) => readPicture(base64, 'data', 'Das Logo darf höchstens 300 KB groß sein');
export const readBoatPhoto = (base64) => readPicture(base64, 'photo', 'Das Foto darf höchstens 300 KB groß sein');
