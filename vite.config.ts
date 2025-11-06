import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    target: "esnext",
    cssMinify: true,
    minify: "esbuild", // nhanh và nhẹ hơn terser
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
          vendor: ["axios", "framer-motion", "lucide-react"],
        },
      },
    },
  },
  optimizeDeps: {
    include: ["react", "react-dom"],
    exclude: ["lucide-react"],
  },
  esbuild: {
    drop: ["console", "debugger"], // <--- xóa toàn bộ console.* và debugger khi build
  },
  // server: {
  //   host: true,
  //   port: 5173,
  //   hmr: {
  //     host: "dailyvibe.local",
  //     protocol: "wss",
  //   },
  // },
});
