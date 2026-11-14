import { model, Schema, type InferSchemaType } from "mongoose";
import type { PublishableContent } from "./contentFields.js";

export const artworkTypes = [
  "Handmade card",
  "Digital Art",
  "Pocket Painting",
  "Pen & Ink",
] as const;

const artworkCardSchema = new Schema(
  {
    imageUrl: { type: String, required: true, trim: true },
    imagePublicId: { type: String, trim: true },
    imageAlt: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, min: 0 },
    type: { type: String, enum: artworkTypes, required: true },
    sortOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type ArtworkCardFields = InferSchemaType<typeof artworkCardSchema> &
  PublishableContent;

export const ArtworkCard = model("ArtworkCard", artworkCardSchema);
