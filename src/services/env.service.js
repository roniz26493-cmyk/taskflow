// Which services the app uses.
// Remote = the real backend: production builds, `npm run dev:remote`, or VITE_REMOTE=true.
// Local = localStorage (the default for `npm run dev`).
var { VITE_REMOTE, MODE, PROD } = import.meta.env

export var isRemote = VITE_REMOTE === 'true' || MODE === 'remote' || PROD
