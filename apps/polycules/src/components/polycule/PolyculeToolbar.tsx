import { ActionIcon, Affix, Button, Group, SegmentedControl } from "@mantine/core";
import { useFullscreenDocument, useHotkeys, useMediaQuery } from "@mantine/hooks";
import { IconArrowBackUp, IconArrowForwardUp, IconCircles, IconMaximize, IconMinimize, IconUser } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { useStore } from "zustand";
import { usePolyculeStore } from "../../lib/polycule-store";
import { useGraphUIStore } from "../../lib/useGraphUIStore";
import { openAppModal } from "../../modals";
import { DotMenu } from "./DotMenu";

export const PolyculeToolbar = () => {
	const { toggle: toggleFullscreen, fullscreen } = useFullscreenDocument();
	const mode = useGraphUIStore(state => state.mode);
	const narrow = useMediaQuery("(max-width: 36em)");

	return (
		<Affix position={{ right: 20, bottom: narrow ? 56 : 20 }} maw="calc(100vw - 40px)">
			<Group gap="xs" justify="flex-end" wrap="nowrap">
				<SegmentedControl
					data={[
						{ value: "drag", label: "Drag" },
						{ value: "link", label: "Link" },
					]}
					value={mode}
					onChange={v => useGraphUIStore.getState().setMode(v as "drag" | "link")}
				/>

				<ListButton label="People" icon={<IconUser />} iconOnly={narrow} onClick={() => openAppModal("PersonListModal", {})} />
				<ListButton label="Systems" icon={<IconCircles />} iconOnly={narrow} onClick={() => openAppModal("SystemListModal", {})} />

				<DotMenu />

				<UndoRedo />

				<ActionIcon variant="light" color="gray" aria-label="Full screen" onClick={toggleFullscreen}>
					{fullscreen ? <IconMinimize /> : <IconMaximize />}
				</ActionIcon>
			</Group>
			<Keybinds />
		</Affix>
	);
};

const ListButton = ({
	label,
	icon,
	iconOnly,
	onClick,
}: {
	label: string;
	icon: ReactNode;
	iconOnly?: boolean;
	onClick: () => void;
}) => iconOnly ? (
	<ActionIcon aria-label={label} onClick={onClick}>{icon}</ActionIcon>
) : (
	<Button size="compact-md" leftSection={icon} onClick={onClick}>{label}</Button>
);

const UndoRedo = () => {
	const canUndo = useStore(usePolyculeStore.temporal, state => state.pastStates.length > 0);
	const canRedo = useStore(usePolyculeStore.temporal, state => state.futureStates.length > 0);
	const { undo, redo } = usePolyculeStore.temporal.getState();

	return (
		<ActionIcon.Group>
			<ActionIcon disabled={!canUndo} onClick={() => undo()} variant="light" color="gray" aria-label="Undo">
				<IconArrowBackUp />
			</ActionIcon>
			<ActionIcon disabled={!canRedo} onClick={() => redo()} variant="light" color="gray" aria-label="Redo">
				<IconArrowForwardUp />
			</ActionIcon>
		</ActionIcon.Group>
	);
};

const Keybinds = () => {
	const { undo, redo } = usePolyculeStore.temporal.getState();

	useHotkeys([
		["mod+z", () => undo()],
		["mod+shift+z", () => redo()],
		["mod+y", () => redo()],

		["1", () => useGraphUIStore.getState().setMode("drag")],
		["2", () => useGraphUIStore.getState().setMode("link")],

		["p", () => openAppModal("PersonListModal", {})],
		["s", () => openAppModal("SystemListModal", {})],

		["n", () => openAppModal("PersonEditorModal", { id: usePolyculeStore.getState().addPerson({ name: "" }) })],
	]);

	return undefined;
};
