import plugin from "tailwindcss/plugin";
import { heroui } from "@heroui/react";
import fluid, { extract, fontSize, screens } from "fluid-tailwind";

// Generate shades for the primary color
const generateShades = (cssVar, fallback = "132 112 255") => {
  return {
    50: `rgb(var(--primary-50, 241 238 255) / <alpha-value>)`,
    100: `rgb(var(--primary-100, 230 225 255) / <alpha-value>)`,
    200: `rgb(var(--primary-200, 210 203 255) / <alpha-value>)`,
    300: `rgb(var(--primary-300, 183 172 255) / <alpha-value>)`,
    400: `rgb(var(--primary-400, 156 140 255) / <alpha-value>)`,
    500: `rgb(var(--primary-500, ${fallback}) / <alpha-value>)`,
    600: `rgb(var(--primary-600, 117 95 248) / <alpha-value>)`,
    700: `rgb(var(--primary-700, 93 71 222) / <alpha-value>)`,
    800: `rgb(var(--primary-800, 70 52 177) / <alpha-value>)`,
    900: `rgb(var(--primary-900, 47 34 124) / <alpha-value>)`,
    950: `rgb(var(--primary-950, 28 19 87) / <alpha-value>)`,
  };
};

/** @type {import('tailwindcss').Config} */
const config = {
  content: {
    files: [
      // Default content paths
      "./src/**/*.{js,ts,jsx,tsx}",
      "./index.html",
      // Shared UI packages
      "../../packages/ui/**/*.{js,ts,jsx,tsx}",
      "!../../packages/ui/**/node_modules/**",
      // HeroUI theme
      "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
    ],
    extract,
  },
  darkMode: "class",
  theme: {
    screens,
    fontSize,
    extend: {
      boxShadow: {
        sm: "0 1px 1px 0 rgb(0 0 0 / 0.05), 0 1px 2px 0 rgb(0 0 0 / 0.02)",
      },
      colors: {
        gray: {
          50: "#F9FAFB",
          100: "#F3F4F6",
          200: "#E5E7EB",
          300: "#BFC4CD",
          400: "#9CA3AF",
          500: "#6B7280",
          600: "#4B5563",
          700: "#374151",
          800: "#1F2937",
          900: "#111827",
          950: "#030712",
        },
        violet: {
          50: "#F1EEFF",
          100: "#E6E1FF",
          200: "#D2CBFF",
          300: "#B7ACFF",
          400: "#9C8CFF",
          500: "#8470FF",
          600: "#755FF8",
          700: "#5D47DE",
          800: "#4634B1",
          900: "#2F227C",
          950: "#1C1357",
        },
        sky: {
          50: "#E3F3FF",
          100: "#D1ECFF",
          200: "#B6E1FF",
          300: "#A0D7FF",
          400: "#7BC8FF",
          500: "#67BFFF",
          600: "#56B1F3",
          700: "#3193DA",
          800: "#1C71AE",
          900: "#124D79",
          950: "#0B324F",
        },
        green: {
          50: "#D2FFE2",
          100: "#B1FDCD",
          200: "#8BF0B0",
          300: "#67E294",
          400: "#4BD37D",
          500: "#3EC972",
          600: "#34BD68",
          700: "#239F52",
          800: "#15773A",
          900: "#0F5429",
          950: "#0A3F1E",
        },
        red: {
          50: "#FFE8E8",
          100: "#FFD1D1",
          200: "#FFB2B2",
          300: "#FF9494",
          400: "#FF7474",
          500: "#FF5656",
          600: "#FA4949",
          700: "#E63939",
          800: "#C52727",
          900: "#941818",
          950: "#600F0F",
        },
        yellow: {
          50: "#FFF2C9",
          100: "#FFE7A0",
          200: "#FFE081",
          300: "#FFD968",
          400: "#F7CD4C",
          500: "#F0BB33",
          600: "#DFAD2B",
          700: "#BC9021",
          800: "#816316",
          900: "#4F3D0E",
          950: "#342809",
        },
        primary: {
          DEFAULT: "rgb(var(--primary-500, 132 112 255))",
          ...generateShades("--primary"),
        },
        // Communication app specific colors
        mainBg: "#FAFAFA",
        secBg: "#fcfdff",
        mainText: "#101010",
        secondaryText: "#474747",
        borderColor: "#E4E5E7",
        // vault app specific
        body: "#808081",
        secondaryText: "#474747",
        body: "#4B5563",
        hoverText: "#1F2937",
        borderColor: "#E5E7EB",
      },
      fontFamily: {
        inter: ["Inter", "sans-serif"],
        // communication app specific
        satoshi: ["Satoshi", "sans-serif"],
        // vault app specific
        sans: [
          "Poppins",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1.5" }],
        sm: ["0.875rem", { lineHeight: "1.5715" }],
        base: ["1rem", { lineHeight: "1.5", letterSpacing: "-0.01em" }],
        lg: ["1.125rem", { lineHeight: "1.5", letterSpacing: "-0.01em" }],
        xl: ["1.25rem", { lineHeight: "1.5", letterSpacing: "-0.01em" }],
        "2xl": ["1.5rem", { lineHeight: "1.33", letterSpacing: "-0.01em" }],
        "3xl": ["1.88rem", { lineHeight: "1.33", letterSpacing: "-0.01em" }],
        "4xl": ["2.25rem", { lineHeight: "1.25", letterSpacing: "-0.02em" }],
        "5xl": ["3rem", { lineHeight: "1.25", letterSpacing: "-0.02em" }],
        "6xl": ["3.75rem", { lineHeight: "1.2", letterSpacing: "-0.02em" }],
      },
      screens: {
        xs: "480px",
        // communication app specific
        "2xl": "1400px",
      },
      borderWidth: {
        3: "3px",
      },
      minWidth: {
        36: "9rem",
        44: "11rem",
        56: "14rem",
        60: "15rem",
        72: "18rem",
        80: "20rem",
      },
      maxWidth: {
        "8xl": "88rem",
        "9xl": "96rem",
      },
      zIndex: {
        60: "60",
      },
      keyframes: {
        // communication app specific
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
      },
      animation: {
        // communication app specific
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        // vault app specific
        "spin-slow": "spin 20s linear infinite",
      },
    },
  },
  plugins: [
    heroui(),
    fluid,
    // add custom variant for expanding sidebar
    // plugin(({ addVariant, e }) => {
    //   addVariant("sidebar-expanded", ({ modifySelectors, separator }) => {
    //     modifySelectors(
    //       ({ className }) =>
    //         `.sidebar-expanded .${e(`sidebar-expanded${separator}${className}`)}`
    //     );
    //   });
    // }),
  ],
};

export default config;
