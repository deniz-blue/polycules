import { Button, Stack } from "@mantine/core";
import type { ContextModalProps } from "@mantine/modals";
import { shownName } from "../../../lib/atproto/accounts";
import { membersOfSystem, usePolyculeStore } from "../../../lib/polycule-store";
import { openAppModal } from "../../../modals";
import { PersonCard } from "../../cards/PersonCard";
import { AppModalHeader } from "../../modal/AppModalHeader";
import { SearchableList } from "../common/SearchableList";

export const SystemMembersListModal = ({
	innerProps: { id },
}: ContextModalProps<{ id: string }>) => {
	const root = usePolyculeStore(state => state.root);

	return (
		<Stack>
			<AppModalHeader />

			<SearchableList
				data={membersOfSystem(root, id)}
				getItemId={person => person.id}
				getItemText={person => shownName(person)}
				onItemSelect={personId => openAppModal("PersonModal", { id: personId })}
				renderItem={person => <PersonCard person={person} />}
				controls={[
					<Button
						variant="light"
						color="green"
						onClick={() => openAppModal("PersonModal", { id: usePolyculeStore.getState().addPerson({ name: "", systemId: id }) })}
					>
						New
					</Button>,
					<Button
						variant="light"
						onClick={() => openAppModal("NodeSelectModal", {
							filterFn: node => node.type === "person" && !membersOfSystem(usePolyculeStore.getState().root, id).some(p => p.id === node.id),
							onSelect: node => usePolyculeStore.getState().setSystemOfPerson(node.id, id),
						})}
					>
						Add
					</Button>,
				]}
			/>
		</Stack>
	);
};
