import { deflateSync, inflateSync } from "fflate"; // tiny & fast
import { LegacyPolyculeManifestSchema, type LegacyPolyculeManifest } from "./legacy-schema/legacy-types";

export const isPolyculeLink = (hash: string) => /^v\d+(-fetch)?:/.test(hash);

export const createShareLink = (graph: LegacyPolyculeManifest) => {
	return `${window.location.origin}${window.location.pathname}#${encodeGraph(graph)}`;
};

// Encode
export const encodeGraph = (graph: LegacyPolyculeManifest): string => {
	const json = JSON.stringify(graph);
	const compressed = deflateSync(new TextEncoder().encode(json));
	const bytes = Array.from(compressed, byte => String.fromCharCode(byte)).join("");
	return "v1:" + btoa(bytes)
		.replace(/\+/g, "-")
		.replace(/\//g, "_"); // URL-safe
};

// Decode
export const decodeGraph = async (encoded: string): Promise<LegacyPolyculeManifest> => {
	const separator = encoded.indexOf(":");
	const version = encoded.slice(0, separator);
	const payload = encoded.slice(separator + 1);

	switch (version) {
		case "v1": {
			const binary = Uint8Array.from(
				atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
				c => c.charCodeAt(0),
			);
			const json = new TextDecoder().decode(inflateSync(binary));
			return LegacyPolyculeManifestSchema.parse(JSON.parse(json));
		}
		case "v1-fetch":
			return await fetchGraph(payload);
		default:
			throw new Error("Unsupported encoding version " + version);
	}
};

export const fetchGraph = async (address: string): Promise<LegacyPolyculeManifest> => {
	const response = await fetch(toWebUrl(address));
	if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
	return LegacyPolyculeManifestSchema.parse(await response.json());
};

const toWebUrl = (address: string) => {
	const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(address) ? address : "https://" + address);
	if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Only http and https addresses can be imported");
	return url;
};
