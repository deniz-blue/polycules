import { Stack } from "@mantine/core";
import type { ContextModalProps } from "@mantine/modals";
import { shownName } from "../../../lib/atproto/accounts";
import type { LegacyGraphNodeRef } from "../../../lib/legacy-schema/legacy-types";
import { findNode, usePolyculeStore } from "../../../lib/polycule-store";
import { nodeKey } from "../../../lib/polycule-graph";
import { GraphNodeRefCard } from "../../cards/GraphNodeCard";
import { AppModalHeader } from "../../modal/AppModalHeader";
import { SearchableList } from "../common/SearchableList";

export interface NodeSelectProps {
	onSelect: (node: LegacyGraphNodeRef) => void;
	filterFn?: (node: LegacyGraphNodeRef) => boolean;
};

export const NodeSelectModal = ({
	innerProps: { onSelect, filterFn = () => true },
	context,
	id: modalId,
}: ContextModalProps<NodeSelectProps>) => {
	const root = usePolyculeStore(state => state.root);
	const nodes: LegacyGraphNodeRef[] = [
		...root.systems.map(s => ({ type: "system" as const, id: s.id })),
		...root.people.map(p => ({ type: "person" as const, id: p.id })),
	].filter(filterFn);

	return (
		<Stack>
			<AppModalHeader />

			<SearchableList<LegacyGraphNodeRef>
				data={nodes}
				getItemId={nodeKey}
				getItemText={node => shownName(findNode(root, node))}
				renderItem={node => <GraphNodeRefCard node={node} />}
				onItemSelect={key => {
					const selected = nodes.find(node => nodeKey(node) === key);
					if (!selected) return;
					context.closeModal(modalId);
					onSelect(selected);
				}}
			/>
		</Stack>
	);
};
