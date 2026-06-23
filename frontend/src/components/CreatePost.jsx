import React, { useState, useRef } from "react";
import {
  Card,
  CardContent,
  TextField,
  Box,
  Button,
  IconButton,
  Alert,
  CircularProgress,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  Divider,
  Tooltip,
} from "@mui/material";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";
import InsertEmoticonOutlinedIcon from "@mui/icons-material/InsertEmoticonOutlined";
import MenuIcon from "@mui/icons-material/Menu";
import CampaignOutlinedIcon from "@mui/icons-material/CampaignOutlined";
import SendIcon from "@mui/icons-material/Send";
import CloseIcon from "@mui/icons-material/Close";
import api from "../api/axios";

const CreatePost = ({ onPostCreated }) => {
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  // UI-only tab — the backend has no concept of a "post type" yet, so this
  // doesn't change what gets submitted. It's here purely to match the design.
  const [postType, setPostType] = useState("all");

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!content.trim() && !imageFile) {
      setError("Write something or attach an image before posting.");
      return;
    }

    const formData = new FormData();
    formData.append("content", content.trim());
    if (imageFile) formData.append("image", imageFile);

    try {
      setSubmitting(true);
      const { data } = await api.post("/posts", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setContent("");
      handleRemoveImage();
      onPostCreated(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create post. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit}>
          {/* Header row: title + All Posts / Promotions toggle */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
              flexWrap: "wrap",
              gap: 1,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Create Post
            </Typography>

            <ToggleButtonGroup
              value={postType}
              exclusive
              size="small"
              onChange={(e, value) => value && setPostType(value)}
              sx={{
                bgcolor: "background.default",
                borderRadius: 999,
                p: 0.5,
                gap: 0.5,
              }}
            >
              <ToggleButton
                value="all"
                sx={{
                  border: "none",
                  borderRadius: "999px !important",
                  px: 2,
                  color: "text.secondary",
                  "&.Mui-selected": {
                    bgcolor: "primary.main",
                    color: "#fff",
                    "&:hover": { bgcolor: "primary.dark" },
                  },
                }}
              >
                All Posts
              </ToggleButton>
              <ToggleButton
                value="promotions"
                sx={{
                  border: "none",
                  borderRadius: "999px !important",
                  px: 2,
                  color: "text.secondary",
                  "&.Mui-selected": {
                    bgcolor: "primary.main",
                    color: "#fff",
                    "&:hover": { bgcolor: "primary.dark" },
                  },
                }}
              >
                Promotions
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {/* Borderless rounded input surface */}
          <TextField
            fullWidth
            multiline
            minRows={2}
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            variant="standard"
            InputProps={{ disableUnderline: true }}
            sx={{
              bgcolor: "background.default",
              borderRadius: 3,
              px: 2,
              py: 1.5,
            }}
          />

          {imagePreview && (
            <Box sx={{ position: "relative", mt: 2 }}>
              <Box
                component="img"
                src={imagePreview}
                alt="Selected preview"
                sx={{
                  width: "100%",
                  maxHeight: 320,
                  objectFit: "cover",
                  borderRadius: 3,
                }}
              />
              <IconButton
                size="small"
                onClick={handleRemoveImage}
                sx={{
                  position: "absolute",
                  top: 8,
                  right: 8,
                  bgcolor: "rgba(0,0,0,0.55)",
                  color: "#fff",
                  "&:hover": { bgcolor: "rgba(0,0,0,0.75)" },
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          )}

          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}

          <Divider sx={{ my: 2 }} />

          {/* Bottom action row: attach icons · Promote (decorative) · Post */}
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <IconButton onClick={() => fileInputRef.current?.click()} color="primary">
                <PhotoCameraOutlinedIcon />
              </IconButton>
              <IconButton color="primary">
                <InsertEmoticonOutlinedIcon />
              </IconButton>
              <IconButton color="primary">
                <MenuIcon />
              </IconButton>
              <input
                type="file"
                accept="image/*"
                hidden
                ref={fileInputRef}
                onChange={handleFileSelect}
              />
            </Box>

            {/* Decorative only — no "promotions" feature exists on the backend yet */}
            <Tooltip title="Promotions are coming soon">
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  color: "primary.main",
                  opacity: 0.7,
                  cursor: "default",
                }}
              >
                <CampaignOutlinedIcon fontSize="small" />
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  Promote
                </Typography>
              </Box>
            </Tooltip>

            <Button
              type="submit"
              variant="contained"
              endIcon={!submitting && <SendIcon fontSize="small" />}
              disabled={submitting}
              sx={{ borderRadius: 999, px: 3 }}
            >
              {submitting ? <CircularProgress size={20} color="inherit" /> : "Post"}
            </Button>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default CreatePost;
