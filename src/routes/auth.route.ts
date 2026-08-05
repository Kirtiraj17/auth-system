import { Router } from "express";
import { register, login, profile, refresh, logout } from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.post("/register", register);

router.post("/login", login);

router.get("/profile", authenticate, profile);

router.post("/refresh", refresh);

router.post("/logout", logout)

export default router;
