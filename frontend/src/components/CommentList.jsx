import React, { useState } from "react";
import {
  Box,
  Avatar,
  Typography,
  TextField,
  IconButton,
  Stack,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const stringToColor = (string) => {
  let hash = 0;
  for (let i = 0; i < string.length; i += 1) {
    hash = string.charCodeAt(i) + ((hash << 5) - hash);
  }
  return `hsl(${hash % 360}, 55%, 45%)`;
};

const CommentList = ({ postId, comments, onCommentAdded }) => {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!text.trim() || submitting) return;

    try {
      setSubmitting(true);
      const { data } = await api.post(`/posts/${postId}/comment`, { text: text.trim() });
      onCommentAdded(data);
      setText("");
    } catch (err) {
      console.error("Failed to add comment", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ mt: 1.5 }}>
      <Stack spacing={1.25} sx={{ mb: 1.5 }}>
        {comments.map((comment, idx) => (
          <Box key={comment._id || idx} sx={{ display: "flex", gap: 1.25 }}>
            <Avatar
              sx={{ width: 30, height: 30, fontSize: 14, bgcolor: stringToColor(comment.username) }}
            >
              {comment.username[0]?.toUpperCase()}
            </Avatar>
            <Box
              sx={{
                bgcolor: "background.default",
                borderRadius: 2,
                px: 1.5,
                py: 0.75,
                flex: 1,
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {comment.username}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {comment.text}
              </Typography>
            </Box>
          </Box>
        ))}
        {comments.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            No comments yet. Be the first to reply.
          </Typography>
        )}
      </Stack>

      <Box component="form" onSubmit={handleAddComment} sx={{ display: "flex", gap: 1 }}>
        <Avatar sx={{ width: 30, height: 30, fontSize: 14, bgcolor: stringToColor(user?.username || "U") }}>
          {user?.username?.[0]?.toUpperCase()}
        </Avatar>
        <TextField
          fullWidth
          size="small"
          placeholder="Write a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          sx={{ "& .MuiOutlinedInput-root": { borderRadius: 5 } }}
        />
        <IconButton type="submit" color="primary" disabled={!text.trim() || submitting}>
          <SendIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );
};

export default CommentList;
