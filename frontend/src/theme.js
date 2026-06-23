import { createTheme } from "@mui/material/styles";

// Design tokens
// Primary: deep teal-green (growth / community) — Secondary: warm coral (warmth / engagement)
// Background: soft warm off-white so cards feel like physical cards, not a cold dashboard.
const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      // Vivid blue accent — matches the "Post" / "Follow" / active-tab buttons
      main: "#2F7DF6",
      dark: "#1E5FD1",
      light: "#6BA3FF",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#FF6B4A",
      dark: "#E1502F",
      contrastText: "#FFFFFF",
    },
    background: {
      // Cool light gray page background, pure white cards on top of it
      default: "#F1F3F7",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#22252A",
      secondary: "#6B7280",
    },
    divider: "#E9EBF0",
  },
  typography: {
    // Casual handwritten font to match the design's brand voice
    fontFamily: "'Kalam', cursive",
    h1: { fontFamily: "'Kalam', cursive", fontWeight: 700 },
    h2: { fontFamily: "'Kalam', cursive", fontWeight: 700 },
    h3: { fontFamily: "'Kalam', cursive", fontWeight: 700 },
    h4: { fontFamily: "'Kalam', cursive", fontWeight: 700 },
    h5: { fontFamily: "'Kalam', cursive", fontWeight: 700 },
    h6: { fontFamily: "'Kalam', cursive", fontWeight: 700 },
    button: { fontFamily: "'Kalam', cursive", fontWeight: 700, textTransform: "none" },
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: "#FFFFFF",
          color: "#22252A",
          boxShadow: "0 1px 0 rgba(0,0,0,0.06)",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          // Soft, diffuse shadow instead of a hard border — "white card floating on gray"
          borderRadius: 20,
          boxShadow: "0 10px 30px rgba(20,20,43,0.08)",
          border: "none",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
      },
    },
  },
});

export default theme;
