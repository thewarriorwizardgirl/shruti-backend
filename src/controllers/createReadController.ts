import mongoose, { type FilterQuery, type Model } from "mongoose";
import type { NextFunction, Request, Response } from "express";
import type { PublishableContent } from "../models/contentFields.js";

function getAllowedPayload(
  body: unknown,
  allowedFields: readonly string[],
): Record<string, unknown> | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  const entries = Object.entries(body);
  if (entries.length === 0 || entries.some(([key]) => !allowedFields.includes(key))) {
    return null;
  }

  return Object.fromEntries(entries);
}

export function createCrudController<T extends PublishableContent>(
  contentModel: Model<T>,
  allowedFields: readonly string[],
  queryFilter: FilterQuery<T> = {},
) {
  return {
    getAll: async (
      _request: Request,
      response: Response,
      next: NextFunction,
    ): Promise<void> => {
      try {
        const data = await contentModel
          .find({ ...queryFilter, isPublished: true })
          .sort({ sortOrder: 1, createdAt: 1 })
          .lean()
          .exec();
        response.json({ data });
      } catch (error) {
        next(error);
      }
    },

    getById: async (
      request: Request,
      response: Response,
      next: NextFunction,
    ): Promise<void> => {
      try {
        const { id } = request.params;
        if (!mongoose.isValidObjectId(id)) {
          response.status(400).json({ error: "Invalid content ID" });
          return;
        }

        const data = await contentModel
          .findOne({ ...queryFilter, _id: id, isPublished: true })
          .lean()
          .exec();
        if (!data) {
          response.status(404).json({ error: "Content not found" });
          return;
        }

        response.json({ data });
      } catch (error) {
        next(error);
      }
    },

    getAllForAdmin: async (
      _request: Request,
      response: Response,
      next: NextFunction,
    ): Promise<void> => {
      try {
        const data = await contentModel
          .find(queryFilter)
          .sort({ sortOrder: 1, createdAt: 1 })
          .lean()
          .exec();
        response.json({ data });
      } catch (error) {
        next(error);
      }
    },

    create: async (
      request: Request,
      response: Response,
      next: NextFunction,
    ): Promise<void> => {
      try {
        const payload = getAllowedPayload(request.body, allowedFields);
        if (!payload) {
          response.status(400).json({ error: "Invalid or empty content payload" });
          return;
        }

        const data = await contentModel.create({ ...payload, ...queryFilter });
        response.status(201).json({ data });
      } catch (error) {
        next(error);
      }
    },

    update: async (
      request: Request,
      response: Response,
      next: NextFunction,
    ): Promise<void> => {
      try {
        const { id } = request.params;
        if (!mongoose.isValidObjectId(id)) {
          response.status(400).json({ error: "Invalid content ID" });
          return;
        }

        const payload = getAllowedPayload(request.body, allowedFields);
        if (!payload) {
          response.status(400).json({ error: "Invalid or empty content payload" });
          return;
        }

        const document = await contentModel.findOne({ ...queryFilter, _id: id }).exec();
        if (!document) {
          response.status(404).json({ error: "Content not found" });
          return;
        }

        document.set(payload);
        const data = await document.save();
        response.json({ data });
      } catch (error) {
        next(error);
      }
    },

    remove: async (
      request: Request,
      response: Response,
      next: NextFunction,
    ): Promise<void> => {
      try {
        const { id } = request.params;
        if (!mongoose.isValidObjectId(id)) {
          response.status(400).json({ error: "Invalid content ID" });
          return;
        }

        const data = await contentModel
          .findOneAndDelete({ ...queryFilter, _id: id })
          .exec();
        if (!data) {
          response.status(404).json({ error: "Content not found" });
          return;
        }

        response.status(204).end();
      } catch (error) {
        next(error);
      }
    },
  };
}
