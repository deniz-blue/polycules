import { memo, useMemo } from "react";
import type { LegacyPerson } from "../../lib/legacy-schema/legacy-types";
import { shownName, useAccount } from "../../lib/atproto/accounts";
import { nodeKey, polyculeGraph } from "../../lib/polycule-graph";
import { findNode, findSystem, usePolyculeStore } from "../../lib/polycule-store";
import { useRenderer } from "../../lib/rendering/useRenderer";
import { readStyle } from "../../lib/relationship-style";
import { useStableGraph } from "../../lib/useStableGraph";
import { useGraphUIStore } from "../../lib/useGraphUIStore";
import { GraphLinks } from "../svg/GraphLinks";
import { GraphNode } from "../svg/GraphNode";
import { GraphSystem, GraphSystemName } from "../svg/GraphNodeGroup";
import { Information } from "./Information";
import { linkDrag } from "./linkDrag";
import { NewLink } from "./NewLink";
import { PersonActions } from "./PersonActions";

export const PolyculeGraph = () => {
	const root = usePolyculeStore(state => state.root);
	const graph = useStableGraph(useMemo(() => polyculeGraph(root), [root]));

	useRenderer(() => useGraphUIStore.getState().newLink ? undefined : graph);

	return (
		<g>
			{root.people.length === 0 && <Information />}

			{root.systems.map(system => (
				<GraphSystem
					key={system.id}
					groupId={nodeKey({ type: "system", id: system.id })}
					color={system.color ?? undefined}
				/>
			))}

			<GraphLinks
				links={root.relationships
					.filter(r => findNode(root, r.from) && findNode(root, r.to))
					.map(r => ({ from: nodeKey(r.from), to: nodeKey(r.to), style: readStyle(r) }))}
			/>

			{root.systems.map(system => (
				<GraphSystemName
					key={system.id}
					groupId={nodeKey({ type: "system", id: system.id })}
					name={system.name || "(No system name)"}
				/>
			))}

			<NewLink />

			{root.people.map(person => <PolyculePerson key={person.id} person={person} />)}
		</g>
	);
};

const PolyculePerson = memo(({ person }: { person: LegacyPerson }) => {
	const system = usePolyculeStore(state => findSystem(state.root, person.systemId));
	const mode = useGraphUIStore(state => state.mode);
	const account = useAccount(person);
	const name = shownName(person, account);

	return (
		<GraphNode
			nodeId={nodeKey({ type: "person", id: person.id })}
			color={person.color ?? undefined}
			avatarUrl={person.avatarUrl || account?.avatarUrl}
			primaryName={name || "(No name)"}
			secondaryName={person.systemId ? system?.name || "(No system name)" : account?.handle !== name ? account?.handle : undefined}
			drag={mode === "link" ? linkDrag(person.id) : undefined}
			dropdown={close => <PersonActions person={person} onClose={close} />}
		/>
	);
});
