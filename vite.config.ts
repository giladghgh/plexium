import react from "@vitejs/plugin-react"
import { cloudflare } from "@cloudflare/vite-plugin"
import { defineConfig } from "vite"
import { fileURLToPath } from "node:url";

export default defineConfig({
	plugins: [react(),cloudflare()],
	server: {
		host: true,
	},
	resolve: {
		alias: {
			":": fileURLToPath(new URL("./src",import.meta.url)),
		}
	},
	build: {
		rolldownOptions: {
			checks: {
				bundlerTimings: false
			}
		}
	}
})
