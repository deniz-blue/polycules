import { Menu, Text } from "@mantine/core";
import { useHotkeys } from "@mantine/hooks";
import { IconCircles, IconList, IconPencil } from "@tabler/icons-react";
import { shownName } from "../../lib/atproto/accounts";
import type { LegacyPerson } from "../../lib/legacy-schema/legacy-types";
import { usePolyculeStore } from "../../lib/polycule-store";
import { openAppModal } from "../../modals";
import { openAppConfirmModal } from "../editor/openConfirmModal";

export const PersonActions = ({
	person,
	onClose,
}: {
	person: LegacyPerson;
	onClose: () => void;
}) => {
	const actionEdit = () => {
		openAppModal("PersonModal", { id: person.id });
		onClose();
	};

	const actionSystem = () => {
		if (!person.systemId) return;
		openAppModal("SystemModal", { id: person.systemId });
		onClose();
	};

	const actionRelationships = () => {
		openAppModal("LinksListModal", { target: { type: "person", id: person.id } });
		onClose();
	};

	useHotkeys([
		["e", actionEdit],
		["s", actionSystem],
		["r", actionRelationships],
		["Delete", () => {
			onClose();
			openAppConfirmModal(
				`Delete ${shownName(person) || "<unnamed>"}?`,
				() => usePolyculeStore.getState().removePerson(person.id),
			);
		}],
	]);

	return (
		<>
			<Menu.Label>
				{shownName(person) || "(No name)"}
			</Menu.Label>
			<Menu.Item onClick={actionEdit} leftSection={<IconPencil size={14} />}>
				<Text span inline inherit td="underline">E</Text>dit
			</Menu.Item>
			{person.systemId && (
				<Menu.Item onClick={actionSystem} leftSection={<IconCircles size={14} />}>
					<Text span inline inherit td="underline">S</Text>ystem
				</Menu.Item>
			)}
			<Menu.Item onClick={actionRelationships} leftSection={<IconList size={14} />}>
				<Text span inline inherit td="underline">R</Text>elationships
			</Menu.Item>
		</>
	);
};
