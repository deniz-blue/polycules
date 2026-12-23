import { Client, simpleFetchHandler } from "@atcute/client";
import type { AtprotoDid, CanonicalResourceUri } from "@atcute/lexicons/syntax";
import type {} from "@atcute/microcosm";
import type { BlueDenizPolyRelationship } from "../../lexicons";
import { queryClient } from "../../query-client";
import { readStyle, type RelationshipStyle } from "../relationship-style";
import { memberRkeyIn, relationshipEnds, type Ends } from "./relationship-ends";
import { assertResponse } from "./util";

const COLLECTION = "blue.deniz.poly.relationship";
const PAGE_SIZE = 20;
const PARALLEL_LOOKUPS = 10;

const constellation = new Client({
	handler: simpleFetchHandler({ service: "https://constellation.microcosm.blue" }),
});

export interface BacklinkTarget {
	subject: AtprotoDid | CanonicalResourceUri;
	cursor?: string;
}

export interface IncomingRelationship extends Ends {
	uri: CanonicalResourceUri;
	theirDid: AtprotoDid;
	theirMemberRkey?: string;
	ownMemberRkey?: string;
	style: RelationshipStyle;
}

export const findIncomingRelationships = async (ownDid: AtprotoDid, targets: BacklinkTarget[]) => {
	const found: IncomingRelationship[] = [];
	let pending = targets;

	while (pending.length && found.length < PAGE_SIZE) {
		const pages = await Promise.all(pending.slice(0, PARALLEL_LOOKUPS).map(async target => {
			const { records, cursor } = await listBacklinks(target);
			const rows = await Promise.all(records
				.filter(link => link.did !== ownDid)
				.map(link => readIncoming(ownDid, target.subject, link.did as AtprotoDid, link.rkey)));
			return { rows, rest: cursor ? [{ ...target, cursor }] : [] };
		}));
		found.push(...pages.flatMap(page => page.rows).filter(row => row !== undefined));
		pending = [...pending.slice(PARALLEL_LOOKUPS), ...pages.flatMap(page => page.rest)];
	}

	return { found, pending };
};

const listBacklinks = async ({ subject, cursor }: BacklinkTarget) => {
	const path = subject.startsWith("at://") ? "subject.uri" : "subject.did";
	const params = { subject, source: `${COLLECTION}:${path}`, limit: PAGE_SIZE, cursor };
	return assertResponse(await constellation.get("blue.microcosm.links.getBacklinks", { params }));
};

const readIncoming = async (
	ownDid: AtprotoDid,
	subject: BacklinkTarget["subject"],
	theirDid: AtprotoDid,
	rkey: string,
): Promise<IncomingRelationship | undefined> => {
	const record = await queryClient
		.fetchQuery<BlueDenizPolyRelationship.Main>({ queryKey: ["at", theirDid, COLLECTION, rkey], retry: false })
		.catch(() => undefined);
	const ends = record && await relationshipEnds(theirDid, record);
	if (!ends || ends.to !== subject) return undefined;
	return {
		...ends,
		uri: `at://${theirDid}/${COLLECTION}/${rkey}`,
		theirDid,
		theirMemberRkey: memberRkeyIn(theirDid, ends.from),
		ownMemberRkey: memberRkeyIn(ownDid, ends.to),
		style: readStyle(record),
	};
};
