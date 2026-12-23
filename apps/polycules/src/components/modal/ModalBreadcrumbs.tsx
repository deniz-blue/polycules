import { Breadcrumbs, Text, type BreadcrumbsProps } from "@mantine/core";
import { useModals } from "@mantine/modals";
import { shownName } from "../../lib/atproto/accounts";
import type { LegacyPolyculeManifest } from "../../lib/legacy-schema/legacy-types";
import { findPerson, findSystem, usePolyculeStore } from "../../lib/polycule-store";
import type { MODALS } from "../../modals";

const titleOf = (root: LegacyPolyculeManifest, name: keyof typeof MODALS, props: { id?: string }) => ({
	PersonListModal: "People",
	SystemListModal: "Systems",
	LinksListModal: "Relationships",
	SystemMembersListModal: "Members",
	NodeSelectModal: "Select",
	PersonModal: shownName(findPerson(root, props.id)) || "(unnamed)",
	SystemModal: findSystem(root, props.id)?.name || "(unnamed)",
	PersonEditorModal: "Edit",
	SystemEditorModal: "Edit",
	RelationshipEditorModal: "Edit",
})[name];

export const ModalBreadcrumbs = (props: Omit<BreadcrumbsProps, "children">) => {
	const root = usePolyculeStore(state => state.root);
	const { modals } = useModals();

	return (
		<Breadcrumbs separatorMargin={4} separator="›" {...props}>
			{modals.map(modal => (
				<Text inline span fz="xs" key={modal.id}>
					{modal.type === "context" ? titleOf(root, modal.ctx as keyof typeof MODALS, modal.props.innerProps as { id?: string }) : ""}
				</Text>
			))}
		</Breadcrumbs>
	);
};
