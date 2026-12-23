import { Button, Stack } from "@mantine/core";
import type { ContextModalProps } from "@mantine/modals";
import { shownName } from "../../../lib/atproto/accounts";
import { findPerson, usePolyculeStore } from "../../../lib/polycule-store";
import { openAppModal } from "../../../modals";
import { PersonCard } from "../../cards/PersonCard";
import { AppModalHeader } from "../../modal/AppModalHeader";
import { confirmableCallback } from "../openConfirmModal";

export const PersonModal = ({
	innerProps: { id },
	context,
	id: modalId,
}: ContextModalProps<{ id: string }>) => {
	const person = usePolyculeStore(state => findPerson(state.root, id));
	const removePerson = usePolyculeStore(state => state.removePerson);
	const setSystemOfPerson = usePolyculeStore(state => state.setSystemOfPerson);

	if (!person) return undefined;
	const systemId = person.systemId;

	return (
		<Stack gap="xs">
			<AppModalHeader />

			<PersonCard person={person} />

			<Button variant="light" onClick={() => openAppModal("PersonEditorModal", { id })}>
				Edit
			</Button>

			<Button variant="light" onClick={() => openAppModal("LinksListModal", { target: { type: "person", id } })}>
				Relationships
			</Button>

			{systemId ? (
				<>
					<Button variant="light" onClick={() => openAppModal("SystemModal", { id: systemId })}>
						Show System
					</Button>

					<Button
						variant="light"
						color="red"
						onClick={confirmableCallback(
							`Are you sure you want to unlink ${shownName(person) || "<unnamed>"} from the system? They will appear as a singlet.`,
							() => setSystemOfPerson(id, undefined),
						)}
					>
						Unlink from System
					</Button>
				</>
			) : (
				<Button
					variant="light"
					onClick={() => openAppModal("NodeSelectModal", {
						filterFn: node => node.type === "system",
						onSelect: node => setSystemOfPerson(id, node.id),
					})}
				>
					Add to System
				</Button>
			)}

			<Button
				variant="light"
				color="red"
				onClick={confirmableCallback(
					`Are you sure you want to delete ${shownName(person) || "<unnamed>"}?`,
					() => {
						context.closeModal(modalId);
						removePerson(id);
					},
				)}
			>
				Delete
			</Button>
		</Stack>
	);
};
