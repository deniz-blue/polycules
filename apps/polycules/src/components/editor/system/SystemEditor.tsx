import { Button, Stack, TextInput } from "@mantine/core";
import type { ContextModalProps } from "@mantine/modals";
import { findSystem, usePolyculeStore } from "../../../lib/polycule-store";
import { AppModalHeader } from "../../modal/AppModalHeader";
import { ColorField } from "../common/ColorField";

export const SystemEditorModal = ({
	innerProps: { id },
	context,
	id: modalId,
}: ContextModalProps<{ id: string }>) => {
	const system = usePolyculeStore(state => findSystem(state.root, id));
	const updateSystem = usePolyculeStore(state => state.updateSystem);

	if (!system) return undefined;

	return (
		<Stack>
			<AppModalHeader />

			<TextInput
				data-autofocus
				label="System Name"
				placeholder="System Name"
				value={system.name}
				onChange={e => updateSystem(id, { name: e.currentTarget.value })}
			/>

			<ColorField value={system.color ?? undefined} onChange={color => updateSystem(id, { color })} />

			<TextInput
				label="Avatar URL"
				placeholder="<none>"
				value={system.avatarUrl ?? ""}
				onChange={e => updateSystem(id, { avatarUrl: e.currentTarget.value || undefined })}
			/>

			<Button variant="light" onClick={() => context.closeModal(modalId)}>
				Ok
			</Button>
		</Stack>
	);
};
