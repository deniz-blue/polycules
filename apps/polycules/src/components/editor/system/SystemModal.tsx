import { Button, Stack } from "@mantine/core";
import type { ContextModalProps } from "@mantine/modals";
import { findSystem, usePolyculeStore } from "../../../lib/polycule-store";
import { openAppModal } from "../../../modals";
import { SystemCard } from "../../cards/SystemCard";
import { AppModalHeader } from "../../modal/AppModalHeader";
import { confirmableCallback } from "../openConfirmModal";

export const SystemModal = ({
	innerProps: { id },
	context,
	id: modalId,
}: ContextModalProps<{ id: string }>) => {
	const system = usePolyculeStore(state => findSystem(state.root, id));
	const removeSystem = usePolyculeStore(state => state.removeSystem);
	const unlinkSystem = usePolyculeStore(state => state.unlinkSystem);

	if (!system) return undefined;

	return (
		<Stack gap="xs">
			<AppModalHeader />

			<SystemCard system={system} />

			<Button variant="light" onClick={() => openAppModal("SystemEditorModal", { id })}>
				Edit System
			</Button>

			<Button variant="light" onClick={() => openAppModal("SystemMembersListModal", { id })}>
				Members
			</Button>

			<Button variant="light" onClick={() => openAppModal("LinksListModal", { target: { type: "system", id } })}>
				Relationships
			</Button>

			<Button
				color="red"
				variant="light"
				onClick={confirmableCallback(
					`Are you sure you want to unlink ${system.name || "<unnamed>"}&? Its alters will keep existing, but as singlets.`,
					() => {
						context.closeModal(modalId);
						unlinkSystem(id);
					},
				)}
			>
				Unlink System
			</Button>

			<Button
				color="red"
				variant="light"
				onClick={confirmableCallback(
					`Are you sure you want to delete ${system.name || "<unnamed>"}& and all its alters?`,
					() => {
						context.closeModal(modalId);
						removeSystem(id);
					},
				)}
			>
				Delete System
			</Button>
		</Stack>
	);
};
