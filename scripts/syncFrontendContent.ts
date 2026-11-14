import "dotenv/config";
import { artworkCollections } from "../../shruti-frontend/src/data/artworkCollections.js";
import { cloudinaryImageMap } from "../../shruti-frontend/src/data/cloudinaryImageMap.js";
import { summerCampImageSections } from "../../shruti-frontend/src/data/summerCampContent.js";
import { traditionalArtCollections } from "../../shruti-frontend/src/data/traditionalArt.js";
import { connectToDatabase } from "../src/config/database.js";
import { ArtworkCard } from "../src/models/ArtworkCard.js";
import { SummerCampImage } from "../src/models/SummerCampImage.js";
import { TraditionalArtCard } from "../src/models/TraditionalArtCard.js";
import mongoose from "mongoose";

const artworkTypeByCollectionId: Record<
  string,
  "Handmade card" | "Digital Art" | "Pocket Painting" | "Pen & Ink"
> = {
  "artwork-handmade-cards": "Handmade card",
  "artwork-digital-art": "Digital Art",
  "artwork-pocket-paintings": "Pocket Painting",
  "artwork-pen-and-ink": "Pen & Ink",
};

function getCloudinaryAsset(localUrl: string): {
  imageUrl: string;
  imagePublicId: string;
} {
  const imageUrl = cloudinaryImageMap[localUrl];
  if (!imageUrl) {
    throw new Error(`Missing Cloudinary mapping for ${localUrl}`);
  }

  const relativePath = localUrl.replace(/^\/images\//, "");
  const extensionIndex = relativePath.lastIndexOf(".");
  if (extensionIndex < 0) {
    throw new Error(`Could not determine image type for ${localUrl}`);
  }

  return {
    imageUrl,
    imagePublicId: `shruti/site/images/${relativePath.slice(0, extensionIndex)}`,
  };
}

async function syncArtwork(): Promise<number> {
  const operations = artworkCollections.flatMap((collection) => {
    const type = artworkTypeByCollectionId[collection.id];
    if (!type) throw new Error(`Unknown artwork collection: ${collection.id}`);

    return collection.items.map((item, index) => {
      if (!item.image) throw new Error(`Artwork item "${item.title}" has no image`);
      const { imageUrl, imagePublicId } = getCloudinaryAsset(item.image);
      return {
        updateOne: {
          filter: { title: item.title, type },
          update: {
            $setOnInsert: {
              title: item.title,
              type,
              description: item.description,
              imageUrl,
              imagePublicId,
              imageAlt: item.alt,
              sortOrder: index,
              isPublished: true,
            },
          },
          upsert: true,
        },
      };
    });
  });

  if (!operations.length) return 0;
  const result = await ArtworkCard.bulkWrite(operations, { ordered: true });
  return result.upsertedCount;
}

async function syncTraditionalArt(): Promise<number> {
  const operations = traditionalArtCollections.flatMap((collection) =>
    collection.items.map((item, index) => {
      if (!item.image) throw new Error(`Traditional art "${item.title}" has no image`);
      const { imageUrl, imagePublicId } = getCloudinaryAsset(item.image);
      return {
        updateOne: {
          filter: { title: item.title, type: collection.type },
          update: {
            $setOnInsert: {
              title: item.title,
              type: collection.type,
              description: item.description,
              imageUrl,
              imagePublicId,
              imageAlt: item.alt,
              sortOrder: index,
              isPublished: true,
            },
          },
          upsert: true,
        },
      };
    }),
  );

  if (!operations.length) return 0;
  const result = await TraditionalArtCard.bulkWrite(operations, { ordered: true });
  return result.upsertedCount;
}

async function syncSummerCampImages(): Promise<number> {
  const operations = summerCampImageSections.flatMap((gallery) =>
    gallery.items.map((item, index) => {
      if (!item.image) throw new Error(`Summer camp image "${item.title}" has no image`);
      const { imageUrl, imagePublicId } = getCloudinaryAsset(item.image);
      return {
        updateOne: {
          filter: { title: item.title, section: gallery.section },
          update: {
            $setOnInsert: {
              title: item.title,
              section: gallery.section,
              description: item.description,
              imageUrl,
              imagePublicId,
              imageAlt: item.alt,
              sortOrder: index,
              isPublished: true,
            },
          },
          upsert: true,
        },
      };
    }),
  );

  if (!operations.length) return 0;
  const result = await SummerCampImage.bulkWrite(operations, { ordered: true });
  return result.upsertedCount;
}

async function main(): Promise<void> {
  await connectToDatabase();
  try {
    const [artwork, traditionalArt, campImages] = await Promise.all([
      syncArtwork(),
      syncTraditionalArt(),
      syncSummerCampImages(),
    ]);

    console.info(
      `Content sync complete. Inserted ${artwork} artwork cards, ${traditionalArt} traditional art cards, and ${campImages} summer camp images.`,
    );
    console.info("Existing records were left unchanged.");
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("Could not sync frontend content:", error);
  process.exitCode = 1;
});
