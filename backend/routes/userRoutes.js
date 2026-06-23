const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  getProfile,
  getUserPosts,
  updateProfile,
  toggleFollow,
  searchUsers,
} = require("../controllers/userController");

const router = express.Router();

// Specific paths before the ":username" catch-all so they aren't swallowed by it
router.get("/search", searchUsers);
router.put("/me", protect, updateProfile);
router.post("/:id/follow", protect, toggleFollow);
router.get("/:username/posts", getUserPosts);
router.get("/:username", protect, getProfile);

module.exports = router;
