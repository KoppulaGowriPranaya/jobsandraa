
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  const backendUrl =
    env.VITE_API_URL || "http://46.202.167.27:5030";

  const proxy = {
    "/api": {
      target: backendUrl,
      changeOrigin: true,
      ws: true,
      secure: backendUrl.startsWith("https://"),
    },

    "/static": {
      target: backendUrl,
      changeOrigin: true,
      secure: backendUrl.startsWith("https://"),
    },
  };

  return {
    plugins: [react()],

    server: {
      host: "0.0.0.0",
      port: 5173,
      strictPort: true,
      proxy,
    },

    preview: {
      host: "0.0.0.0",
      port: 5173,
      strictPort: true,
      proxy,
    },
  };
});
