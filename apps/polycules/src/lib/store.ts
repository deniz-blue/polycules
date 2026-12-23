import type { AtprotoDid, CanonicalResourceUri } from "@atcute/lexicons/syntax";
import { QueryObserver, type QueryObserverResult } from "@tanstack/react-query";
import { create } from "zustand";
import type { BlueDenizPolyRelationship } from "../lexicons";
import { queryClient } from "../query-client";
import { mutualGraph, type AccountRelationships, type RecordEdge } from "./atproto/mutual-graph";
import { isReturned, ownerOf, relationshipEnds, type NodeId } from "./atproto/relationship-ends";
import type { Group } from "./groups";
import { readStyle } from "./relationship-style";

export type { NodeId };
export type Edge<Id extends string = NodeId> = { from: Id; to: Id; };

export interface Graph<Id extends string = string, E extends Edge<Id> = Edge<Id>> {
	nodes: Id[];
	edges: E[];
	groups?: Group[];
};

const COLLECTION = "blue.deniz.poly.relationship";

type Relationships = Record<string, BlueDenizPolyRelationship.Main>;

interface GraphState extends Graph<NodeId, RecordEdge> {
	subjects: AtprotoDid[];
	accounts: AccountRelationships;
	crawlDid: (did: AtprotoDid) => void;
}

const recordUri = (source: AtprotoDid, rkey: string): CanonicalResourceUri => `at://${source}/${COLLECTION}/${rkey}`;

const watched = new Map<AtprotoDid, QueryObserver<Relationships>>();
const latest = new Map<AtprotoDid, Relationships>();

export const useGraphStore = create<GraphState>()((set, get) => {
	const draw = () => {
		const { nodes, edges, needed } = mutualGraph(get().subjects, get().accounts);
		set({ nodes, edges });
		needed.forEach(load);
	};

	const setAccount = (did: AtprotoDid, edges: RecordEdge[] | null) => {
		set(({ accounts }) => ({ accounts: { ...accounts, [did]: edges } }));
		draw();
	};

	const read = async (did: AtprotoDid, records: Relationships) => {
		if (latest.get(did) === records) return;
		latest.set(did, records);
		const edges = await Promise.all(Object.entries(records).map(async ([rkey, record]) => {
			const ends = await relationshipEnds(did, record);
			return ends && { ...ends, record: recordUri(did, rkey), style: readStyle(record) };
		}));
		if (latest.get(did) === records) setAccount(did, edges.filter(edge => edge !== undefined));
	};

	const load = (did: AtprotoDid) => {
		if (watched.has(did)) return;
		const observer = new QueryObserver<Relationships>(queryClient, {
			queryKey: ["at", did, COLLECTION, "*"],
			retry: false,
			refetchOnWindowFocus: false,
		});
		watched.set(did, observer);
		const follow = ({ data, error }: QueryObserverResult<Relationships>) => {
			if (data) void read(did, data);
			else if (error) setAccount(did, null);
		};
		observer.subscribe(follow);
		follow(observer.getCurrentResult());
	};

	return {
		subjects: [],
		accounts: {},
		nodes: [],
		edges: [],

		crawlDid: (did) => {
			for (const [account, edges] of Object.entries(get().accounts))
				if (edges === null) void watched.get(account as AtprotoDid)?.refetch();
			set(({ subjects }) => ({ subjects: [...new Set([...subjects, did])] }));
			draw();
		},
	};
});

export const useReturnState = (did: AtprotoDid, rkey: string) => useGraphStore(({ accounts }) => {
	const edge = accounts[did]?.find(own => own.record === recordUri(did, rkey));
	if (!edge) return undefined;
	const theirs = accounts[ownerOf(edge.to)];
	if (theirs === undefined) return undefined;
	if (theirs === null) return "unknown";
	return isReturned(edge, theirs) ? "returned" : "waiting";
});

// @ts-expect-error
window.useGraphStore = useGraphStore;
