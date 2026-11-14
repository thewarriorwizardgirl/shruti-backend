import { model, Schema, type InferSchemaType } from "mongoose";
import type { PublishableContent } from "./contentFields.js";

const summerCampVideoSchema = new Schema(
  {
    videoUrl: { type: String, required: true, trim: true },
    videoPublicId: { type: String, trim: true },
    thumbnailUrl: { type: String, trim: true },
    thumbnailAlt: { type: String, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    sortOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type SummerCampVideoFields =
  InferSchemaType<typeof summerCampVideoSchema> & PublishableContent;

export const SummerCampVideo = model(
  "SummerCampVideo",
  summerCampVideoSchema,
);
