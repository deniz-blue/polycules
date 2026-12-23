import { useMemo } from "react";
import type { Graph } from "./store";

export const useStableGraph = ({ nodes, edges, groups }: Graph): Graph => {
	const serialized = JSON.stringify({ nodes, edges: edges.map(({ from, to }) => ({ from, to })), groups });
	return useMemo(() => JSON.parse(serialized), [serialized]);
};
