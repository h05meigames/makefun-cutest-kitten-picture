// Cutest Kitten Picture Showdown — pembangun entry make.fun.
//
// Menyalin foto kitten (kitten.jpg, di direktori yang sama dengan file ini)
// ke direktori output sebagai entry.png, setelah memverifikasi bahwa file
// tersebut adalah JPEG utuh dan masih dalam batas ukuran yang diizinkan.
//
// - Hanya standard library Node, tanpa network, tanpa randomness:
//   dua run selalu menulis output yang byte-identik.
// - Direktori output: argumen pertama, lalu $MAKEFUN_OUTPUT_DIR,
//   lalu /output bila keduanya tidak ada.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1024 * 1024; // 1 MiB
const MAX_SIDE_PX = 1024; // 1024 px per sisi
const SOURCE_FILE = "kitten.jpg";
const OUTPUT_FILE = "entry.png";

interface JpegInfo {
  width: number;
  height: number;
  bytes: number;
}

function fail(message: string): never {
  throw new Error(message);
}

function sha256Hex(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

// Memeriksa struktur JPEG dan membaca dimensi frame dari header SOF0/SOF2.
// Mengembalikan lebar, tinggi, dan jumlah byte; melempar Error bila file
// bukan JPEG, tidak utuh, atau header frame tidak ditemukan.
function validateJpeg(data: Buffer): JpegInfo {
  if (data.length < 4) {
    fail(`file terlalu kecil untuk JPEG (${data.length} byte)`);
  }
  if (data[0] !== 0xff || data[1] !== 0xd8) {
    fail("bukan file JPEG: byte awal bukan SOI (0xFFD8)");
  }
  if (data[data.length - 2] !== 0xff || data[data.length - 1] !== 0xd9) {
    fail("file JPEG tidak utuh: byte akhir bukan EOI (0xFFD9)");
  }

  // Telusuri segmen marker dari offset 2 sampai header frame ditemukan.
  let offset = 2;
  while (offset + 1 < data.length) {
    if (data[offset] !== 0xff) {
      fail(`marker JPEG tidak valid pada offset ${offset}`);
    }
    // Lewati byte padding 0xFF yang berurutan.
    let marker = data[offset + 1];
    let next = offset + 2;
    while (marker === 0xff) {
      marker = data[next];
      next += 1;
    }
    if (marker === 0xd9) {
      fail("header frame JPEG (SOF0/SOF2) tidak ditemukan sebelum EOI");
    }
    // Marker tanpa segmen panjang: TEM (0x01) dan RST0–RST7 (0xD0–0xD7).
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset = next;
      continue;
    }
    if (next + 2 > data.length) {
      fail("segmen JPEG terpotong");
    }
    const segmentLength = data.readUInt16BE(next);
    if (segmentLength < 2 || next + segmentLength > data.length) {
      fail(
        `panjang segmen JPEG tidak valid untuk marker 0xFF${marker.toString(16).toUpperCase()}`,
      );
    }
    if (marker === 0xc0 || marker === 0xc2) {
      // Segmen SOF minimal: panjang(2) + presisi(1) + tinggi(2) + lebar(2)
      // + jumlah komponen(1) = 8 byte; lebih pendek dari itu tidak bisa
      // memuat dimensi frame yang valid.
      if (segmentLength < 8) {
        fail(`segmen SOF JPEG terlalu pendek (${segmentLength} byte)`);
      }
      // SOF: [panjang 2 byte][presisi 1 byte][tinggi 2 byte][lebar 2 byte]...
      const height = data.readUInt16BE(next + 3);
      const width = data.readUInt16BE(next + 5);
      return { width, height, bytes: data.length };
    }
    offset = next + segmentLength;
  }
  fail("header frame JPEG (SOF0/SOF2) tidak ditemukan");
}

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const sourcePath = join(here, SOURCE_FILE);
  const outputDir = resolve(
    process.argv[2] ?? process.env.MAKEFUN_OUTPUT_DIR ?? "/output",
  );
  const outputPath = join(outputDir, OUTPUT_FILE);

  // Buat folder output dulu (rekursif) sebelum menulis apa pun.
  mkdirSync(outputDir, { recursive: true });

  const bytes = readFileSync(sourcePath);
  if (bytes.length > MAX_BYTES) {
    fail(
      `ukuran ${SOURCE_FILE} ${bytes.length} byte melebihi batas ${MAX_BYTES} byte`,
    );
  }

  const info = validateJpeg(bytes);
  if (info.width > MAX_SIDE_PX || info.height > MAX_SIDE_PX) {
    fail(
      `dimensi ${SOURCE_FILE} ${info.width}x${info.height} melebihi batas ` +
        `${MAX_SIDE_PX}x${MAX_SIDE_PX}`,
    );
  }

  writeFileSync(outputPath, bytes);

  // Baca kembali dan pastikan output byte-identik dengan sumber.
  const written = readFileSync(outputPath);
  if (!written.equals(bytes)) {
    fail(`${outputPath} tidak byte-identik dengan ${SOURCE_FILE}`);
  }

  console.log(
    `${OUTPUT_FILE}: ${written.length} byte, ${info.width}x${info.height}, ` +
      `sha256=${sha256Hex(written)}`,
  );
}

try {
  main();
} catch (error) {
  console.error(`gagal: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
