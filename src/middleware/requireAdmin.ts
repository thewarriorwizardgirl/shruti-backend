import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export function requireAdmin(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    response.status(503).json({ error: "Admin authentication is not configured" });
    return;
  }

  const authorization = request.header("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : undefined;
  if (!token) {
    response.status(401).json({ error: "Admin authentication required" });
    return;
  }

  try {
    const payload = jwt.verify(token, secret);
    if (typeof payload === "string" || payload.role !== "admin") {
      response.status(401).json({ error: "Invalid admin token" });
      return;
    }

    next();
  } catch {
    response.status(401).json({ error: "Invalid or expired admin token" });
  }
}
