import { model, Schema, type InferSchemaType } from "mongoose";
import type { PublishableContent } from "./contentFields.js";

export const summerCampImageSections = [
  "Workshop Highlights",
  "Hands-On Workshop Photography",
] as const;

const summerCampImageSchema = new Schema(
  {
    imageUrl: { type: String, required: true, trim: true },
    imagePublicId: { type: String, trim: true },
    imageAlt: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    date: { type: Date },
    section: { type: String, enum: summerCampImageSections, required: true },
    sortOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type SummerCampImageFields =
  InferSchemaType<typeof summerCampImageSchema> & PublishableContent;

export const SummerCampImage = model("SummerCampImage", summerCampImageSchema);
