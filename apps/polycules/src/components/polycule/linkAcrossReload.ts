const KEY = "polycules:link-across-reload";

let pageJustLoaded = true;

// Chromium and WebKit pick the address to reload before beforeunload and pagehide run, so replaceState in them comes too late
export const keepLinkAcrossReload = (link: string) => {
	const addressed = window.location.hash.slice(1);
	if (link !== addressed) sessionStorage.setItem(KEY, JSON.stringify({ addressed, link }));
};

export const linkAfterReload = (addressed: string): string => {
	if (!pageJustLoaded) return addressed;
	pageJustLoaded = false;
	const kept = sessionStorage.getItem(KEY);
	sessionStorage.removeItem(KEY);
	const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
	if (!kept || navigation?.type !== "reload") return addressed;
	const across = JSON.parse(kept) as { addressed: string; link: string };
	return across.addressed === addressed ? across.link : addressed;
};
