import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // The API only accepts requests from CLIENT_URL, so do not switch to another port.
  server: { port: 5173, strictPort: true },
});
