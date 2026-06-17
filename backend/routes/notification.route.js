import express from "express";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
} from "../controllers/notification.controller.js";
import { protect } from "../utilities/protechjwt.js";

const router = express.Router();

router.get("/getall", protect, getNotifications);
router.put("/read/:id", protect, markAsRead);
router.put("/read-all", protect, markAllAsRead);

export default router;