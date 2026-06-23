import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import {
  Container,
  Card,
  CardContent,
  Avatar,
  Typography,
  Box,
  Button,
  Stack,
  CircularProgress,
  Alert,
  Divider,
} from "@mui/material";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/PostCard";

const stringToColor = (string) => {
  let hash = 0;
  for (let i = 0; i < string.length; i += 1) {
    hash = string.charCodeAt(i) + ((hash << 5) - hash);
  }
  return `hsl(${hash % 360}, 55%, 45%)`;
};

const Profile = () => {
  const { username } = useParams();
  const { user, setFollowingLocal } = useAuth();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [followLoading, setFollowLoading] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [profileRes, postsRes] = await Promise.all([
        api.get(`/users/${username}`),
        api.get(`/users/${username}/posts`),
      ]);
      setProfile(profileRes.data);
      setPosts(postsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load this profile.");
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleToggleFollow = async () => {
    if (followLoading || !profile) return;
    try {
      setFollowLoading(true);
      const { data } = await api.post(`/users/${profile.id}/follow`);
      setFollowingLocal(profile.id, data.following);
      setProfile((prev) => ({
        ...prev,
        isFollowing: data.following,
        followersCount: data.followersCount,
      }));
    } catch (err) {
      console.error("Failed to update follow status", err);
    } finally {
      setFollowLoading(false);
    }
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) => prev.map((p) => (p._id === updatedPost._id ? updatedPost : p)));
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  const isOwnProfile = profile.username === user?.username;

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
            <Avatar sx={{ bgcolor: stringToColor(profile.username), width: 72, height: 72, fontSize: 28 }}>
              {profile.username[0]?.toUpperCase()}
            </Avatar>

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {profile.username}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    @{profile.username.toLowerCase()}
                  </Typography>
                </Box>

                {!isOwnProfile && (
                  <Button
                    variant={profile.isFollowing ? "outlined" : "contained"}
                    size="small"
                    onClick={handleToggleFollow}
                    disabled={followLoading}
                    sx={{ borderRadius: 999, px: 2.5, flexShrink: 0 }}
                  >
                    {profile.isFollowing ? "Following" : "Follow"}
                  </Button>
                )}
              </Box>

              {profile.bio && (
                <Typography variant="body2" sx={{ mt: 1.5 }}>
                  {profile.bio}
                </Typography>
              )}

              <Stack direction="row" spacing={3} sx={{ mt: 2 }}>
                <Box>
                  <Typography sx={{ fontWeight: 700 }}>{profile.postsCount}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Posts
                  </Typography>
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 700 }}>{profile.followersCount}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Followers
                  </Typography>
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 700 }}>{profile.followingCount}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Following
                  </Typography>
                </Box>
              </Stack>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Divider sx={{ mb: 3 }} />

      {posts.length === 0 ? (
        <Typography color="text.secondary" sx={{ textAlign: "center", py: 4 }}>
          {isOwnProfile ? "You haven't posted anything yet." : `${profile.username} hasn't posted anything yet.`}
        </Typography>
      ) : (
        posts.map((post) => (
          <PostCard key={post._id} post={post} onPostUpdated={handlePostUpdated} />
        ))
      )}
    </Container>
  );
};

export default Profile;
