import type { Force, SimulationNodeDatum } from "d3-force";

export interface Group {
	id: string;
	memberIds: string[];
}

export interface Circle {
	x: number;
	y: number;
	r: number;
}

type Point = { x?: number; y?: number };

const PADDING = 36;
const OUTSIDER_CLEARANCE = 36;
const OUTSIDER_STRENGTH = 0.3;
const CIRCLE_GAP = 24;

export const circleAround = (points: Point[]): Circle => {
	const x = points.reduce((sum, p) => sum + (p.x ?? 0), 0) / points.length;
	const y = points.reduce((sum, p) => sum + (p.y ?? 0), 0) / points.length;
	const reach = Math.max(...points.map(p => Math.hypot((p.x ?? 0) - x, (p.y ?? 0) - y)));
	return { x, y, r: reach + PADDING };
};

export const circleOfGroup = <T extends Point>(group: Group, positions: Record<string, T>): Circle | undefined => {
	const members = group.memberIds.flatMap(id => positions[id] ?? []);
	const points = members.length ? members : [positions[group.id]].flatMap(hub => hub ?? []);
	return points.length ? circleAround(points) : undefined;
};

export const forceOutsidersOut = <T extends SimulationNodeDatum & { id: string }>(groups: Group[]): Force<T, undefined> => {
	let nodes: T[] = [];
	const hubs = new Set(groups.map(group => group.id));

	const force = () => {
		const positions = Object.fromEntries(nodes.map(node => [node.id, node]));
		separateCircles(groups, positions);
		for (const group of groups) {
			if (!group.memberIds.length) continue;
			const circle = circleOfGroup(group, positions)!;
			const members = new Set(group.memberIds);
			for (const node of nodes) {
				if (members.has(node.id) || hubs.has(node.id)) continue;
				const dx = (node.x ?? 0) - circle.x;
				const dy = (node.y ?? 0) - circle.y;
				const distance = Math.hypot(dx, dy) || 1;
				const overlap = circle.r + OUTSIDER_CLEARANCE - distance;
				if (overlap <= 0) continue;
				push(node, (dx / distance) * overlap * OUTSIDER_STRENGTH, (dy / distance) * overlap * OUTSIDER_STRENGTH);
			}
		}
	};
	force.initialize = (initialized: T[]) => { nodes = initialized; };
	return force;
};

const push = (node: SimulationNodeDatum, x: number, y: number) => {
	node.vx = (node.vx ?? 0) + x;
	node.vy = (node.vy ?? 0) + y;
};

const separateCircles = <T extends SimulationNodeDatum>(groups: Group[], positions: Record<string, T>) => {
	const systems = groups.flatMap(group => {
		const circle = circleOfGroup(group, positions);
		const bodies = [group.id, ...group.memberIds].flatMap(id => positions[id] ?? []);
		return circle ? [{ circle, bodies }] : [];
	});

	for (const [index, a] of systems.entries()) {
		for (const b of systems.slice(index + 1)) {
			const dx = b.circle.x - a.circle.x;
			const dy = b.circle.y - a.circle.y;
			const distance = Math.hypot(dx, dy) || 1;
			const overlap = a.circle.r + b.circle.r + CIRCLE_GAP - distance;
			if (overlap <= 0) continue;
			const shift = (overlap / distance) * OUTSIDER_STRENGTH;
			for (const body of a.bodies) push(body, -dx * shift, -dy * shift);
			for (const body of b.bodies) push(body, dx * shift, dy * shift);
		}
	}
};
