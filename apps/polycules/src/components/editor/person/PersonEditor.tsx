import { Button, Stack, TextInput } from "@mantine/core";
import type { ContextModalProps } from "@mantine/modals";
import { findPerson, usePolyculeStore } from "../../../lib/polycule-store";
import { AppModalHeader } from "../../modal/AppModalHeader";
import { ColorField } from "../common/ColorField";

export const PersonEditorModal = ({
	innerProps: { id },
	context,
	id: modalId,
}: ContextModalProps<{ id: string }>) => {
	const person = usePolyculeStore(state => findPerson(state.root, id));
	const updatePerson = usePolyculeStore(state => state.updatePerson);

	if (!person) return undefined;

	return (
		<Stack>
			<AppModalHeader />

			<TextInput
				data-autofocus
				label="Name"
				placeholder="Name"
				value={person.name}
				onChange={e => updatePerson(id, { name: e.currentTarget.value })}
			/>

			<ColorField value={person.color ?? undefined} onChange={color => updatePerson(id, { color })} />

			<TextInput
				label="Avatar URL"
				placeholder="<none>"
				value={person.avatarUrl ?? ""}
				onChange={e => updatePerson(id, { avatarUrl: e.currentTarget.value || undefined })}
			/>

			<Button variant="light" onClick={() => context.closeModal(modalId)}>
				Ok
			</Button>
		</Stack>
	);
};
