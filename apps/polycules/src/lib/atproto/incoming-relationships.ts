import { Client, simpleFetchHandler } from "@atcute/client";
import type { AtprotoDid, CanonicalResourceUri } from "@atcute/lexicons/syntax";
import type {} from "@atcute/microcosm";
import type { BlueDenizPolyRelationship } from "../../lexicons";
import { queryClient } from "../../query-client";
import { readStyle, type RelationshipStyle } from "../relationship-style";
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

export interface IncomingRelationship {
	uri: CanonicalResourceUri;
	theirDid: AtprotoDid;
	theirMemberRkey?: string;
	ownMemberRkey?: string;
	style: RelationshipStyle;
}

export const memberUri = (repo: AtprotoDid, rkey: string): CanonicalResourceUri =>
	`at://${repo}/host.plural.system.member/${rkey}`;

export const memberRkeyIn = (repo: AtprotoDid, uri: unknown) => {
	const prefix = memberUri(repo, "");
	return typeof uri === "string" && uri.startsWith(prefix) ? uri.slice(prefix.length) : undefined;
};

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
	const pointedAt = record?.subject as { did?: unknown; uri?: unknown } | undefined;
	if (!record || (pointedAt?.did !== subject && pointedAt?.uri !== subject)) return undefined;
	return {
		uri: `at://${theirDid}/${COLLECTION}/${rkey}`,
		theirDid,
		theirMemberRkey: memberRkeyIn(theirDid, (record.via as { uri?: unknown } | undefined)?.uri),
		ownMemberRkey: memberRkeyIn(ownDid, subject),
		style: readStyle(record),
	};
};
