import { deflateSync, inflateSync } from "fflate"; // tiny & fast
import { fromBase64Url, toBase64Url } from "./base64url";
import { LegacyPolyculeManifestSchema, type LegacyPolyculeManifest } from "./legacy-schema/legacy-types";
import { decodeLinkV2, encodeLinkV2 } from "./link-v2";

export const isPolyculeLink = (hash: string) => /^v\d+(-fetch)?:/.test(hash);

export type LinkFormat = "v1" | "v2";

export const linkFormatOf = (link: string): LinkFormat => link.startsWith("v2:") ? "v2" : "v1";

export const createShareLink = (graph: LegacyPolyculeManifest, format: LinkFormat) => {
	return `${window.location.origin}${window.location.pathname}#${encodeGraph(graph, format)}`;
};

// Encode
export const encodeGraph = (graph: LegacyPolyculeManifest, format: LinkFormat): string => {
	if (format === "v2") return "v2:" + encodeLinkV2(graph);
	return "v1:" + toBase64Url(deflateSync(new TextEncoder().encode(JSON.stringify(graph))));
};

// Decode
export const decodeGraph = async (encoded: string): Promise<LegacyPolyculeManifest> => {
	const separator = encoded.indexOf(":");
	const version = encoded.slice(0, separator);
	const payload = encoded.slice(separator + 1);

	switch (version) {
		case "v1": {
			const json = new TextDecoder().decode(inflateSync(fromBase64Url(payload)));
			return LegacyPolyculeManifestSchema.parse(JSON.parse(json));
		}
		case "v2":
			return decodeLinkV2(payload);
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
