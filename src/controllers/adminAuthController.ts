import { timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

function matchesConfiguredValue(value: unknown, configuredValue: string): boolean {
  if (typeof value !== "string") return false;
  const candidate = Buffer.from(value);
  const configured = Buffer.from(configuredValue);
  return (
    candidate.length === configured.length &&
    timingSafeEqual(candidate, configured)
  );
}

export function login(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.JWT_SECRET;

  if (!username || !password || !secret || secret.length < 32) {
    response.status(503).json({ error: "Admin authentication is not configured" });
    return;
  }

  if (
    !matchesConfiguredValue(request.body?.username, username) ||
    !matchesConfiguredValue(request.body?.password, password)
  ) {
    response.status(401).json({ error: "Invalid username or password" });
    return;
  }

  try {
    const token = jwt.sign({ role: "admin" }, secret, { expiresIn: "8h" });
    response.json({ token, expiresIn: 28800 });
  } catch (error) {
    next(error);
  }
}
