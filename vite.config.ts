import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  server: {
    port: 3000,
    allowedHosts: ["giovanni-subcreative-unmorphologically.ngrok-free.dev"],
    fs: {
      allow: [".."],
    },
  },
  optimizeDeps: {
    exclude: ["pdfjs-dist", "ogl"],
  },
  ssr: {
    noExternal: ["pdfjs-dist"],
    external: [
      "ogl",
      "three",
      "@react-three/fiber",
      "@react-three/drei",
      "@react-three/rapier",
      "meshline",
    ],
  },
  assetsInclude: ["**/*.glb"],
  plugins: [
    tsconfigPaths(),
    tanstackStart({
      srcDirectory: "src",
      router: {
        routesDirectory: "routes",
      },
    }),
    viteReact(),
  ],
});
