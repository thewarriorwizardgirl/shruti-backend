import type { Request, Response } from "express";
import { v2 as cloudinary } from "cloudinary";

export function createUploadSignature(
  request: Request,
  response: Response,
): void {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    response.status(503).json({ error: "Cloudinary uploads are not configured" });
    return;
  }

  const requestedResourceType: unknown = request.body?.resourceType;
  if (
    requestedResourceType !== "image" &&
    requestedResourceType !== "video"
  ) {
    response.status(400).json({ error: "Resource type must be image or video" });
    return;
  }

  const resourceType = requestedResourceType;
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `shruti/${resourceType === "image" ? "images" : "videos"}`;
  const signature = cloudinary.utils.api_sign_request(
    { folder, timestamp },
    apiSecret,
  );

  response.json({ cloudName, apiKey, timestamp, folder, signature, resourceType });
}
