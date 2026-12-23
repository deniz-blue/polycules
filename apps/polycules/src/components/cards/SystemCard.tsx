import { Avatar, Group, Stack, Text } from "@mantine/core";
import type { LegacySystem } from "../../lib/legacy-schema/legacy-types";

export const SystemCard = ({ system }: { system: LegacySystem }) => {
	return (
		<Group gap="xs" wrap="nowrap">
			<Avatar
				color={system.color ?? "#2e2e2e"}
				variant="filled"
				src={system.avatarUrl}
				alt={system.name}
				size="sm"
				children="&"
				autoContrast
			/>
			<Stack gap={0}>
				<Text inherit span>
					{system.name || "(No name)"}
				</Text>
				<Text inherit span inline c="dimmed" fz="xs">
					{system.memberIds.length} members
				</Text>
			</Stack>
		</Group>
	);
};
