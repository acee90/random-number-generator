import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const config = defineConfig({
	optimizeDeps: { include: ["leaflet"] },
	resolve: { tsconfigPaths: true },
	plugins: [
		{
			name: "box2d-worker-runtime",
			enforce: "pre",
			transform(code, id) {
				// Emscripten otherwise selects its Node loader under Workers nodejs_compat.
				if (id.endsWith("/box2d-wasm/dist/es/Box2D.js"))
					return code.replaceAll("typeof process", '"undefined"');
			},
		},
		cloudflare({ viteEnvironment: { name: "ssr" } }),
		tailwindcss(),
		tanstackStart(),
		viteReact(),
	],
});

export default config;
