// The World — Sunday 29 November 2026.
// Copies entry.png byte-for-byte into $MAKEFUN_OUTPUT_DIR.
// Refuses to ship a file that is not a 1024x1024 PNG under 1 MiB.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set");
}

const bytes = readFileSync(src);
const fail = (msg) => {
  throw new Error(`entry.png rejected: ${msg}`);
};

// A PNG always starts with these eight bytes.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (bytes.length < 8 || !bytes.subarray(0, 8).equals(PNG_MAGIC)) {
  fail("missing PNG signature");
}

// The bounty caps entries at one mebibyte.
const ONE_MIB = 1024 * 1024;
if (bytes.length > ONE_MIB) {
  fail(`is ${bytes.length} bytes, over the 1 MiB cap`);
}

// The first chunk must be IHDR (13 bytes): width and height follow as
// big-endian uint32 at offsets 16 and 20.
const ihdrLen = bytes.readUInt32BE(8);
const ihdrTag = bytes.toString("ascii", 12, 16);
if (ihdrTag !== "IHDR" || ihdrLen !== 13) {
  fail("first chunk is not a valid IHDR");
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  fail(`is ${width}x${height}, expected 1024x1024`);
}

// The file must end with a proper IEND chunk: zero length, "IEND" tag.
if (bytes.length < 12) {
  fail("too short to hold an IEND chunk");
}
const tailLen = bytes.readUInt32BE(bytes.length - 12);
const tailTag = bytes.toString("ascii", bytes.length - 8, bytes.length - 4);
if (tailLen !== 0 || tailTag !== "IEND") {
  fail("missing IEND trailer");
}

mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
writeFileSync(dest, bytes);

// Read back what was written: the shipped copy must match byte for byte.
const shipped = readFileSync(dest);
if (!shipped.equals(bytes)) {
  fail("written copy does not match entry.png");
}
console.log(`wrote ${bytes.length} bytes to ${dest}`);
