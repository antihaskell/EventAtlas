export const lightTheme = {
  colors: {
    primary: "#6158ff",
    background: "#edf0f6",
    surface: "#ffffff",
    text: "#192438",
    textMuted: "#50607d",
    border: "#eaf0f5",
    success: "#269b77",
    soft: "#eeecff",
    textSurface: "#f5f7fb",
    textGhosted: "#cecfd0",
  },
  radii: {
    control: "12px",
    card: "16px",
    icon: "24px",
  },
  sizes: {
    // App
    appWidth: "390px",
    bottomNavHeight: "76px",

    // === ui ===
  },
  btnSizes: {
    sm: "34px",
    md: "50px",
    lg: "96px",
  },
  iconSizes: {
    sm: "34px",
    md: "50px",
    lg: "96px",
  },
};

export const darkTheme: typeof lightTheme = {
  ...lightTheme,
};

export type AppTheme = typeof lightTheme;
