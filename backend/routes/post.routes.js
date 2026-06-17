import express from "express";
import {
  addComment,
  addPost,
  upload,
  getAllPosts,
  getMyAllPosts,
  getPostsByUser,
  likePost,
  deletePost,
  softDeletePost,
  restorePost,
  getMyDeletedPosts,
} from "../controllers/post.controller.js";
import { protect } from "../utilities/protechjwt.js";

const router = express.Router();

router.post('/add', protect, upload.single('image'), addPost);
router.get("/all", protect, getAllPosts);
router.get("/allofme", protect, getMyAllPosts);
router.get("/user/:userId", protect, getPostsByUser);
router.post("/like/:id", protect, likePost);
router.post("/comment/:id", protect, addComment);
router.put("/softDelete/:id", protect, softDeletePost);
router.put("/restore/:id", protect, restorePost);
router.delete("/:id", protect, deletePost);
router.get('/deleted', protect, getMyDeletedPosts);

export default router;