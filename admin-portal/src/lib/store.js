/** The real database, or made-up data when the panel is tested with VITE_DEMO=1. */
export const store = import.meta.env.DEV && import.meta.env.VITE_DEMO === '1'
  ? (await import('./demoStore')).demoStore
  : (await import('./firebaseStore')).firebaseStore;
