const User = require("../models/User");
const Post = require("../models/Post");
const createNotification = require("../utils/createNotification");

// @route   GET /api/users/:username
// @access  Public (but includes isFollowing only when a valid token is sent)
const getProfile = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select(
      "username bio avatar followers following createdAt"
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const postsCount = await Post.countDocuments({ user: user._id });
    const isFollowing = req.user ? user.followers.some((id) => String(id) === req.user.id) : false;

    res.status(200).json({
      id: user._id,
      username: user.username,
      bio: user.bio,
      avatar: user.avatar,
      followersCount: user.followers.length,
      followingCount: user.following.length,
      postsCount,
      isFollowing,
      isOwnProfile: req.user ? String(user._id) === req.user.id : false,
      createdAt: user.createdAt,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load profile", error: error.message });
  }
};

// @route   GET /api/users/:username/posts
// @access  Public
const getUserPosts = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const posts = await Post.find({ user: user._id }).sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: "Failed to load user's posts", error: error.message });
  }
};

// @route   PUT /api/users/me
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { bio, avatar } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (bio !== undefined) user.bio = bio.slice(0, 160);
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    res.status(200).json({
      id: user._id,
      username: user.username,
      email: user.email,
      bio: user.bio,
      avatar: user.avatar,
      following: user.following,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update profile", error: error.message });
  }
};

// @route   POST /api/users/:id/follow
// @access  Private
// Toggles follow/unfollow. :id is the target user's Mongo _id.
const toggleFollow = async (req, res) => {
  try {
    const targetId = req.params.id;

    if (targetId === req.user.id) {
      return res.status(400).json({ message: "You can't follow yourself" });
    }

    const [targetUser, currentUser] = await Promise.all([
      User.findById(targetId),
      User.findById(req.user.id),
    ]);

    if (!targetUser || !currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const alreadyFollowing = currentUser.following.some((id) => String(id) === targetId);

    if (alreadyFollowing) {
      currentUser.following = currentUser.following.filter((id) => String(id) !== targetId);
      targetUser.followers = targetUser.followers.filter((id) => String(id) !== req.user.id);
    } else {
      currentUser.following.push(targetId);
      targetUser.followers.push(req.user.id);
    }

    await Promise.all([currentUser.save(), targetUser.save()]);

    if (!alreadyFollowing) {
      await createNotification({
        recipientId: targetUser._id,
        senderId: currentUser._id,
        senderUsername: currentUser.username,
        type: "follow",
      });
    }

    res.status(200).json({
      following: !alreadyFollowing,
      followersCount: targetUser.followers.length,
      followingIds: currentUser.following,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update follow status", error: error.message });
  }
};

// @route   GET /api/users/search?q=
// @access  Public
// Phase 2 — wired up so the route exists, not yet linked to a frontend Search page.
const searchUsers = async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) return res.status(200).json([]);

    const users = await User.find({ username: { $regex: q, $options: "i" } })
      .select("username avatar bio")
      .limit(20);

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Search failed", error: error.message });
  }
};

module.exports = { getProfile, getUserPosts, updateProfile, toggleFollow, searchUsers };
