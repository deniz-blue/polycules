import { describe, expect, it } from "vitest";
import { lineEnds, visibleEnds, type Anchor } from "./lineEnds";

const NODE = 24;
const CAP = 6;
const system: Anchor = { x: 0, y: 0, r: 100 };
const person = (x: number, y = 0): Anchor => ({ x, y });
const fromSystem = (point: { x: number; y: number }, centre = system) => Math.hypot(point.x - centre.x, point.y - centre.y);

describe("line ends", () => {
	it("joins two people centre to centre", () => {
		expect(lineEnds(person(10), person(200, 50), 0, CAP, NODE)).toStrictEqual([person(10), person(200, 50)]);
	});

	it("stops with its round cap on a system's rim, on the way to the centre", () => {
		const [start, finish] = lineEnds(person(300, 400), system, 0, CAP, NODE);
		expect(start).toStrictEqual(person(300, 400));
		expect(fromSystem(finish)).toBeCloseTo(106);
		expect(finish.y / finish.x).toBeCloseTo(400 / 300);
	});

	it("does the same whichever end the system is", () => {
		const [start] = lineEnds(system, person(300), 0, CAP, NODE);
		expect(start.x).toBeCloseTo(106);
	});

	it("stops both parallel lines on the rim", () => {
		for (const offset of [-6.5, 6.5]) {
			const [, finish] = lineEnds(person(300), system, offset, CAP, NODE);
			expect(fromSystem(finish)).toBeCloseTo(106);
			expect(Math.abs(finish.y)).toBeCloseTo(6.5);
		}
	});

	it("stops at both rims between two systems", () => {
		const other = { x: 400, y: 0, r: 50 };
		const [start, finish] = lineEnds(system, other, 0, CAP, NODE);
		expect(start.x).toBeCloseTo(106);
		expect(finish.x).toBeCloseTo(344);
	});

	it("runs to the centre from someone inside the circle", () => {
		expect(lineEnds(person(60), system, 0, CAP, NODE)[1]).toStrictEqual(person(0));
	});

	it("runs to the centres of overlapping systems", () => {
		const other = { x: 120, y: 0, r: 50 };
		expect(lineEnds(system, other, 0, CAP, NODE)).toStrictEqual([person(0), person(120)]);
	});

	it("slides from centre to rim as someone leaves the circle, without jumping", () => {
		const reach = Array.from({ length: 200 }, (_, step) => fromSystem(lineEnds(person(60 + step), system, 0, CAP, NODE)[1]));
		expect(Math.max(...reach.slice(1).map((value, i) => Math.abs(value - reach[i])))).toBeLessThan(6);
		expect(reach.at(-1)).toBeCloseTo(106);
	});

	it("measures the visible part from a person's edge to the rim", () => {
		const [start, finish] = visibleEnds(person(300), system, 0, NODE);
		expect(start.x).toBeCloseTo(276);
		expect(finish.x).toBeCloseTo(100);
	});

	it("keeps the visible middle between two people where it was", () => {
		const [start, finish] = visibleEnds(person(0), person(200), 0, NODE);
		expect((start.x + finish.x) / 2).toBeCloseTo(100);
	});
});
