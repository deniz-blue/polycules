import type { FC } from "react";
import { modals, type ContextModalProps } from "@mantine/modals";
import { LinksListModal } from "./components/editor/lists/LinksList";
import { PersonListModal } from "./components/editor/lists/PersonList";
import { SystemListModal } from "./components/editor/lists/SystemList";
import { SystemMembersListModal } from "./components/editor/lists/SystemMembersList";
import { PersonEditorModal } from "./components/editor/person/PersonEditor";
import { PersonModal } from "./components/editor/person/PersonModal";
import { RelationshipEditorModal } from "./components/editor/relationship/RelationshipEditor";
import { NodeSelectModal } from "./components/editor/select/NodeSelect";
import { SystemEditorModal } from "./components/editor/system/SystemEditor";
import { SystemModal } from "./components/editor/system/SystemModal";

export const MODALS = {
	PersonEditorModal,
	PersonListModal,
	SystemListModal,
	SystemEditorModal,
	SystemMembersListModal,
	LinksListModal,
	NodeSelectModal,
	RelationshipEditorModal,
	SystemModal,
	PersonModal,
} as const;

declare module '@mantine/modals' {
	export interface MantineModalsOverride {
		modals: typeof MODALS;
	}
}

type InnerPropsOf<T> = T extends FC<infer P extends ContextModalProps<any>> ? P["innerProps"] : Record<string, never>;

export const openAppModal = <Key extends keyof typeof MODALS>(
	name: Key,
	props: InnerPropsOf<(typeof MODALS)[Key]>,
) => {
	modals.openContextModal({
		modal: name,
		innerProps: props as never,
		title: null,
		withCloseButton: false,
	});
};
