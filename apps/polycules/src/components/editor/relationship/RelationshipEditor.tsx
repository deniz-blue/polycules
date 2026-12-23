import { Button, Group, Paper, Stack, UnstyledButton } from "@mantine/core";
import type { ContextModalProps } from "@mantine/modals";
import { IconArrowsRightLeft } from "@tabler/icons-react";
import type { LegacyGraphNodeRef } from "../../../lib/legacy-schema/legacy-types";
import { usePolyculeStore } from "../../../lib/polycule-store";
import { readStyle } from "../../../lib/relationship-style";
import { openAppModal } from "../../../modals";
import { GraphNodeRefCard } from "../../cards/GraphNodeCard";
import { AppModalHeader } from "../../modal/AppModalHeader";
import { RelationshipStyleFields } from "../../RelationshipStyleFields";

export const RelationshipEditorModal = ({
	innerProps: { id },
	context,
	id: modalId,
}: ContextModalProps<{ id: string }>) => {
	const relationship = usePolyculeStore(state => state.root.relationships.find(r => r.id === id));
	const updateRelationship = usePolyculeStore(state => state.updateRelationship);
	const removeRelationship = usePolyculeStore(state => state.removeRelationship);

	if (!relationship) return undefined;

	return (
		<Stack>
			<AppModalHeader />

			<Group gap="xs" align="center" wrap="nowrap">
				<EndButton node={relationship.from} />
				<IconArrowsRightLeft />
				<EndButton node={relationship.to} />
			</Group>

			<RelationshipStyleFields
				value={{ line: readStyle(relationship).line, label: relationship.label ?? undefined, color: relationship.color ?? undefined }}
				onChange={patch => updateRelationship(id, patch)}
			/>

			<Button
				color="red"
				variant="light"
				onClick={() => {
					context.closeModal(modalId);
					removeRelationship(id);
				}}
			>
				Delete Relationship
			</Button>
		</Stack>
	);
};

const EndButton = ({ node }: { node: LegacyGraphNodeRef }) => (
	<UnstyledButton
		flex="1"
		onClick={() => openAppModal(node.type === "person" ? "PersonEditorModal" : "SystemEditorModal", { id: node.id })}
	>
		<Paper bg="dark" p="xs">
			<GraphNodeRefCard node={node} />
		</Paper>
	</UnstyledButton>
);
