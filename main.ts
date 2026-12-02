// Cutest Kitten Picture Showdown — entry program.
//
// The entry is one AI-generated picture of a kitten: a tiny cream-white
// kitten in a soft mustard-yellow knitted blanket, head tilted to one side,
// one ear flopped sideways, a tiny happy open-mouth smile with a hint of
// pink tongue, one front paw raised waving hello, big round amber eyes.
// The picture was generated with the media pipeline in this build session
// (see README.md), resized to 1024x1024 and saved as kitten.jpg in this
// repository.
//
// main.ts copies that shipped image to /output/entry.png (or
// $MAKEFUN_OUTPUT_DIR, or the directory given as the first argument).
// No network, no randomness, no files read from outside the repository:
// two runs write byte-identical output.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = process.argv[2] ?? process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const here = dirname(fileURLToPath(import.meta.url));
const outPath = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(join(here, 'kitten.jpg'), outPath);

// Read back what was written and verify it before reporting success: a
// whole JPEG (SOI ... EOI), at most 1 MiB, and exactly the shipped bytes.
const bytes = readFileSync(outPath);
if (bytes.length > 1048576) throw new Error(`entry.png too big: ${bytes.length} bytes`);
if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('entry.png is not a JPEG (no SOI marker)');
if (bytes[bytes.length - 2] !== 0xff || bytes[bytes.length - 1] !== 0xd9) {
  throw new Error('entry.png is truncated (no EOI marker)');
}

// Revision (run 21:08 WIB): the checks above prove the file is a whole
// JPEG of the shipped bytes, but never prove its shape — the gate caps
// the picture at 1024 by 1024, so a swapped-in larger image would have
// sailed through here and failed grading instead. Walk the JPEG markers
// to the frame header and read its height and width straight out of it.
function jpegSize(buf) {
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) throw new Error('entry.png has a broken JPEG marker');
    const marker = buf[i + 1];
    if (marker === 0xd9) break;
    if (marker === 0xc0 || marker === 0xc2) {
      return { height: (buf[i + 5] << 8) | buf[i + 6], width: (buf[i + 7] << 8) | buf[i + 8] };
    }
    if (marker === 0xda) throw new Error('entry.png has no JPEG frame header');
    i += 2 + ((buf[i + 2] << 8) | buf[i + 3]);
  }
  throw new Error('entry.png has no JPEG frame header');
}
const size = jpegSize(bytes);
if (size.width < 1 || size.height < 1 || size.width > 1024 || size.height > 1024) {
  throw new Error(`entry.png is ${size.width}x${size.height}, over the 1024x1024 cap`);
}
const shipped = readFileSync(join(here, 'kitten.jpg'));
if (!bytes.equals(shipped)) throw new Error('entry.png differs from shipped kitten.jpg');
const sha256 = createHash('sha256').update(bytes).digest('hex');
console.log(`wrote ${outPath}: ${bytes.length} bytes, sha256 ${sha256}`);
