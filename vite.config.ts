import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // The repository is published at /Discord-Webhook/ on GitHub Pages.
  base: "/Discord-Webhook/",
  plugins: [react()],
});
