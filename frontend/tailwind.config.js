import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [
    require("daisyui")],
  daisyui: {
    themes: ["retro"], // add themes you want here, or "light" or "dark"
  
  },
};
