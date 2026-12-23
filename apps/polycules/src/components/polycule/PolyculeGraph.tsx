import { memo, useMemo } from "react";
import type { LegacyPerson, LegacyPolyculeManifest } from "../../lib/legacy-schema/legacy-types";
import { nodeKey, polyculeGraph } from "../../lib/polycule-graph";
import { findNode, findSystem, usePolyculeStore } from "../../lib/polycule-store";
import { useRenderer } from "../../lib/rendering/useRenderer";
import type { Graph } from "../../lib/store";
import { useGraphUIStore } from "../../lib/useGraphUIStore";
import { GraphLink } from "../svg/GraphLink";
import { GraphNode } from "../svg/GraphNode";
import { GraphSystem } from "../svg/GraphNodeGroup";
import { Information } from "./Information";
import { linkDrag } from "./linkDrag";
import { NewLink } from "./NewLink";
import { PersonActions } from "./PersonActions";

const useStableGraph = (root: LegacyPolyculeManifest): Graph => {
	const serialized = useMemo(() => JSON.stringify(polyculeGraph(root)), [root]);
	return useMemo(() => JSON.parse(serialized), [serialized]);
};

export const PolyculeGraph = () => {
	const root = usePolyculeStore(state => state.root);
	const graph = useStableGraph(root);

	useRenderer(() => useGraphUIStore.getState().newLink ? undefined : graph);

	return (
		<g>
			{root.people.length === 0 && <Information />}

			{root.systems.map(system => (
				<GraphSystem
					key={system.id}
					groupId={nodeKey({ type: "system", id: system.id })}
					color={system.color ?? undefined}
					primaryName={system.name || "(No system name)"}
				/>
			))}

			{root.relationships
				.filter(r => findNode(root, r.from) && findNode(root, r.to))
				.map(r => <GraphLink key={r.id} from={nodeKey(r.from)} to={nodeKey(r.to)} />)}

			{root.people.map(person => <PolyculePerson key={person.id} person={person} />)}

			<NewLink />
		</g>
	);
};

const PolyculePerson = memo(({ person }: { person: LegacyPerson }) => {
	const system = usePolyculeStore(state => findSystem(state.root, person.systemId));
	const mode = useGraphUIStore(state => state.mode);

	return (
		<GraphNode
			nodeId={nodeKey({ type: "person", id: person.id })}
			color={person.color ?? undefined}
			avatarUrl={person.avatarUrl || undefined}
			primaryName={person.name || "(No name)"}
			secondaryName={person.systemId ? system?.name || "(No system name)" : undefined}
			drag={mode === "link" ? linkDrag(person.id) : undefined}
			dropdown={close => <PersonActions person={person} onClose={close} />}
		/>
	);
});
