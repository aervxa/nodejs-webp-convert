import { readdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import { join, extname, basename } from "node:path";

const SOURCE_DIR = "source";
const OUTPUT_DIR = "out";
const CWEBP_PATH = "cwebp.exe";
const QUALITY = "80";

const SUPPORTED_EXTS = [".png", ".jpg", ".jpeg", ".tif", ".tiff", ".bmp"];

async function convertAll() {
  const files = await readdir(SOURCE_DIR, { withFileTypes: true });

  const imageFiles = files
    .filter(f => f.isFile() && SUPPORTED_EXTS.includes(extname(f.name).toLowerCase()))
    .map(f => f.name);

  if (imageFiles.length === 0) {
    console.log("No supported image files found in source/");
    return;
  }

  for (const file of imageFiles) {
    const inputPath = join(SOURCE_DIR, file);
    const outputName = basename(file, extname(file)) + ".webp";
    const outputPath = join(OUTPUT_DIR, outputName);

    console.log(`Converting ${file} -> ${outputName}`);

    await new Promise((resolve, reject) => {
      const proc = spawn(CWEBP_PATH, ["-q", QUALITY, inputPath, "-o", outputPath], {
        stdio: "inherit"
      });

      proc.on("exit", code => {
        if (code === 0) resolve();
        else reject(new Error(`❌ Failed: ${file} (exit code ${code})`));
      });
    });
  }

  console.log("✅ All conversions complete.");
}

convertAll().catch(err => {
  console.error("💥 Conversion error:", err.message);
});