import { vec2, type Vec2 } from "@deniz-blue/vec2";

export type Anchor = Vec2 & { r?: number };

const SHORTEST_BETWEEN_CIRCLES = 16;

const cutBack = (end: Anchor, other: Anchor, distance: number, cap: number, nodeRadius: number) => {
	if (end.r === undefined) return 0;
	const beyondRim = distance - end.r - (other.r ?? 0);
	const clearAt = other.r === undefined ? nodeRadius : SHORTEST_BETWEEN_CIRCLES;
	return (end.r + cap) * Math.min(1, Math.max(0, beyondRim / clearAt));
};

export const lineEnds = (from: Anchor, to: Anchor, offset: number, cap: number, nodeRadius: number) => {
	const distance = Math.hypot(to.x - from.x, to.y - from.y);
	const along = vec2((to.x - from.x) / (distance || 1), (to.y - from.y) / (distance || 1));
	const end = (centre: Anchor, other: Anchor, direction: 1 | -1) => {
		const radius = cutBack(centre, other, distance, cap, nodeRadius);
		const forward = direction * Math.sqrt(Math.max(0, radius ** 2 - offset ** 2));
		return vec2(
			centre.x - along.y * offset + along.x * forward,
			centre.y + along.x * offset + along.y * forward,
		);
	};
	return [end(from, to, 1), end(to, from, -1)] as const;
};

export const visibleEnds = (from: Anchor, to: Anchor, offset: number, nodeRadius: number) => {
	const [start, finish] = lineEnds(from, to, offset, 0, nodeRadius);
	const length = Math.hypot(finish.x - start.x, finish.y - start.y);
	const along = vec2((finish.x - start.x) / (length || 1), (finish.y - start.y) / (length || 1));
	const hidden = (end: Anchor) => end.r === undefined
		? Math.min(Math.sqrt(Math.max(0, nodeRadius ** 2 - offset ** 2)), length / 2)
		: 0;
	return [
		vec2(start.x + along.x * hidden(from), start.y + along.y * hidden(from)),
		vec2(finish.x - along.x * hidden(to), finish.y - along.y * hidden(to)),
	] as const;
};
