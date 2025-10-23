// vite.config.js (paste at project root)
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // any request starting with /cms will be proxied to the real API
      "/cms": {
        target: "https://catalog-management-system-dev-ak3ogf6zea-uc.a.run.app",
        changeOrigin: true,
        secure: false,
        // rewrite removes the /cms prefix when forwarding (keeps /cms path if you want it)
        rewrite: (path) => path.replace(/^\/cms/, "/cms"),
        // optional logging for debugging (uncomment if needed)
        // configure: (proxy, options) => {
        //   console.log("proxy configured");
        // },
      },
    },
  },
});
