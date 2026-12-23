import { useEffect, useRef } from "react";
import { compute, type ComputeResult } from "../force";
import type { Graph } from "../store";
import type { Vec2 } from "@deniz-blue/vec2";
import { dispatchFps, dispatchRender } from "./useRenderingStore";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

export const useCoordsStore = create<{
	coords: ComputeResult | null;
}>()(immer(() => ({ coords: null })));

export const useRenderer = (getGraph: () => Graph | undefined) => {
	const getGraphRef = useRef(getGraph);
	getGraphRef.current = getGraph;

	useEffect(() => {
		let lastTime = performance.now();
		let frame = 0;
		const render: FrameRequestCallback = (time) => {
			const graph = getGraphRef.current();
			if (graph) {
				const coords = compute(graph, useCoordsStore.getState().coords ?? undefined);

				useCoordsStore.setState({ coords });

				const positions: Record<string, Vec2> = { ...coords.nodes, ...coords.circles };
				for (const [id, position] of Object.entries(positions))
					dispatchRender(id, position);
			}

			const delta = time - lastTime;
			const fps = 1000 / delta;
			dispatchFps(fps);
			lastTime = time;

			frame = requestAnimationFrame(render);
		};

		frame = requestAnimationFrame(render);

		return () => {
			cancelAnimationFrame(frame);
		};
	}, []);
};
