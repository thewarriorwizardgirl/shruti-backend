import "dotenv/config";
import mongoose from "mongoose";
import { connectToDatabase } from "../src/config/database.js";
import { SummerCampImage } from "../src/models/SummerCampImage.js";

async function main(): Promise<void> {
  await connectToDatabase();
  try {
    const result = await SummerCampImage.deleteMany({
      section: "Hands-On Workshop Photography",
    }).exec();
    console.info(`Removed ${result.deletedCount} retired summer camp images.`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("Could not remove retired summer camp images:", error);
  process.exitCode = 1;
});
