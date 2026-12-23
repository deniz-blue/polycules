import type { LegacyGraphNodeRef, LegacyPolyculeManifest } from "./legacy-schema/legacy-types";
import type { Graph } from "./store";

export type PolyculeNodeKey = `${LegacyGraphNodeRef["type"]}:${string}`;

export const nodeKey = ({ type, id }: LegacyGraphNodeRef): PolyculeNodeKey => `${type}:${id}`;

export const polyculeGraph = (root: LegacyPolyculeManifest): Graph => {
	const people = root.people.map(p => nodeKey({ type: "person", id: p.id }));
	const systems = root.systems.map(s => nodeKey({ type: "system", id: s.id }));
	const nodes = [...people, ...systems];
	const present = new Set<string>(nodes);

	return {
		nodes,
		edges: root.relationships
			.map(r => ({ from: nodeKey(r.from), to: nodeKey(r.to) }))
			.filter(edge => present.has(edge.from) && present.has(edge.to)),
		groups: root.systems.map(system => ({
			id: nodeKey({ type: "system", id: system.id }),
			memberIds: system.memberIds
				.map(id => nodeKey({ type: "person", id }))
				.filter(key => present.has(key)),
		})),
	};
};
