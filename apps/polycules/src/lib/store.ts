import { parseResourceUri, type Did } from "@atcute/lexicons";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type { BlueDenizPolyRelationship } from "../lexicons";
import { handleResolver, resolveUriAsCanonical } from "./atproto/atproto-services";
import { isHandle, type AtprotoDid, type CanonicalResourceUri } from "@atcute/lexicons/syntax";
import { queryClient } from "../query-client";
import { isAtprotoDid } from "@atcute/identity";
import type { Group } from "./groups";
import { readStyle, type RelationshipStyle } from "./relationship-style";

export type NodeId = AtprotoDid | CanonicalResourceUri;
export type Edge<Id extends string = NodeId> = { from: Id; to: Id; };
export type RecordEdge = Edge & { record: CanonicalResourceUri; style: RelationshipStyle; };

export const relationshipNodeId = async (rel: BlueDenizPolyRelationship.Main, dids?: string[]): Promise<NodeId | null> => {
	if (rel.subject.$type === "blue.deniz.poly.relationship#didLink") {
		let id = rel.subject.did;
		dids?.push(id);
		return id as AtprotoDid;
	} else if (rel.subject.$type === "blue.deniz.poly.relationship#recordLink") {
		let id = await resolveUriAsCanonical(rel.subject.uri);
		const parsed = parseResourceUri(rel.subject.uri);
		if (parsed.ok && parsed.value.repo) {
			let { repo } = parsed.value;
			if (isHandle(repo)) repo = await handleResolver.resolve(repo);
			dids?.push(repo);
		};
		return id;
	} else return null;
};

export interface Graph<Id extends string = string, E extends Edge<Id> = Edge<Id>> {
	nodes: Id[];
	edges: E[];
	groups?: Group[];
};

interface StoreActions {
	processRelationshipDelete: (source: AtprotoDid, rkey: string) => void;

	// Higher calls
	removeSingleNodes: (except: AtprotoDid[]) => void;

	// Lower calls
	crawlDid: (did: AtprotoDid) => Promise<void>;
	crawlDidConditional: (did: AtprotoDid) => Promise<void>;
	crawlRelationship: (source: AtprotoDid, rkey: string, record: BlueDenizPolyRelationship.Main) => Promise<void>;
	addRelationshipRecord: (source: AtprotoDid, rkey: string, record: BlueDenizPolyRelationship.Main) => Promise<void>;
}

const recordUri = (source: AtprotoDid, rkey: string): CanonicalResourceUri => `at://${source}/blue.deniz.poly.relationship/${rkey}`;

export const useGraphStore = create<Graph<NodeId, RecordEdge> & StoreActions>()(
	immer((set, get) => ({
		nodes: [],
		edges: [],

		crawlDidConditional: async (did) => {
			if (queryClient.getQueryData(["at", did, "blue.deniz.poly.relationship", "*"])) return;
			await get().crawlDid(did).catch(error => console.warn("crawlDid failed", did, error));
		},

		crawlDid: async (did) => {
			set(state => {
				if (!state.nodes.includes(did)) {
					state.nodes.push(did);
					console.log("crawlDid: Added node", did);
				};
			});

			const relationships = await queryClient.ensureQueryData<Record<string, BlueDenizPolyRelationship.Main>>({
				queryKey: ["at", did, "blue.deniz.poly.relationship", "*"],
			});

			for (const [rkey, record] of Object.entries(relationships)) {
				await get().crawlRelationship(did, rkey, record);
			};
		},

		crawlRelationship: async (source, rkey, record) => {
			await get().addRelationshipRecord(source, rkey, record);

			if (record.subject.$type === "blue.deniz.poly.relationship#didLink")
				await get().crawlDidConditional(record.subject.did as AtprotoDid);
			else if (record.subject.$type === "blue.deniz.poly.relationship#recordLink") {
				const parsed = parseResourceUri(record.subject.uri);
				if (parsed.ok && parsed.value.repo) {
					let { repo } = parsed.value;
					if (isHandle(repo)) repo = await handleResolver.resolve(repo);
					await get().crawlDidConditional(repo as AtprotoDid);
				};
			};
		},

		addRelationshipRecord: async (source, rkey, record) => {
			let from: NodeId = source;
			let to: NodeId;

			if (record.via && record.via.$type === "blue.deniz.poly.relationship#recordLink")
				from = await resolveUriAsCanonical(record.via.uri);

			if (record.subject.$type === "blue.deniz.poly.relationship#didLink")
				to = record.subject.did as AtprotoDid;
			else if (record.subject.$type === "blue.deniz.poly.relationship#recordLink")
				to = await resolveUriAsCanonical(record.subject.uri);
			else return;

			const edge: RecordEdge = { from, to, record: recordUri(source, rkey), style: readStyle(record) };

			console.log("Processing relationship record", { source, record, edge });

			set(state => {
				state.edges = [...state.edges.filter(e => e.record !== edge.record), edge];

				for (const end of [edge.from, edge.to]) {
					if (!state.nodes.includes(end)) {
						state.nodes.push(end);
						console.log("Added node", end);
					};
				};
			});
		},

		processRelationshipDelete: (source, rkey) => {
			set(state => {
				state.edges = state.edges.filter(e => e.record !== recordUri(source, rkey));
			});
			get().removeSingleNodes([source]);
		},

		removeSingleNodes: (except: AtprotoDid[]) => {
			set(state => {
				state.nodes = state.nodes.filter(n => {
					if (!isAtprotoDid(n)) return true;
					if (except.includes(n)) return true;
					return state.edges.some(e => e.from === n || e.to === n);
				});
			});
		},
	})),
);

// @ts-expect-error
window.useGraphStore = useGraphStore;
