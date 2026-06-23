const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");
const {
  createPost,
  getAllPosts,
  toggleLikePost,
  addComment,
} = require("../controllers/postController");

const router = express.Router();

router.get("/", getAllPosts);
router.post("/", protect, upload.single("image"), createPost);
router.put("/:id/like", protect, toggleLikePost);
router.post("/:id/comment", protect, addComment);

module.exports = router;
