import jwt from "jsonwebtoken";

type UserAccessTokenPayload = {
  id: string;
  email: string;
  role: string;
};

type UserRefreshTokenPayload = {
  id: string;
}

export const generateAccessToken = (user: UserAccessTokenPayload) => {
  const secret = process.env.JWT_SECRET!;
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role
  }

  return jwt.sign(payload, secret, {
    expiresIn: (process.env.ACCESS_TOKEN_EXPIRES || "15m") as jwt.SignOptions["expiresIn"]
  });
}

export const generateRefreshToken = (user: UserRefreshTokenPayload) => {
  const secret = process.env.JWT_REFRESH_SECRET!;
  const payload = {
    id: user.id
  }

  return jwt.sign(payload, secret, {
    expiresIn: (process.env.REFRESH_TOKEN_EXPIRES || "7d") as jwt.SignOptions["expiresIn"]
  });
}