import { ActionIcon, Kbd, Menu, Stack, Table } from "@mantine/core";
import { useClipboard } from "@mantine/hooks";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconArrowsMinimize, IconCopy, IconDotsVertical, IconExternalLink, IconFileImport, IconJson } from "@tabler/icons-react";
import { useEffect, type FC } from "react";
import { usePolyculeStore } from "../../lib/polycule-store";
import { createShareLink } from "../../lib/serde";
import { useReportError } from "../../utils/error-handling";
import { JSONImportModal, URLImportModal } from "./ImportModals";

const SHORTCUTS = [
	["New person", <Kbd>N</Kbd>],
	["Drag Mode", <Kbd>1</Kbd>],
	["Link Mode", <Kbd>2</Kbd>],
	["List people", <Kbd>P</Kbd>],
	["List systems", <Kbd>S</Kbd>],
	["Reset view", <Kbd>V</Kbd>],
	["Zoom In", <Kbd>+</Kbd>],
	["Zoom Out", <Kbd>-</Kbd>],
	["Undo", <div><Kbd>Ctrl</Kbd> + <Kbd>Z</Kbd></div>],
	["Redo", (
		<Stack gap={4}>
			<div><Kbd>Ctrl</Kbd> + <Kbd>Shift</Kbd> + <Kbd>Z</Kbd></div>
			<div><Kbd>Ctrl</Kbd> + <Kbd>Y</Kbd></div>
		</Stack>
	)],
];

const openImport = (title: string, Content: FC<{ modalId: string }>) => {
	const modalId = title;
	modals.open({ modalId, title, children: <Content modalId={modalId} /> });
};

export const DotMenu = () => {
	const { copied, copy, error } = useClipboard();
	const linkFormat = usePolyculeStore(state => state.linkFormat);

	useReportError(error);

	useEffect(() => {
		if (copied) notifications.show({ message: "Copied!", color: "green", autoClose: 500 });
	}, [copied]);

	return (
		<Menu>
			<Menu.Target>
				<ActionIcon variant="light" color="gray" aria-label="More">
					<IconDotsVertical />
				</ActionIcon>
			</Menu.Target>
			<Menu.Dropdown>
				{linkFormat === "v1" && (
					<Menu.Item onClick={() => usePolyculeStore.getState().setLinkFormat("v2")} leftSection={<IconArrowsMinimize size={16} />}>
						Shorten link
					</Menu.Item>
				)}
				<Menu.Sub position="left">
					<Menu.Sub.Target>
						<Menu.Sub.Item>
							Import
						</Menu.Sub.Item>
					</Menu.Sub.Target>
					<Menu.Sub.Dropdown>
						<Menu.Item onClick={() => openImport("Import from JSON", JSONImportModal)} leftSection={<IconFileImport />}>
							Import JSON
						</Menu.Item>
						<Menu.Item onClick={() => openImport("Import from URL", URLImportModal)} leftSection={<IconFileImport />}>
							Import from URL
						</Menu.Item>
					</Menu.Sub.Dropdown>
				</Menu.Sub>
				<Menu.Sub position="left">
					<Menu.Sub.Target>
						<Menu.Sub.Item>
							Export
						</Menu.Sub.Item>
					</Menu.Sub.Target>
					<Menu.Sub.Dropdown>
						<Menu.Item onClick={() => copy(createShareLink(usePolyculeStore.getState().root, linkFormat))} leftSection={<IconCopy />}>
							Copy Link
						</Menu.Item>
						<Menu.Item onClick={() => copy(JSON.stringify(usePolyculeStore.getState().root))} leftSection={<IconJson />}>
							Copy JSON
						</Menu.Item>
					</Menu.Sub.Dropdown>
				</Menu.Sub>
				<Menu.Divider />
				<Menu.Item
					visibleFrom="xs"
					onClick={() => modals.open({
						title: "Shortcuts",
						children: <Table data={{ head: ["Action", "Shortcut"], body: SHORTCUTS }} />,
					})}
				>
					Shortcuts
				</Menu.Item>
				<Menu.Item
					component="a"
					target="_blank"
					href="https://github.com/deniz-blue/polycules/tree/main/apps/polycules"
					rightSection={<IconExternalLink size={16} />}
				>
					Source code
				</Menu.Item>
			</Menu.Dropdown>
		</Menu>
	);
};
