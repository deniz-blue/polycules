import { ActionIcon, Button, CheckIcon, Combobox, Group, Stack, Text, useCombobox } from "@mantine/core";
import { IconFilter } from "@tabler/icons-react";
import { useState } from "react";
import { shownName } from "../../../lib/atproto/accounts";
import type { LegacyPerson } from "../../../lib/legacy-schema/legacy-types";
import { usePolyculeStore } from "../../../lib/polycule-store";
import { openAppModal } from "../../../modals";
import { PersonCard } from "../../cards/PersonCard";
import { AppModalHeader } from "../../modal/AppModalHeader";
import { SearchableList } from "../common/SearchableList";

type PluralityFilter = "all" | "singlet" | "alter";

const FILTERS: { value: PluralityFilter; label: string }[] = [
	{ value: "all", label: "All" },
	{ value: "singlet", label: "Singlets" },
	{ value: "alter", label: "In Systems" },
];

export const PersonListModal = () => {
	const people = usePolyculeStore(state => state.root.people);
	const [filter, setFilter] = useState<PluralityFilter>("all");

	return (
		<Stack gap="xs">
			<AppModalHeader />

			<SearchableList<LegacyPerson>
				data={people.filter(p => filter === "all" || (filter === "alter") === !!p.systemId)}
				getItemId={p => p.id}
				getItemText={p => shownName(p)}
				renderItem={p => <PersonCard person={p} />}
				onItemSelect={id => openAppModal("PersonModal", { id })}
				controls={[
					<Button
						variant="light"
						color="green"
						onClick={() => openAppModal("PersonModal", { id: usePolyculeStore.getState().addPerson({ name: "" }) })}
					>
						New
					</Button>,
					<PluralityFilterSelect value={filter} onChange={setFilter} />,
				]}
			/>
		</Stack>
	);
};

const PluralityFilterSelect = ({ value, onChange }: {
	value: PluralityFilter;
	onChange: (value: PluralityFilter) => void;
}) => {
	const combobox = useCombobox();

	return (
		<Combobox
			store={combobox}
			onOptionSubmit={v => {
				onChange(v as PluralityFilter);
				combobox.closeDropdown();
			}}
			width="max-content"
			position="bottom-end"
		>
			<Combobox.Target>
				<ActionIcon
					size="input-sm"
					variant="light"
					color="gray"
					title="Filter"
					onClick={() => combobox.toggleDropdown()}
				>
					<IconFilter />
				</ActionIcon>
			</Combobox.Target>
			<Combobox.Dropdown>
				<Combobox.Options>
					{FILTERS.map(option => (
						<Combobox.Option value={option.value} key={option.value}>
							<Group gap={4} wrap="nowrap">
								{value === option.value && <CheckIcon size={16} />}
								<Text>{option.label}</Text>
							</Group>
						</Combobox.Option>
					))}
				</Combobox.Options>
			</Combobox.Dropdown>
		</Combobox>
	);
};
