// Force directed layout calculations

import { type Vec2, vec2, vec2sub, vec2mul, vec2add, vec2average } from "@deniz-blue/vec2";
import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationLinkDatum, type SimulationNodeDatum } from "d3-force";
import type { Graph } from "./store";
import { circleOfGroup, forceOutsidersOut, type Circle } from "./groups";

type D3Extra = {
	vx?: number;
	vy?: number;
	fx?: number;
	fy?: number;
};

const SETTLED_ALPHA = 0.001;
const LINK_DISTANCE = 180;
const LINE_OUTSIDE_CIRCLES = 150;

export const getCombinations2 = <T>(array: T[]): [T, T][] => {
	let results: [T, T][] = [];
	for (let i = 0; i < array.length - 1; i++) {
		for (let j = i + 1; j < array.length; j++) {
			results.push([array[i], array[j]]);
		}
	}
	return results;
};

export interface ComputeResult {
	nodes: Record<string, Vec2 & D3Extra>;
	circles: Record<string, Circle>;
	graph: Graph;
	alpha: number;
};

export const compute = (
	root: Graph,
	prev?: ComputeResult,
): ComputeResult => {
	// 1. apply force between Person[] to drift them apart // d3.forceManyBody
	// 2. apply glue force between system members so they show up as a group
	//    - find center point of systems and push them there? idk
	// 3. apply force according to relationships // d3.forceLink
	// 4. apply group force to group relationships // like #2 but diff

	const changed = !prev
		|| prev.graph.nodes !== root.nodes
		|| prev.graph.edges !== root.edges
		|| prev.graph.groups !== root.groups;
	const alpha = changed ? 1 : prev.alpha;
	if (!changed && alpha < SETTLED_ALPHA) return prev;

	let result: ComputeResult = {
		nodes: { ...prev?.nodes },
		circles: {},
		graph: { nodes: root.nodes, edges: root.edges, groups: root.groups },
		alpha,
	};


	// use D3 until we reimplement everything ourselves
	type Datum = SimulationNodeDatum & { id: string };

	// == Nodes

	const nodes: Datum[] = [];

	const jiggle = () => (Math.random() - 0.5) * 100;
	for (let id of root.nodes) {
		nodes.push({
			id,
			...(prev?.nodes?.[id] || {
				x: jiggle(),
				y: jiggle(),
			}),
		});
	}

	// for (let s of root.systems) {
	// 	const memberPositions = s.memberIds.map(id => prev?.nodes[id])
	// 		.filter(x => !!x && !!x.x && !!x.y);

	// 	const avg = vec2average(memberPositions);

	// 	nodes.push({
	// 		system: s,
	// 		x: avg.x,
	// 		y: avg.y,
	// 	});

	// 	result.systems[s.id] = avg;
	// }

	// == Forces

	// const alterLinks: SimulationLinkDatum<Datum>[] = [];
	// for (let sys of root.systems) {
	// 	const d3sys = "S/" + sys.id;

	// 	let d3ids = root.people.filter(x => x.systemId == sys.id)
	// 		.map(p => "P/" + p.id);

	// 	for (let d3id of d3ids)
	// 		alterLinks.push({ source: d3id, target: d3sys });

	// 	// const combinations = getCombinations2(d3ids);

	// 	// for(let [source, target] of combinations)
	// 	//     alterLinks.push({ source, target });
	// }

	const relationshipLinks: SimulationLinkDatum<Datum>[] = [];

	for (const edge of new Map(root.edges.map(e => [`${e.from} ${e.to}`, e])).values()) {
		const sourceId = edge.from;
		const targetId = edge.to;
		relationshipLinks.push({ source: sourceId, target: targetId });
	}


	// for (let r of root.relationships) {
	// 	if (r.from.type == r.to.type) {
	// 		// person-person or system-system
	// 		if (r.from.type == "person") {
	// 			p2pRelationshipLinks.push({
	// 				source: "P/" + r.from.id,
	// 				target: "P/" + r.to.id,
	// 			});
	// 		} else {
	// 			const fromMemberIds = root.systems.find(s => s.id == r.from.id)?.memberIds || [];
	// 			const toMemberIds = root.systems.find(s => s.id == r.to.id)?.memberIds || [];

	// 			for (let a of fromMemberIds)
	// 				for (let b of toMemberIds)
	// 					s2sRelationshipLinks.push({
	// 						source: "P/" + a,
	// 						target: "P/" + b,
	// 					});
	// 		}
	// 	} else {
	// 		// person-system
	// 		let personDatumId = "P/" + (r.from.type == "person" ? r.from.id : r.to.id);
	// 		let systemId = "S/" + (r.from.type == "system" ? r.from.id : r.to.id);
	// 		let system = root.systems.find(s => s.id == systemId);
	// 		if (!system) continue;
	// 		for (let memberId of system.memberIds) {
	// 			p2sRelationshipLinks.push({
	// 				source: "P/" + memberId,
	// 				target: personDatumId,
	// 			})
	// 		}
	// 	}
	// 	// const sourceId = r.from.type === "person" ? "P/" + r.from.id : "S/" + r.from.id;
	// 	// const targetId = r.to.type === "person" ? "P/" + r.to.id : "S/" + r.to.id;
	// 	// relationshipLinks.push({ source: sourceId, target: targetId });
	// }

	const groups = root.groups ?? [];
	const hubs = new Set(groups.filter(group => group.memberIds.length).map(group => group.id));
	const memberLinks: SimulationLinkDatum<Datum>[] = groups.flatMap(group =>
		group.memberIds.map(memberId => ({ source: memberId, target: group.id })));

	const linkDistance = ({ source, target }: SimulationLinkDatum<Datum>) => {
		const ends = [source, target].map(end => (end as Datum).id);
		const radii = ends.reduce((sum, id) => sum + (prev?.circles[id]?.r ?? 0), 0);
		const within = groups.some(group => ends.includes(group.id) && group.memberIds.some(id => ends.includes(id)));
		return radii && !within ? Math.max(LINK_DISTANCE, radii + LINE_OUTSIDE_CIRCLES) : LINK_DISTANCE;
	};

	// == Sim

	// const datumId = (d: Datum) => d.person ? "P/" + d.person.id : d.system ? "S/" + d.system.id : "";
	const datumId = (d: Datum) => d.id;

	const sim = forceSimulation<Datum>()
		.stop()
		.alpha(alpha)
		.nodes(nodes)
		// .force("charge", forceManyBody<Datum>().strength(d => d.system ? 0 : -1).distanceMin(10).distanceMax(200))
		.force("charge", forceManyBody<Datum>().strength(d => hubs.has(d.id) ? 0 : -1500).distanceMax(1000))
		// .force("alters", forceLink<Datum, SimulationLinkDatum<Datum>>(alterLinks).id(datumId).strength(0.02))
		.force("relationships", forceLink<Datum, SimulationLinkDatum<Datum>>(relationshipLinks).id(datumId).distance(linkDistance))
		.force("members", forceLink<Datum, SimulationLinkDatum<Datum>>(memberLinks).id(datumId).distance(100).strength(1))
		.force("outsiders", forceOutsidersOut<Datum>(groups))
		.force("collide", forceCollide<Datum>(d => hubs.has(d.id) ? 0 : 70).iterations(2))
		.force("x", forceX<Datum>().strength(0.03))
		.force("y", forceY<Datum>().strength(0.03));

	sim.tick();
	result.alpha = sim.alpha();

	sim.nodes().forEach(n => {
		result.nodes[n.id] = n as Vec2 & D3Extra;
		// if (n.person) result.people[n.person.id] = n as Vec2 & D3Extra;
		// // if(n.system) result.systems[n.system.id] = vec2(n);
	});

	result.circles = Object.fromEntries(groups.flatMap(group => {
		const circle = circleOfGroup(group, result.nodes);
		return circle ? [[group.id, circle]] : [];
	}));

	return result;





	// REIMPLEMENTATION

	// for (let i = 0; i < root.people.length; i++) {
	// 	for (let j = i + 1; j < root.people.length; j++) {
	// 		const p1 = root.people[i];
	// 		const p2 = root.people[j];
	// 		const p1_coord = result.people?.[p1.id] ?? vec2();
	// 		const p2_coord = result.people?.[p2.id] ?? vec2();
	// 		const diff = vec2sub(p1_coord, p2_coord);
	// 		const diff_magsqr = diff.x * diff.x + diff.y * diff.y;
	// 		const force = vec2mul(diff, 1 / diff_magsqr);

	// 		result.people[p1.id] = vec2add(p1_coord, force);
	// 		result.people[p2.id] = vec2sub(p2_coord, force);
	// 	}
	// }

	return result;
};

