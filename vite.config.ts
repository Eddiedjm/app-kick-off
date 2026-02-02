import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  envPrefix: ["VITE_", "REACT_APP_"],
  server: {
    port: 3000,
    host: "localhost",
    strictPort: true,
    hmr: {
      // Hot Module Replacement - cambios en tiempo real
      protocol: "ws",
      host: "localhost",
      port: 3000,
    },
  },
});
