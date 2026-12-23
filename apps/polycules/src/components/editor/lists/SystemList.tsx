import { Button, Stack } from "@mantine/core";
import type { LegacySystem } from "../../../lib/legacy-schema/legacy-types";
import { usePolyculeStore } from "../../../lib/polycule-store";
import { openAppModal } from "../../../modals";
import { SystemCard } from "../../cards/SystemCard";
import { AppModalHeader } from "../../modal/AppModalHeader";
import { SearchableList } from "../common/SearchableList";

export const SystemListModal = () => {
	const systems = usePolyculeStore(state => state.root.systems);

	return (
		<Stack>
			<AppModalHeader />

			<SearchableList<LegacySystem>
				data={systems}
				getItemId={s => s.id}
				getItemText={s => s.name}
				renderItem={s => <SystemCard system={s} />}
				onItemSelect={id => openAppModal("SystemModal", { id })}
				controls={[
					<Button
						variant="light"
						color="green"
						onClick={() => openAppModal("SystemModal", { id: usePolyculeStore.getState().addSystem({ name: "", memberIds: [] }) })}
					>
						New
					</Button>,
				]}
			/>
		</Stack>
	);
};
