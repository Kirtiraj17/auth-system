import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { findUserByEmail, createUser, findUserById } from "../repository/user.repository";
import { generateAccessToken, generateRefreshToken } from "../utils/jwt";

export const registerUser = async (body: {
  name: string;
  email: string;
  password: string;
}) => {
  const { name, email, password: pwd } = body;

  const existingUser = await findUserByEmail(email);

  if (existingUser) throw new Error("User already exists!");

  const hashedPassword = await bcrypt.hash(pwd, 10);

  const user = await createUser({ name, email, password: hashedPassword });

  const { password, ...safeUser } = user;

  return safeUser;
};

export const loginUser = async (body: { email: string; password: string }) => {
  const { email, password } = body;

  const user = await findUserByEmail(email);

  if (!user) {
    throw new Error("User not found!");
  }

  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    throw new Error("Invalid password!");
  }

  const accessToken = generateAccessToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  const refreshToken = generateRefreshToken({
    id: user.id,
  });

  const { password: pwd, ...safeUser } = user;

  return {
    user: safeUser,
    accessToken,
    refreshToken,
  };
};

export const getUserProfile = async (id: string) => {
  const user = await findUserById(id);

  if (!user) {
    throw new Error("User not found!");
  }

  const { password, ...safeUser } = user;

  return safeUser;
};

export const refreshUserToken = async (refreshToken: string) => {
  const decodedToken = jwt.verify(
    refreshToken,
    process.env.JWT_REFRESH_SECRET!,
  ) as jwt.JwtPayload;

  const user = await getUserProfile(decodedToken.id);

  const accessToken = generateAccessToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  const newRefreshToken = generateRefreshToken({
    id: user.id,
  });

  return {
    user,
    accessToken,
    refreshToken: newRefreshToken,
  };
};
