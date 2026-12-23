import { vec2, type Vec2 } from "@deniz-blue/vec2";
import type { RelationshipLine } from "../../lib/relationship-lines";
import { visibleEnds, type Anchor } from "./lineEnds";
import { useGraphTheme } from "./useGraphTheme";

interface Box {
	x: number;
	y: number;
	width: number;
	height: number;
}

const ALONG = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8];
const NEAR_FROM = [0.3, 0.38, 0.22, 0.46, 0.54, 0.62, 0.7];

const alongLine = (line: RelationshipLine) => {
	if (!line.authorEnd) return ALONG;
	return line.authorEnd === line.from ? NEAR_FROM : NEAR_FROM.map(t => 1 - t);
};

const candidates = (line: RelationshipLine) => {
	const sides = line.offset ? [Math.sign(line.offset), 2 * Math.sign(line.offset), 0] : [0, 1, -1];
	return sides.flatMap(side => alongLine(line).map(t => ({ t, side })));
};

const GAP = 4;

const aroundNode = (node: Vec2, radius: number, size: Box) => {
	const beside = radius + size.width / 2 + GAP;
	const above = radius + size.height / 2 + GAP;
	return [
		vec2(node.x, node.y - above),
		vec2(node.x + beside, node.y),
		vec2(node.x - beside, node.y),
		vec2(node.x, node.y - above - size.height - GAP),
	];
};

const overlap = (a: Box, b: Box) =>
	Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x))
	* Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));

const boxAt = (center: Vec2, size: Box): Box => ({
	x: center.x - size.width / 2,
	y: center.y - size.height / 2,
	width: size.width,
	height: size.height,
});

export const placeLabels = (
	labels: SVGGElement,
	lines: RelationshipLine[],
	positions: Record<string, Anchor>,
) => {
	const { nodeSize } = useGraphTheme.getState();
	const names = Array.from(labels.ownerSVGElement?.querySelectorAll<SVGGElement>("g[data-type=node], g[data-type=group-name]") ?? []).flatMap(node => {
		const position = positions[node.dataset.id!];
		if (!position) return [];
		return Array.from(node.querySelectorAll<SVGGraphicsElement>(":scope > text, :scope > g > circle"), part => {
			const box = part.getBBox();
			return { x: box.x + position.x, y: box.y + position.y, width: box.width, height: box.height };
		});
	});
	const placed: Box[] = [];

	lines.forEach((line, index) => {
		const label = labels.children[index] as SVGGElement | undefined;
		const from = positions[line.from];
		const to = positions[line.to];
		if (!label || !from || !to) return;

		const [start, finish] = visibleEnds(from, to, line.offset, nodeSize / 2);
		const size = label.getBBox();
		const length = Math.hypot(finish.x - start.x, finish.y - start.y) || 1;
		const normal = vec2((start.y - finish.y) / length, (finish.x - start.x) / length);
		const aside = Math.abs(normal.x) * size.width / 2 + Math.abs(normal.y) * size.height / 2 + line.width / 2;
		const centers = line.from === line.to
			? aroundNode(from, from.r ?? nodeSize / 2, size)
			: candidates(line).map(({ t, side }) => vec2(
				start.x + (finish.x - start.x) * t + normal.x * aside * side,
				start.y + (finish.y - start.y) * t + normal.y * aside * side,
			));
		const options = centers.map((center, rank) => {
			const box = boxAt(center, size);
			const cost = names.reduce((sum, name) => sum + overlap(box, name) * 4, rank)
				+ placed.reduce((sum, other) => sum + overlap(box, other) * 4, 0);
			return { center, box, cost };
		});
		const best = options.reduce((a, b) => b.cost < a.cost ? b : a);

		placed.push(best.box);
		label.setAttribute("transform", `translate(${best.center.x}, ${best.center.y})`);
	});
};
