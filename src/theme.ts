"use client"; // Required for MUI themes in Next.js

import {
  alpha,
  createTheme,
  responsiveFontSizes,
  Theme,
} from "@mui/material/styles";
import { CSSProperties } from "react";

// Augment the palette
declare module "@mui/material/styles" {
  interface Palette {
    grayscale: Palette["primary"];
  }
  interface PaletteOptions {
    grayscale?: PaletteOptions["primary"];
  }
}

// Augment the Button's color prop to include "grayscale"
declare module "@mui/material/Button" {
  interface ButtonPropsColorOverrides {
    grayscale: true;
  }
}

// Augment the Chip's variant prop to include "square"
declare module "@mui/material/Chip" {
  interface ChipPropsVariantOverrides {
    square: true;
  }
}

// 1. Initial theme creation
let theme: Theme = createTheme({
  palette: {
    primary: {
      main: "#29527A",
    },
  },
  typography: {
    // USE THE VARIABLE HERE:
    fontFamily: "sans-serif",
  },
});

const headingStyles: CSSProperties = {
  fontWeight: 700,
  textTransform: "capitalize",
};

// 2. Extend with colors
theme = createTheme(theme, {
  palette: {
    secondary: {
      main: "#ffffff",
      dark: "#e6e6e6",
      contrastText: theme.palette.primary.main,
    },
    grayscale: theme.palette.augmentColor({
      color: {
        main: "#666666",
        light: "#f5f5f5",
        dark: "#1a1a1a",
      },
      name: "grayscale",
    }),
    text: {
      primary: "#1a1a1a",
      secondary: "#555555", // Darker gray for better contrast (4.5:1 ratio on white)
    },
    success: {
      light: "#1DB679",    // Teal (visible to all colorblind types)
      main: "#0D7377",     // Dark teal
      dark: "#014F4A",     // Very dark teal
    },
    info: {
      light: "#457B9D",    // Steel blue
      main: "#1D3557",     // Dark steel blue
      dark: "#14213D",     // Navy
    },
    warning: {
      light: "#F4A261",    // Warm orange
      main: "#E76F51",     // Darker orange
      dark: "#D62828",     // Deep red-orange
    },
    error: {
      light: "#E63946",    // Bright red
      main: "#A4161A",     // Deep red
      dark: "#6A040F",     // Very dark red
    },
  },
});

// 3. Extend with typography & components
theme = createTheme(theme, {
  typography: {
    h1: headingStyles,
    h2: headingStyles,
    h3: headingStyles,
    h4: headingStyles,
    body1: {
      fontSize: "1rem", // 16px - standard body text
    },
    body2: {
      fontSize: "0.9375rem", // 15px - secondary body text
    },
    caption: {
      fontSize: "0.875rem", // 14px - minimum readable size (was 13px)
      fontWeight: 500,
    },
    button: {
      textTransform: "none",
      fontSize: "1rem",
      fontWeight: 600,
    },
  },
  components: {
    // REMOVED: MuiCssBaseline styleOverrides (handled by Next.js now)
    MuiTypography: {
      defaultProps: {
        // These text styles were turning into <h6> headings. Now they are
        // normal text. Use component="h2" (etc.) for real headings.
        variantMapping: { h6: "p", subtitle1: "p", subtitle2: "p" },
      },
    },
    MuiButton: {
      defaultProps: {
        disableRipple: true,
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          paddingInline: "2rem",
          paddingBlock: "0.75rem",
          borderRadius: "8px",
          transition: "background-color 0.4s ease",
          "&:focus-visible": {
            outline: "3px solid #FFA500",
            outlineOffset: "2px",
          },
          "&.Mui-focusVisible": {
            outline: "3px solid #FFA500",
            outlineOffset: "2px",
          },
        },
        outlined: {
          borderWidth: "1.5px",
        },
      },
      variants: [
        {
          props: { color: "primary" },
          style: {
            "&:focus-visible": {
              outlineColor: "#FFA500",
            },
          },
        },
        {
          props: { color: "secondary" },
          style: {
            "&:focus-visible": {
              outlineColor: "#FFA500",
            },
          },
        },
      ],
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          "&:focus-visible": {
            outline: "3px solid #FFA500",
            outlineOffset: "2px",
          },
          "&.Mui-focusVisible": {
            outline: "3px solid #FFA500",
            outlineOffset: "2px",
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            "&:focus-visible": {
              outline: "3px solid #FFA500",
              outlineOffset: "2px",
            },
            "&.Mui-focusVisible": {
              outline: "3px solid #FFA500",
              outlineOffset: "2px",
            },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          "&:focus-visible": {
            outline: "3px solid #FFA500",
            outlineOffset: "2px",
          },
          "&.Mui-focusVisible": {
            outline: "3px solid #FFA500",
            outlineOffset: "2px",
          },
        },
      },
    },
    MuiChip: {
      variants: [
        {
          props: { color: "primary" },
          style: {
            fontWeight: 500,
            color: theme.palette.primary.main,
            backgroundColor: alpha(theme.palette.primary.main, 0.1),
            "& .MuiChip-label": {
              fontSize: "0.75rem",
              paddingInline: "0.75rem",
              paddingBlock: "0.25rem",
            },
          },
        },
        {
          props: { variant: "square" },
          style: {
            borderRadius: "4px",
          },
        },
      ],
    },
  },
});

const finalTheme: Theme = responsiveFontSizes(theme);
export default finalTheme;
