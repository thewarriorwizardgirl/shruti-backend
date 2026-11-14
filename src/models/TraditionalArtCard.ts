import { model, Schema, type InferSchemaType } from "mongoose";
import type { PublishableContent } from "./contentFields.js";

export const traditionalArtTypes = ["Mehandi", "Rangoli"] as const;

const traditionalArtCardSchema = new Schema(
  {
    imageUrl: { type: String, required: true, trim: true },
    imagePublicId: { type: String, trim: true },
    imageAlt: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, min: 0 },
    type: { type: String, enum: traditionalArtTypes, required: true },
    sortOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type TraditionalArtCardFields =
  InferSchemaType<typeof traditionalArtCardSchema> & PublishableContent;

export const TraditionalArtCard = model(
  "TraditionalArtCard",
  traditionalArtCardSchema,
);
