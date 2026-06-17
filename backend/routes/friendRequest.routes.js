import express from "express";
import {
    sendFriendRequest,
    getAllFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
    getAllFriends,
    searchFriends,
    getMutualFriends
} from "../controllers/friendRequest.controller.js";
import { protect } from "../utilities/protechjwt.js";

const router = express.Router();

router.post("/send", protect, sendFriendRequest);
router.get("/all", protect, getAllFriendRequest);
router.put("/accept/:id", protect, acceptFriendRequest);
router.put("/decline/:id", protect, declineFriendRequest);
router.get("/allfriends", protect, getAllFriends);
router.get("/search-friends", protect, searchFriends);
router.get("/mutual-friends/:id", protect, getMutualFriends);

export default router;