import express from "express";
import { getUserById } from "../controllers/friends.controller.js";
import { protect } from "../utilities/protechjwt.js";

const router = express.Router();

router.get("/user/:id", protect, getUserById);

export default router;