import type { AtprotoDid } from "@atcute/lexicons/syntax";
import { describe, expect, it } from "vitest";
import { mutualGraph, type RecordEdge } from "./mutual-graph";
import { memberUri, relationshipEnds, type NodeId } from "./relationship-ends";

const did = (name: string) => `did:plc:${name.padEnd(24, "a")}` as AtprotoDid;
const [ada, bo, cy] = [did("ada"), did("bo"), did("cy")];
const pip = memberUri(bo, "pip");

let records = 0;
const link = (from: NodeId, to: NodeId): RecordEdge =>
	({ from, to, style: {}, record: `at://${did("any")}/blue.deniz.poly.relationship/${++records}` });

const drawn = (accounts: Parameters<typeof mutualGraph>[1], subjects = [ada]) => {
	const { nodes, edges } = mutualGraph(subjects, accounts);
	return { nodes, edges: edges.map(({ from, to }) => [from, to]) };
};

const alone = { nodes: [ada], edges: [] };

describe("mutual relationships", () => {
	it("draws nothing for a link nobody returned", () => {
		expect(drawn({ [ada]: [link(ada, bo)], [bo]: [] })).toStrictEqual(alone);
	});

	it("draws nothing for a link from a stranger", () => {
		expect(drawn({ [ada]: [], [bo]: [link(bo, ada)] })).toStrictEqual(alone);
	});

	it("draws both records of a mutual relationship", () => {
		expect(drawn({ [ada]: [link(ada, bo)], [bo]: [link(bo, ada)] }))
			.toStrictEqual({ nodes: [ada, bo], edges: [[ada, bo], [bo, ada]] });
	});

	it("draws nothing until the other side has been read", () => {
		expect(drawn({ [ada]: [link(ada, bo)] })).toStrictEqual(alone);
		expect(mutualGraph([ada], { [ada]: [link(ada, bo)] }).needed).toStrictEqual([ada, bo]);
	});

	it("treats a member and their account as different ends", () => {
		expect(drawn({ [ada]: [link(ada, bo)], [bo]: [link(pip, ada)] })).toStrictEqual(alone);
		expect(drawn({ [ada]: [link(ada, pip)], [bo]: [link(bo, ada)] })).toStrictEqual(alone);
		expect(drawn({ [ada]: [link(ada, pip)], [bo]: [link(pip, ada)] }))
			.toStrictEqual({ nodes: [ada, pip], edges: [[ada, pip], [pip, ada]] });
	});

	it("loses the line when either side deletes its record", () => {
		expect(drawn({ [ada]: [], [bo]: [link(bo, ada)] })).toStrictEqual(alone);
		expect(drawn({ [ada]: [link(ada, bo)], [bo]: [] })).toStrictEqual(alone);
	});

	it("does not continue through someone reached one way", () => {
		const boAndCy = { [bo]: [link(bo, cy)], [cy]: [link(cy, bo)] };
		expect(drawn({ [ada]: [link(ada, bo)], ...boAndCy })).toStrictEqual(alone);
		expect(mutualGraph([ada], { [ada]: [link(ada, bo)], ...boAndCy }).needed).toStrictEqual([ada, bo]);
		expect(drawn({ [ada]: [link(ada, bo)], [bo]: [link(bo, ada), link(bo, cy)], [cy]: [link(cy, bo)] }).nodes)
			.toStrictEqual([ada, bo, cy]);
	});

	it("needs no return between members of one account", () => {
		expect(drawn({ [bo]: [link(pip, memberUri(bo, "moss"))] }, [bo]).edges).toHaveLength(1);
	});

	it("treats an account that could not be read as not returning", () => {
		expect(drawn({ [ada]: [link(ada, bo)], [bo]: null })).toStrictEqual(alone);
	});
});

describe("relationship ends", () => {
	const record = (fields: object) => relationshipEnds(bo, fields as Parameters<typeof relationshipEnds>[1]);

	it("starts at the author, or at the author's member", async () => {
		expect(await record({ subject: { did: ada } })).toStrictEqual({ from: bo, to: ada });
		expect(await record({ via: { uri: pip }, subject: { uri: memberUri(ada, "x") } }))
			.toStrictEqual({ from: pip, to: memberUri(ada, "x") });
	});

	it("never starts at someone else's member", async () => {
		expect(await record({ via: { uri: memberUri(ada, "x") }, subject: { did: cy } })).toStrictEqual({ from: bo, to: cy });
	});

	it.each([
		["no subject", {}],
		["a subject that is not a DID", { subject: { did: "ada" } }],
		["a broken address", { subject: { uri: "nonsense" } }],
	])("ignores a record with %s", async (_, fields) => {
		expect(await record(fields)).toBeUndefined();
	});
});
