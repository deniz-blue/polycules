import { vec2add, vec2distance, type Vec2 } from "@deniz-blue/vec2";
import { useGraphTheme } from "../svg/useGraphTheme";
import type { NodeDrag } from "../svg/GraphNode";
import { nodeKey } from "../../lib/polycule-graph";
import { nodeRefEquals, otherEnd, relationshipsOfNode, usePolyculeStore } from "../../lib/polycule-store";
import { useCoordsStore } from "../../lib/rendering/useRenderer";
import { useGraphUIStore } from "../../lib/useGraphUIStore";

const positionOf = (key: string): Vec2 | undefined => useCoordsStore.getState().coords?.nodes[key];

export const linkTarget = (from: string, to: Vec2) => {
	const reach = useGraphTheme.getState().nodeSize * 0.6;
	return usePolyculeStore.getState().root.people.find(person => {
		const key = nodeKey({ type: "person", id: person.id });
		const position = positionOf(key);
		return key !== from && position && vec2distance(position, to) < reach;
	});
};

const connect = (fromId: string, toId: string) => {
	const from = { type: "person" as const, id: fromId };
	const to = { type: "person" as const, id: toId };
	const { root, addRelationship } = usePolyculeStore.getState();
	if (relationshipsOfNode(root, from).some(r => nodeRefEquals(otherEnd(r, from), to))) return;
	addRelationship({ from, to });
};

export const linkDrag = (personId: string): NodeDrag => {
	const from = nodeKey({ type: "person", id: personId });
	const { setNewLink } = useGraphUIStore.getState();

	return {
		start: () => setNewLink({ from, to: positionOf(from) ?? { x: 0, y: 0 } }),
		move: (delta) => {
			const { newLink } = useGraphUIStore.getState();
			if (newLink) setNewLink({ from, to: vec2add(newLink.to, delta) });
		},
		end: () => {
			const { newLink } = useGraphUIStore.getState();
			const target = newLink && linkTarget(from, newLink.to);
			setNewLink(undefined);
			if (target) connect(personId, target.id);
		},
	};
};
