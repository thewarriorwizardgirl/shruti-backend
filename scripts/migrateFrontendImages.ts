import "dotenv/config";
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { v2 as cloudinary } from "cloudinary";

const backendDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const projectDirectory = path.resolve(backendDirectory, "..");
const imageDirectory = path.join(projectDirectory, "shruti-frontend", "public", "images");
const outputFile = path.join(
  projectDirectory,
  "shruti-frontend",
  "src",
  "data",
  "cloudinaryImageMap.ts",
);
const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

async function findImages(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return findImages(entryPath);
      return entry.isFile() && allowedExtensions.has(path.extname(entry.name).toLowerCase())
        ? [entryPath]
        : [];
    }),
  );
  return nested.flat().sort();
}

async function uploadImage(localPath: string): Promise<[string, string]> {
  const relativePath = path.relative(imageDirectory, localPath).split(path.sep).join("/");
  const publicId = `shruti/site/images/${relativePath.slice(
    0,
    -path.extname(relativePath).length,
  )}`;
  const uploaded = await cloudinary.uploader.upload(localPath, {
    resource_type: "image",
    public_id: publicId,
    overwrite: true,
    invalidate: true,
  });
  return [`/images/${relativePath}`, uploaded.secure_url];
}

async function main(): Promise<void> {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    throw new Error(
      "Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in shruti-backend/.env",
    );
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  const imagePaths = await findImages(imageDirectory);
  if (imagePaths.length === 0) {
    throw new Error(`No image files found under ${imageDirectory}`);
  }

  const results: [string, string][] = [];
  let nextIndex = 0;
  const worker = async () => {
    while (nextIndex < imagePaths.length) {
      const currentIndex = nextIndex++;
      const localPath = imagePaths[currentIndex];
      results[currentIndex] = await uploadImage(localPath);
      console.info(`Uploaded ${currentIndex + 1}/${imagePaths.length}`);
    }
  };

  await Promise.all(Array.from({ length: Math.min(4, imagePaths.length) }, worker));
  const mapping = Object.fromEntries(results);
  await writeFile(
    outputFile,
    `export const cloudinaryImageMap: Record<string, string> = ${JSON.stringify(mapping, null, 2)};\n`,
    "utf8",
  );
  console.info(`Uploaded ${results.length} images and wrote ${outputFile}`);
}

main().catch((error: unknown) => {
  console.error("Could not migrate frontend images:", error);
  process.exitCode = 1;
});
