import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import redisClient from "../config/redis";

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized!",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const isBlacklisted = await redisClient.get(`blacklist:${token}`);
    if (isBlacklisted) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized! Token is blacklisted.",
      });
    }

    const decodedToken = jwt.verify(token, process.env.JWT_SECRET!);
    (req as any).user = decodedToken;
    next();
  } catch (error: any) {
    return res.status(401).json({
      success: false,
      message: "Token Expired!",
    });
  }
};
