import type { AtprotoDid, CanonicalResourceUri } from "@atcute/lexicons/syntax";
import type { RelationshipStyle } from "../relationship-style";
import { isReturned, ownerOf, type Ends, type NodeId } from "./relationship-ends";

export interface RecordEdge extends Ends {
	record: CanonicalResourceUri;
	style: RelationshipStyle;
}

export type AccountRelationships = Partial<Record<AtprotoDid, RecordEdge[] | null>>;

export const mutualGraph = (subjects: AtprotoDid[], accounts: AccountRelationships) => {
	const reached = new Set(subjects);
	const needed = new Set(subjects);
	const edges: RecordEdge[] = [];

	for (const account of reached) {
		for (const edge of accounts[account] ?? []) {
			const other = ownerOf(edge.to);
			needed.add(other);
			if (!isReturned(edge, accounts[other] ?? [])) continue;
			edges.push(edge);
			reached.add(other);
		}
	}

	const nodes = [...new Set<NodeId>([...subjects, ...edges.flatMap(edge => [edge.from, edge.to])])];
	return { nodes, edges, needed: [...needed] };
};
