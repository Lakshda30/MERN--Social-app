const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: false } }
);

const postSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    username: {
      // denormalized for fast feed rendering without extra lookups
      type: String,
      required: true,
    },
    content: {
      type: String,
      trim: true,
      default: "",
    },
    image: {
      // relative URL/path to the uploaded image, e.g. /uploads/abc123.jpg
      type: String,
      default: "",
    },
    likes: {
      // usernames of users who liked the post
      type: [String],
      default: [],
    },
    comments: {
      type: [commentSchema],
      default: [],
    },
  },
  { timestamps: true }
);

// Enforce: at least one of content or image must be present
postSchema.pre("validate", function (next) {
  if (!this.content && !this.image) {
    return next(new Error("A post must contain text, an image, or both."));
  }
  next();
});

module.exports = mongoose.model("Post", postSchema);
