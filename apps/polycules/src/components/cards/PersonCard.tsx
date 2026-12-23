import { Avatar, Group, Stack, Text } from "@mantine/core";
import { shownName, useAccount } from "../../lib/atproto/accounts";
import type { LegacyPerson } from "../../lib/legacy-schema/legacy-types";
import { findSystem, usePolyculeStore } from "../../lib/polycule-store";

export const PersonCard = ({ person }: { person: LegacyPerson }) => {
	const system = usePolyculeStore(state => findSystem(state.root, person.systemId));
	const account = useAccount(person);
	const name = shownName(person, account);

	return (
		<Group gap="xs" wrap="nowrap">
			<Avatar
				color={person.color ?? "gray"}
				variant="filled"
				src={person.avatarUrl || account?.avatarUrl}
				alt={name}
				size="sm"
				children={" "}
			/>
			<Stack gap={0}>
				<Text inherit span>
					{name || "(No name)"}
				</Text>
				<Text inherit span inline c="dimmed" fz="xs">
					{system?.name}{person.systemId && "&"}
				</Text>
			</Stack>
		</Group>
	);
};
