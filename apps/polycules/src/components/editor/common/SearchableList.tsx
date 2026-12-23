import { Combobox, Group, Stack, TextInput, useCombobox } from "@mantine/core";
import { Fragment, useState, type ReactNode } from "react";

export const SearchableList = <T,>({
	data,
	renderItem,
	getItemText,
	getItemId,
	onItemSelect,
	controls,
}: {
	data: T[];
	getItemId: (item: T) => string;
	getItemText: (item: T) => string;
	renderItem: (item: T) => ReactNode;
	onItemSelect: (id: string) => void;
	controls?: ReactNode[];
}) => {
	const [search, setSearch] = useState("");
	const combobox = useCombobox();

	const filteredItems = data.filter(item => getItemText(item).toLowerCase().includes(search.toLowerCase()));

	return (
		<Stack gap="xs">
			<Combobox store={combobox} onOptionSubmit={onItemSelect}>
				<Group
					justify="space-between"
					align="center"
					gap="xs"
					pos="sticky"
					style={{ top: "var(--mantine-spacing-md)", zIndex: 50 }}
				>
					<Combobox.EventsTarget>
						<TextInput
							data-autofocus
							value={search}
							onChange={e => {
								setSearch(e.currentTarget.value);
								combobox.updateSelectedOptionIndex();
							}}
							placeholder="Search..."
							flex="1"
						/>
					</Combobox.EventsTarget>

					{controls?.map((control, i) => <Fragment key={i}>{control}</Fragment>)}
				</Group>

				<Combobox.Options>
					{filteredItems.map(item => (
						<Combobox.Option value={getItemId(item)} key={getItemId(item)}>
							{renderItem(item)}
						</Combobox.Option>
					))}

					{filteredItems.length === 0 && (
						<Combobox.Empty>
							No results
						</Combobox.Empty>
					)}
				</Combobox.Options>
			</Combobox>
		</Stack>
	);
};
