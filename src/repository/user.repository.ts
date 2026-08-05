import prisma from "../config/database";

export const findUserByEmail = async (email: string) =>
  await prisma.user.findUnique({ where: { email } });

export const createUser = async (data: {
  name: string;
  email: string;
  password: string;
}) => await prisma.user.create({ data });

export const findUserById = async (id: string) =>
  await prisma.user.findUnique({ where: { id } });
