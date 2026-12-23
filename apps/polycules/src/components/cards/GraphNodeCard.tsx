import type { LegacyGraphNodeRef } from "../../lib/legacy-schema/legacy-types";
import { findPerson, findSystem, usePolyculeStore } from "../../lib/polycule-store";
import { PersonCard } from "./PersonCard";
import { SystemCard } from "./SystemCard";

export const GraphNodeRefCard = ({ node }: { node: LegacyGraphNodeRef }) => {
	const person = usePolyculeStore(state => node.type === "person" ? findPerson(state.root, node.id) : undefined);
	const system = usePolyculeStore(state => node.type === "system" ? findSystem(state.root, node.id) : undefined);

	if (person) return <PersonCard person={person} />;
	if (system) return <SystemCard system={system} />;
	return undefined;
};
