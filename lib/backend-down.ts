/**
 * True during `next build`. A backend that is down must not stop the build: the pages are made without its data
 * and fill themselves in when they are refreshed (every 30 seconds, when somebody visits).
 */
export const building = () => process.env.NEXT_PHASE === 'phase-production-build';
