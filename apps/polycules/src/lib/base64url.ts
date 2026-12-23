export const toBase64Url = (bytes: Uint8Array) =>
	btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(""))
		.replace(/\+/g, "-")
		.replace(/\//g, "_");

export const fromBase64Url = (text: string) =>
	Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
