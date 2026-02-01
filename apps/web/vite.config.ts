import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), tanstackRouter({}), react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@f": path.resolve(__dirname, "./src/features")
    },
  },
  server: {
    port: 3001,
    host: "0.0.0.0",
    proxy: {
      '/backend': {
        target: 'http://localhost:3000', // Replace with your actual backend URL
        changeOrigin: true,
        secure: false,
        rewrite: (path) => {
          // 1. Remove the "/backend" prefix
          const p = path.replace(/^\/backend/, '');
          
          // 2. If the path doesn't start with /api or /rpc, assume it's an auth request and prepend /api/auth
          // Check if this logic fits your needs!
          if (!p.startsWith('/api') && !p.startsWith('/rpc')) {
             return '/api/auth' + p;
          }
          return p;
        }
      }
    }
  },
  preview: {
    port: 3001,
    host: "0.0.0.0",
    proxy: {
      '/backend': {
        target: 'http://localhost:3000', // Replace with your actual backend URL
        changeOrigin: true,
        secure: false,
        rewrite: (path) => {
          // 1. Remove the "/backend" prefix
          const p = path.replace(/^\/backend/, '');
          
          // 2. If the path doesn't start with /api or /rpc, assume it's an auth request and prepend /api/auth
          // Check if this logic fits your needs!
          if (!p.startsWith('/api') && !p.startsWith('/rpc')) {
             return '/api/auth' + p;
          }
          return p;
        }
      }
    }
  },
  
});
