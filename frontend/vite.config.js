import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/three") || id.includes("@react-three")) {
            return "vendor-3d";
          }
          if (id.includes("framer-motion") || id.includes("lucide-react")) {
            return "vendor-ui";
          }
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    fileParallelism: false,
    testTimeout: 15000,
    setupFiles: "./src/test/setup.js",
  },
});
