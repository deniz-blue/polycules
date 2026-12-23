import { Button, Stack } from "@mantine/core";
import type { ContextModalProps } from "@mantine/modals";
import { shownName } from "../../../lib/atproto/accounts";
import type { LegacyGraphNodeRef, LegacyRelationship } from "../../../lib/legacy-schema/legacy-types";
import { findNode, nodeRefEquals, otherEnd, relationshipsOfNode, usePolyculeStore } from "../../../lib/polycule-store";
import { openAppModal } from "../../../modals";
import { GraphNodeRefCard } from "../../cards/GraphNodeCard";
import { AppModalHeader } from "../../modal/AppModalHeader";
import { SearchableList } from "../common/SearchableList";

export const LinksListModal = ({
	innerProps: { target },
}: ContextModalProps<{ target: LegacyGraphNodeRef }>) => {
	const root = usePolyculeStore(state => state.root);
	const relationships = relationshipsOfNode(root, target);

	return (
		<Stack>
			<AppModalHeader />

			<SearchableList<LegacyRelationship>
				data={relationships}
				getItemId={r => r.id}
				getItemText={r => shownName(findNode(root, otherEnd(r, target)))}
				renderItem={r => <GraphNodeRefCard node={otherEnd(r, target)} />}
				onItemSelect={id => openAppModal("RelationshipEditorModal", { id })}
				controls={[
					<Button
						variant="light"
						color="green"
						onClick={() => openAppModal("NodeSelectModal", {
							filterFn: node => !nodeRefEquals(node, target)
								&& !relationships.some(r => nodeRefEquals(otherEnd(r, target), node)),
							onSelect: node => usePolyculeStore.getState().addRelationship({ from: target, to: node }),
						})}
					>
						Link
					</Button>,
				]}
			/>
		</Stack>
	);
};
