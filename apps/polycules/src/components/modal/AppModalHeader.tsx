import { CloseButton, Group, Modal } from "@mantine/core";
import { IconArrowLeft } from "@tabler/icons-react";
import { modals } from "@mantine/modals";
import { ModalBreadcrumbs } from "./ModalBreadcrumbs";

export const AppModalHeader = () => {
	return (
		<Group wrap="nowrap">
			<Modal.CloseButton icon={<IconArrowLeft />} aria-label="Back" />
			<ModalBreadcrumbs flex="1" />
			<CloseButton aria-label="Close all" onClick={() => modals.closeAll()} />
		</Group>
	);
};
