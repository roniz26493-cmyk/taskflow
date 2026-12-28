import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [react()],
	server: {
		// The dev server forwards API requests to the backend (backend/, port 3030),
		// so the app and the API share one origin and the login cookie just works.
		proxy: {
			'/api': 'http://localhost:3030',
		},
	},
	// `npm run build` writes dist/, which the backend serves in production.
})
