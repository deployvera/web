// Lazy chunk: only the named exports we use, so the bundler can tree-shake the
// rest of the browser SDK (replay, feedback stay out of the build).
import { browserTracingIntegration, captureEvent, captureException, init } from "@sentry/browser";

export { browserTracingIntegration, captureEvent, captureException, init };
