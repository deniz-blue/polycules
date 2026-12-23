import { deflateSync, strToU8 } from "fflate";
import { describe, expect, it } from "vitest";
import { toBase64Url } from "./base64url";
import { LegacyPolyculeManifestSchema, type LegacyPolyculeManifest } from "./legacy-schema/legacy-types";
import { decodeGraph, encodeGraph } from "./serde";

const madeByTheOldSite = {
	withSystem: "v1:rZIxb4MwEIX_i7tmgECIyNoplSJVVdWliiIMV3CxsbEdiony32tI0tgZ2g7ZbOt798737oA6tApnSAAXFNDq_YCajNkD2mSSlJwWaIZIYe9iF4ExUYJVGkl0nP2ArxyT5krRsK9xk8Rt7kJvoATIK9Vny7ZN4sh0LvW0b4iHhSDL0AzmMxEu90yEZZRRGth6JNVOE51DYWoI2FXOSKKDNik1rVz5hiv1L30as66qhjSKF-i4vSjUNKYJudWdDR4p78BeGTAMcl2Mipt27Mi98rZ6zimXVv2AIcYFnhwl0EwT3qiKCMdX7rp5vwwqoIue21ofkjO0OiBtxOhvZ6i4k4mfHNL8F9bLD9EMAx3fM6kbS05jPLcQ6yWtaBOmmN63BXc5HL85H4I8CAITxn_7-Zvj-51ivLB-hs6fW3Ha87N9_UVNYIZaRPf9rbekY-al5HvxchP89vgN",
	withExtraFields: "v1:fZBLigMxDETvonWTZra-QcMwFxiGwY6VtIk_wlI-TeO7x3a-q2wMpVI9FV7hBOprAMJEHkH9ruAsKKB_DQNEHeoMJtvEGQ07aXoWIVbj6Kze4EWHmtwIskAZnnHziv84z1XxwoJhajZ3ekDRoFagnGI6Rq6GzLiM9QlQyt8jUo1HrVvwzv1Odo-dEwzmyba9frkmyR-z9gcn_Z42W4vQiBm9Fpciz47euLlzdzmFVkgWanzCzCnW-fNHygCSPmyYVrtcAQ==",
};

const awkward = {
	v: 1,
	title: "kept",
	people: [
		{ id: "ada", name: "Ada", color: "#fa5252", avatarUrl: null, meta: { pronouns: "she/her" }, birthday: "May" },
		{ id: "bo", name: "", did: "did:plc:vesperaaaaaaaaaaaaaaaaaa" },
		{ id: "cy", name: "Cy", systemId: "tide" },
		{ id: "di", name: "Di", systemId: "no-such-system" },
	],
	systems: [
		{ id: "tide", name: "", memberIds: ["cy", "no-such-person"], pluralkitId: "abcde" },
		{ id: "reef", name: "Reef", memberIds: [] },
	],
	relationships: [
		{ id: "1", from: { type: "person", id: "ada" }, to: { type: "person", id: "bo" }, label: "since spring", line: "double", color: "#4c6ef5" },
		{ id: "2", from: { type: "system", id: "tide" }, to: { type: "system", id: "reef" }, label: null },
		{ id: "3", from: { type: "person", id: "ada" }, to: { type: "system", id: "tide" }, since: 2019 },
		{ id: "4", from: { type: "person", id: "nobody" }, to: { type: "person", id: "ada", note: "kept" } },
		{ id: "5", from: { type: "person", id: "ada" }, to: { type: "person", id: "bo" } },
	],
	groupRelationships: [{ id: "triad", memberIds: [{ type: "person", id: "ada" }, { type: "person", id: "bo" }, { type: "system", id: "tide" }] }],
};

const withPositionalIds = (manifest: LegacyPolyculeManifest) => {
	const renames = [
		...manifest.people.map((item, i) => [item.id, `p${i}`]),
		...manifest.systems.map((item, i) => [item.id, `s${i}`]),
		...manifest.relationships.map((item, i) => [item.id, `r${i}`]),
		...manifest.groupRelationships.map((item, i) => [item.id, `g${i}`]),
	];
	return JSON.parse(renames.reduce(
		(json, [before, after]) => json.replaceAll(`"${before}"`, `"${after}"`),
		JSON.stringify(manifest),
	));
};

const throughV2 = async (manifest: LegacyPolyculeManifest) => decodeGraph(encodeGraph(manifest, "v2"));

describe("v1 to v2", () => {
	it.each(Object.entries(madeByTheOldSite))("keeps everything in a link with %s", async (_, link) => {
		const original = await decodeGraph(link);
		expect(await throughV2(original)).toStrictEqual(await decodeGraph(encodeGraph(withPositionalIds(original), "v1")));
	});

	it("keeps unknown fields, empty names and references to nobody", async () => {
		const original = LegacyPolyculeManifestSchema.parse(awkward);
		expect(await throughV2(original)).toStrictEqual(withPositionalIds(original));
	});

	it("gives the same link when converted again", async () => {
		const link = encodeGraph(LegacyPolyculeManifestSchema.parse(awkward), "v2");
		expect(encodeGraph(await decodeGraph(link), "v2")).toBe(link);
	});

	it("gives a shorter link", async () => {
		for (const link of Object.values(madeByTheOldSite))
			expect(encodeGraph(await decodeGraph(link), "v2").length).toBeLessThan(link.length);
	});

	it("keeps an empty graph empty", async () => {
		const empty = LegacyPolyculeManifestSchema.parse({ v: 1, people: [], systems: [], relationships: [] });
		expect(await throughV2(empty)).toStrictEqual(empty);
	});

	it("uses only characters that are safe in a link", () => {
		expect(encodeGraph(LegacyPolyculeManifestSchema.parse(awkward), "v2")).toMatch(/^v2:[\w-]+$/);
	});
});

describe("damaged v2 links", () => {
	const link = encodeGraph(LegacyPolyculeManifestSchema.parse(awkward), "v2");

	it.each([
		["cut short", link.slice(0, link.length / 2)],
		["not base64", "v2:!!!"],
		["not compressed data", "v2:aGVsbG8"],
		["empty", "v2:"],
	])("is refused when %s", async (_, damaged) => {
		await expect(decodeGraph(damaged)).rejects.toThrow();
	});

	it("is refused when it points at someone who is not in it", async () => {
		const json = JSON.stringify({ v: 2, people: [{ name: "Ada" }], relationships: [[0, 7]] });
		await expect(decodeGraph("v2:" + toBase64Url(deflateSync(strToU8(json))))).rejects.toThrow("not in it");
	});
});
