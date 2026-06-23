const Post = require("../models/Post");
const createNotification = require("../utils/createNotification");

// @route   POST /api/posts
// @access  Private
const createPost = async (req, res) => {
  try {
    const { content } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : "";

    if (!content && !image) {
      return res.status(400).json({ message: "Post must include text, an image, or both" });
    }

    const post = await Post.create({
      user: req.user.id,
      username: req.user.username,
      content: content || "",
      image,
    });

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: "Failed to create post", error: error.message });
  }
};

// @route   GET /api/posts
// @access  Public
const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch posts", error: error.message });
  }
};

// @route   PUT /api/posts/:id/like
// @access  Private
// Toggles like/unlike for the authenticated user
const toggleLikePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const username = req.user.username;
    const alreadyLiked = post.likes.includes(username);

    if (alreadyLiked) {
      post.likes = post.likes.filter((u) => u !== username);
    } else {
      post.likes.push(username);
    }

    await post.save();

    if (!alreadyLiked) {
      await createNotification({
        recipientId: post.user,
        senderId: req.user.id,
        senderUsername: username,
        type: "like",
        postId: post._id,
      });
    }

    res.status(200).json({
      likesCount: post.likes.length,
      likes: post.likes,
      liked: !alreadyLiked,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update like", error: error.message });
  }
};

// @route   POST /api/posts/:id/comment
// @access  Private
const addComment = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Comment text is required" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const comment = {
      username: req.user.username,
      text: text.trim(),
    };

    post.comments.push(comment);
    await post.save();

    await createNotification({
      recipientId: post.user,
      senderId: req.user.id,
      senderUsername: req.user.username,
      type: "comment",
      postId: post._id,
    });

    res.status(201).json(post.comments[post.comments.length - 1]);
  } catch (error) {
    res.status(500).json({ message: "Failed to add comment", error: error.message });
  }
};

module.exports = { createPost, getAllPosts, toggleLikePost, addComment };
