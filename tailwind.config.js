/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        base: {
          900: "#0F1117",
          800: "#141824",
          700: "#1A1F2E",
        },
        navy: {
          900: "#0D1B2A",
          800: "#102338",
        },
        amber: {
          DEFAULT: "#F5A623",
          400: "#FFB84A",
          500: "#F5A623",
          600: "#D48A10",
        },
        teal: {
          DEFAULT: "#00C9A7",
          500: "#00C9A7",
          400: "#2EDCBB",
        },
        danger: "#FF5A5F",
      },
      fontFamily: {
        heading: ["SpaceGrotesk_700Bold"],
        headingMedium: ["SpaceGrotesk_500Medium"],
        body: ["DMSans_400Regular"],
        bodyMedium: ["DMSans_500Medium"],
        bodyBold: ["DMSans_700Bold"],
      },
    },
  },
  plugins: [],
};
