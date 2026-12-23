import { isAtprotoDid } from "@atcute/identity";
import type { AtprotoDid, CanonicalResourceUri, ResourceUri } from "@atcute/lexicons/syntax";
import type { BlueDenizPolyRelationship } from "../../lexicons";
import { resolveUriAsCanonical } from "./atproto-services";
import { parseCanonicalResourceUriValid } from "./util";

export type NodeId = AtprotoDid | CanonicalResourceUri;

export interface Ends {
	from: NodeId;
	to: NodeId;
}

export const memberUri = (repo: AtprotoDid, rkey: string): CanonicalResourceUri =>
	`at://${repo}/host.plural.system.member/${rkey}`;

export const memberRkeyIn = (repo: AtprotoDid, uri: unknown) => {
	const prefix = memberUri(repo, "");
	return typeof uri === "string" && uri.startsWith(prefix) ? uri.slice(prefix.length) : undefined;
};

export const ownerOf = (node: NodeId) =>
	(isAtprotoDid(node) ? node : parseCanonicalResourceUriValid(node).repo) as AtprotoDid;

export const relationshipEnds = async (
	author: AtprotoDid,
	record: BlueDenizPolyRelationship.Main,
): Promise<Ends | undefined> => {
	const { via, subject } = record as { via?: { uri?: unknown }; subject?: { did?: unknown; uri?: unknown } };
	const member = await canonicalUri(via?.uri);
	const to = typeof subject?.did === "string" ? subject.did as NodeId : await canonicalUri(subject?.uri);
	if (!to || !isAtprotoDid(to.startsWith("at://") ? to.split("/")[2] : to)) return undefined;
	return { from: member && memberRkeyIn(author, member) ? member : author, to };
};

const canonicalUri = async (uri: unknown) =>
	typeof uri === "string" ? await resolveUriAsCanonical(uri as ResourceUri).catch(() => undefined) : undefined;

export const isReturned = ({ from, to }: Ends, theirs: Ends[]) =>
	ownerOf(from) === ownerOf(to) || theirs.some(other => other.from === to && other.to === from);
