import { defineConfig } from "vite"

export default defineConfig(({ command, isPreview }) => ({
  base: command === "build" || isPreview ? "/stacklab/" : "/",
  plugins: [
    {
      name: "emscripten-runtime",
      configureServer(server) {
        // Modulul generat de Emscripten se livrează împreună cu binarul său.
        server.middlewares.use((req, _res, next) => {
          if (req.url?.startsWith("/stacklab.mjs?")) req.url = "/stacklab.mjs"
          next()
        })
      },
    },
  ],
  root: "web",
  publicDir: "../build/wasm/module",
  build: {
    outDir: "../build/site",
    emptyOutDir: true,
    rollupOptions: { input: ["web/index.html", "web/demo.html"] },
  },
}))
