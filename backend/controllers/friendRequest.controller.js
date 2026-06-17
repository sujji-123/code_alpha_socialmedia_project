import { FriendRequest } from "../models/friendRequest.schema.js";
import { User } from "../models/User.js";
import { Notification } from "../models/notification.schema.js";

export const sendFriendRequest = async (req, res) => {
    const fromUserId = req.user.userId;
    const { to } = req.body;
    
    if (!to) {
        return res.status(400).json({ message: "Recipient user ID is required" });
    }
    
    if (fromUserId === to) {
        return res.status(400).json({ message: "You cannot send a friend request to yourself." });
    }
    
    try {
        // Check if user exists
        const toUser = await User.findById(to);
        if (!toUser) {
            return res.status(404).json({ message: "User not found" });
        }
        
        // Check if already friends
        const fromUser = await User.findById(fromUserId);
        if (fromUser.followers.includes(to)) {
            return res.status(400).json({ message: "You are already friends with this user" });
        }
        
        // Check if request already exists
        const alreadyExists = await FriendRequest.findOne({
            $or: [
                { from: fromUserId, to: to },
                { from: to, to: fromUserId }
            ]
        });
        
        if (alreadyExists) {
            if (alreadyExists.status === "pending") {
                return res.status(400).json({ message: "Friend request already sent or pending" });
            }
            if (alreadyExists.status === "accepted") {
                return res.status(400).json({ message: "You are already friends" });
            }
            // If rejected, allow resending by updating
            alreadyExists.status = "pending";
            await alreadyExists.save();
            return res.status(200).json({ message: "Friend request resent", request: alreadyExists });
        }

        const friendRequest = await FriendRequest.create({
            from: fromUserId,
            to: to,
            status: "pending"
        });
        
        // Create notification for recipient
        await Notification.create({
            recipient: to,
            sender: fromUserId,
            type: "friend_request",
            relatedId: friendRequest._id
        });
        
        res.status(201).json({ message: "Friend request sent successfully", request: friendRequest });
    } catch (error) {
        console.error("Error sending friend request:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const getAllFriendRequest = async (req, res) => {
    const userId = req.user.userId;
    if (!userId) {
        return res.status(400).json({ message: "Invalid request" });
    }
    try {
        const friendRequests = await FriendRequest.find({ to: userId, status: "pending" })
            .populate("from", "name email profilePicture")
            .sort({ createdAt: -1 });

        res.status(200).json(friendRequests);
    } catch (error) {
        console.error("Error fetching friend requests:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const acceptFriendRequest = async (req, res) => {
    const userId = req.user.userId;
    const requestId = req.params.id;
    
    if (!userId || !requestId) {
        return res.status(400).json({ message: "Invalid request" });
    }

    try {
        const request = await FriendRequest.findById(requestId);
        if (!request || request.status !== "pending" || request.to.toString() !== userId) {
            return res.status(404).json({ message: "Friend request not found or already processed" });
        }

        request.status = "accepted";
        await request.save();

        // Add to followers (friends)
        await User.findByIdAndUpdate(request.from, {
            $addToSet: { followers: request.to }
        });
        await User.findByIdAndUpdate(request.to, {
            $addToSet: { followers: request.from }
        });

        // Create notification for the sender
        await Notification.create({
            recipient: request.from,
            sender: request.to,
            type: "friend_accept",
            relatedId: requestId
        });

        res.status(200).json({ message: "Friend request accepted", request });
    } catch (error) {
        console.error("Error accepting friend request:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const declineFriendRequest = async (req, res) => {
    const userId = req.user.userId;
    const requestId = req.params.id;
    
    if (!userId || !requestId) {
        return res.status(400).json({ message: "Invalid request" });
    }

    try {
        const request = await FriendRequest.findById(requestId);
        if (!request || request.status !== "pending" || request.to.toString() !== userId) {
            return res.status(404).json({ message: "Friend request not found" });
        }

        request.status = "rejected";
        await request.save();

        res.status(200).json({ message: "Friend request declined" });
    } catch (error) {
        console.error("Error declining friend request:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const getAllFriends = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).populate('followers', 'name email profilePicture');
        res.json(user.followers);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to fetch friends' });
    }
};

export const searchFriends = async (req, res) => {
    try {
        const { name } = req.query;
        if (!name) {
            return res.status(400).json({ message: "Search query is required" });
        }

        const userId = req.user.userId;
        
        // Search for users by name (case insensitive) excluding current user
        const users = await User.find({
            _id: { $ne: userId },
            name: { $regex: name, $options: 'i' }
        }).select('name email profilePicture').limit(10);

        res.status(200).json(users);
    } catch (error) {
        console.error("Error searching friends:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const getMutualFriends = async (req, res) => {
    const userId = req.user.userId;
    try {
        const user = await User.findById(userId).populate('followers', '_id name profilePicture');
        const userFriendIds = user.followers.map(friend => friend._id.toString());
        
        const mutualMap = new Map();
        for (const friend of user.followers) {
            const friendData = await User.findById(friend._id).populate('followers', '_id name profilePicture');
            friendData.followers.forEach((f) => {
                const fId = f._id.toString();
                if (fId !== userId && userFriendIds.includes(fId)) {
                    mutualMap.set(fId, f);
                }
            });
        }

        let mutualFriends = Array.from(mutualMap.values());
        mutualFriends = mutualFriends.filter(friend => friend._id.toString() !== userId);
        res.status(200).json(mutualFriends);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to get mutual friends' });
    }
};