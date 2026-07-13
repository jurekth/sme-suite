import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { lingui } from "@lingui/vite-plugin";
import path from "node:path";
import { defineConfig, loadEnv } from "vite";
const requiredClientEnv = [
    "VITE_SERVER_URL",
    "VITE_STRIPE_PUBLISHABLE_KEY",
];
function validateClientEnv(mode) {
    const env = loadEnv(mode, __dirname, "VITE_");
    const missing = requiredClientEnv.filter((key) => !env[key]?.trim());
    if (missing.length > 0) {
        throw new Error([
            `Missing required web client environment variable(s): ${missing.join(", ")}.`,
            "Vite embeds VITE_* variables into the browser bundle at build time.",
            "Set these before running the web build or pass them as Docker build args.",
        ].join(" "));
    }
}
export default defineConfig(({ mode }) => {
    validateClientEnv(mode);
    return {
        plugins: [
            tailwindcss(),
            tanstackRouter({}),
            react({
                babel: {
                    plugins: ["@lingui/babel-plugin-lingui-macro"],
                },
            }),
            lingui(),
        ],
        resolve: {
            alias: {
                "@": path.resolve(__dirname, "./src"),
                "@f": path.resolve(__dirname, "./src/features")
            },
        },
        server: {
            port: 3001,
            host: "0.0.0.0",
            allowedHosts: [
                "localhost",
                "127.0.0.1",
                "app.localhost"
            ]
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
    };
});
