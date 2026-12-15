import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Relative asset paths work both on GitHub project pages and custom domains.
  base: "./",
  plugins: [react()],
});
