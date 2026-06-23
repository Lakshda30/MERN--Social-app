import React, { useState } from "react";
import {
  Card,
  CardContent,
  Avatar,
  Typography,
  Box,
  Button,
  IconButton,
  Collapse,
  Divider,
  Stack,
} from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import { useNavigate } from "react-router-dom";
import api, { SERVER_URL } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import CommentList from "./CommentList";

const stringToColor = (string) => {
  let hash = 0;
  for (let i = 0; i < string.length; i += 1) {
    hash = string.charCodeAt(i) + ((hash << 5) - hash);
  }
  return `hsl(${hash % 360}, 55%, 45%)`;
};

const formatRelativeTime = (dateString) => {
  const diffMs = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateString).toLocaleDateString();
};

const PostCard = ({ post, onPostUpdated }) => {
  const { user, setFollowingLocal } = useAuth();
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(false);
  const [liking, setLiking] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const liked = post.likes.includes(user?.username);
  const handle = `@${post.username.toLowerCase()}`;
  const isOwnPost = post.user === user?.id;
  const isFollowing = (user?.following || []).includes(post.user);

  const handleToggleLike = async () => {
    if (liking) return;
    try {
      setLiking(true);
      const { data } = await api.put(`/posts/${post._id}/like`);
      onPostUpdated({ ...post, likes: data.likes });
    } catch (err) {
      console.error("Failed to toggle like", err);
    } finally {
      setLiking(false);
    }
  };

  const handleToggleFollow = async () => {
    if (followLoading) return;
    try {
      setFollowLoading(true);
      const { data } = await api.post(`/users/${post.user}/follow`);
      setFollowingLocal(post.user, data.following);
    } catch (err) {
      console.error("Failed to update follow status", err);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleCommentAdded = (newComment) => {
    onPostUpdated({ ...post, comments: [...post.comments, newComment] });
  };

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent sx={{ p: 3 }}>
        {/* Header: avatar, name + handle, timestamp, Follow button */}
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, mb: 2 }}>
          <Avatar
            sx={{ bgcolor: stringToColor(post.username), width: 44, height: 44, cursor: "pointer" }}
            onClick={() => navigate(`/profile/${post.username}`)}
          >
            {post.username[0]?.toUpperCase()}
          </Avatar>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: "flex", alignItems: "baseline", gap: 0.75, flexWrap: "wrap" }}>
              <Typography
                sx={{ fontWeight: 700, lineHeight: 1.2, cursor: "pointer" }}
                onClick={() => navigate(`/profile/${post.username}`)}
              >
                {post.username}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {handle}
              </Typography>
            </Box>
            <Typography variant="caption" color="text.secondary">
              {formatRelativeTime(post.createdAt)}
            </Typography>
          </Box>

          {!isOwnPost && (
            <Button
              variant={isFollowing ? "outlined" : "contained"}
              size="small"
              onClick={handleToggleFollow}
              disabled={followLoading}
              sx={{ borderRadius: 999, px: 2, flexShrink: 0 }}
            >
              {isFollowing ? "Following" : "Follow"}
            </Button>
          )}
        </Box>

        {post.content && (
          <Typography sx={{ mb: post.image ? 2 : 0, whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
            {post.content}
          </Typography>
        )}

        {post.image && (
          <Box
            component="img"
            src={`${SERVER_URL}${post.image}`}
            alt="Post attachment"
            sx={{
              width: "100%",
              maxHeight: 480,
              objectFit: "cover",
              borderRadius: 3,
              display: "block",
            }}
          />
        )}

        <Box sx={{ display: "flex", alignItems: "center", gap: 2.5, mt: 2 }}>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <IconButton size="small" onClick={handleToggleLike} disabled={liking} color={liked ? "secondary" : "default"}>
              {liked ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
            </IconButton>
            <Typography variant="body2" color="text.secondary">
              {post.likes.length}
            </Typography>
          </Stack>

          <Stack direction="row" alignItems="center" spacing={0.5}>
            <IconButton size="small" onClick={() => setShowComments((s) => !s)}>
              <ChatBubbleOutlineIcon fontSize="small" />
            </IconButton>
            <Typography variant="body2" color="text.secondary">
              {post.comments.length}
            </Typography>
          </Stack>
        </Box>

        <Collapse in={showComments} unmountOnExit>
          <Divider sx={{ my: 1.5 }} />
          <CommentList
            postId={post._id}
            comments={post.comments}
            onCommentAdded={handleCommentAdded}
          />
        </Collapse>
      </CardContent>
    </Card>
  );
};

export default PostCard;
