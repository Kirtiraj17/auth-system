import { Request, Response } from "express";
import {
  loginUserSchema,
  registerUserSchema,
} from "../validators/auth.validator";
import {
  registerUser,
  loginUser,
  getUserProfile,
  refreshUserToken,
} from "../services/auth.service";
import jwt from "jsonwebtoken";
import redisClient from "../config/redis";

export const register = async (req: Request, res: Response) => {
  try {
    const validationResult = registerUserSchema.safeParse(req.body);
    if (!validationResult.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed!",
        data: validationResult.error,
      });
      return;
    }

    const user = await registerUser(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully!",
      data: user,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message || "Internal Server Error",
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const validationResult = loginUserSchema.safeParse(req.body);
    if (!validationResult.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed!",
        data: validationResult.error,
      });
      return;
    }

    const { user, accessToken, refreshToken } = await loginUser(req.body);

    res.cookie("refresh-token", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "User logged in successfully!",
      data: { id: user.id, email: user.email, role: user.role },
      accessToken,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message || "Internal Server Error",
    });
  }
};

export const profile = async (req: Request, res: Response) => {
  try {
    const user = await getUserProfile((req as any).user.id);
    res.status(200).json({
      success: true,
      message: "User profile fetched successfully!",
      data: user,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message || "Internal Server Error",
    });
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies["refresh-token"];

    if (!refreshToken) {
      res.status(401).json({
        success: false,
        message: "Unauthorized!",
      });
      return;
    }

    const { user, accessToken, refreshToken: newRefreshToken } =
      await refreshUserToken(refreshToken);

    res.cookie("refresh-token", newRefreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "User refreshed successfully!",
      data: { id: user.id, email: user.email, role: user.role },
      accessToken,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message || "Internal Server Error",
    });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(" ")[1];

    if(token) {
      const decoded = jwt.decode(token) as jwt.JwtPayload | null;
      const expiry = decoded?.exp;

      if(expiry) {
        const current = Math.floor(Date.now() / 1000);
        const ttl = expiry - current;
        
        if (ttl > 0) {
          await redisClient.set(`blacklist:${token}`, "true", { EX: ttl });
        }
      }
    }

    res.clearCookie("refresh-token");

    res.status(200).json({
      success: true,
      message: "User logged out successfully!",
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message || "Internal Server Error",
    });
  }
};
