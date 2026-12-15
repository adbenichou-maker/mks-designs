const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefixes an absolute site path with the deployment base ("/" or "/<repo>/"). */
export const url = (path: string) => `${base}${path}`;
