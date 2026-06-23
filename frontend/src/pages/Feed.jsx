import React, { useEffect, useState } from "react";
import { Container, Box, CircularProgress, Alert, Typography } from "@mui/material";
import api from "../api/axios";
import CreatePost from "../components/CreatePost";
import PostCard from "../components/PostCard";

const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/posts");
      setPosts(data);
    } catch (err) {
      setError("Could not load the feed. Please try again shortly.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) => prev.map((p) => (p._id === updatedPost._id ? updatedPost : p)));
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <CreatePost onPostCreated={handlePostCreated} />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : posts.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 6 }}>
          <Typography color="text.secondary">
            No posts yet. Share the first update with your community.
          </Typography>
        </Box>
      ) : (
        posts.map((post) => (
          <PostCard key={post._id} post={post} onPostUpdated={handlePostUpdated} />
        ))
      )}
    </Container>
  );
};

export default Feed;
