// news-image-20261129 — entrypoint.
// Copies the rendered front page (entry.png, 1024x1024, under 1 MiB) into
// the output directory after verifying it is a genuine PNG of the right
// size. Run with:
//   MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
// The output is <output dir>/entry.png, byte for byte.

import { copyFile, mkdir, readFile, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_MAGIC = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);
const MAX_BYTES = 1024 * 1024;
const EDGE = 1024;
const IEND = Buffer.from("IEND", "ascii");

const scriptDir = dirname(fileURLToPath(import.meta.url));
const entryPath = join(scriptDir, "entry.png");
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(scriptDir, "output");
const outputPath = join(outputDir, "entry.png");

function fail(reason: string): never {
  console.error(`entrypoint: ${reason}`);
  process.exit(1);
}

async function loadEntryBytes(): Promise<Buffer> {
  let info;
  try {
    info = await stat(entryPath);
  } catch {
    fail(`entry.png not found at ${entryPath}`);
  }
  if (!info.isFile()) {
    fail("entry.png is not a regular file");
  }
  return readFile(entryPath);
}

function checkPngMagic(bytes: Buffer): void {
  if (bytes.length < PNG_MAGIC.length) {
    fail("entry.png is too short to be a PNG");
  }
  if (!bytes.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC)) {
    fail("entry.png does not start with the PNG signature");
  }
}

function checkByteSize(bytes: Buffer): void {
  if (bytes.length > MAX_BYTES) {
    fail(`entry.png is ${bytes.length} bytes, over the ${MAX_BYTES} byte cap`);
  }
}

function checkSquare(bytes: Buffer): void {
  if (bytes.length < 24) {
    fail("entry.png is too short to hold an IHDR chunk");
  }
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width !== EDGE || height !== EDGE) {
    fail(`entry.png is ${width}x${height}, expected ${EDGE}x${EDGE}`);
  }
}

function checkTrailer(bytes: Buffer): void {
  if (bytes.length < 12) {
    fail("entry.png is too short to hold an IEND trailer");
  }
  const tail = bytes.subarray(bytes.length - 12);
  if (!tail.subarray(4, 8).equals(IEND)) {
    fail("entry.png has no IEND trailer at its end");
  }
}

async function run(): Promise<void> {
  const bytes = await loadEntryBytes();
  // Size first: it is the cheapest rejection, then the format checks.
  checkByteSize(bytes);
  checkPngMagic(bytes);
  checkSquare(bytes);
  checkTrailer(bytes);
  await mkdir(outputDir, { recursive: true });
  await copyFile(entryPath, outputPath);
  const written = await readFile(outputPath);
  if (Buffer.compare(written, bytes) !== 0) {
    fail("output read-back differs from entry.png");
  }
  console.log(`entrypoint: ${outputPath} written (${bytes.length} bytes)`);
}

run().catch((error: unknown) => {
  fail(error instanceof Error ? error.message : String(error));
});
