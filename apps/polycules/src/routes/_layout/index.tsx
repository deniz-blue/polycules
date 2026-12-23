import { createFileRoute, useLocation } from "@tanstack/react-router";
import { Modal } from "@mantine/core";
import { IndexModalContent } from "../../components/modals/IndexModalContent";
import type { Did } from "@atcute/lexicons";
import { PolyculePage } from "../../components/polycule/PolyculePage";
import { EMPTY_MANIFEST } from "../../lib/polycule-store";
import { encodeGraph, isPolyculeLink } from "../../lib/serde";

export const Route = createFileRoute("/_layout/")({
	component: IndexPage,
});

export function IndexPage() {
	const hash = useLocation({ select: location => location.hash });

	return isPolyculeLink(hash) ? <PolyculePage /> : <StartPage />;
}

const StartPage = () => {
	const navigate = Route.useNavigate();

	return (
		<Modal
			opened
			onClose={() => { }}
			withCloseButton={false}
			closeOnEscape={false}
			closeOnClickOutside={false}
			autoFocus={false}
			size="xl"
		>
			<IndexModalContent
				onViewGraph={(subject) => navigate({ to: "./$subject", params: { subject } })}
				onEditRelationships={(did: Did) => navigate({ to: "./$subject/edit", params: { subject: did } })}
				onNewGraph={() => navigate({ to: ".", hash: encodeGraph(EMPTY_MANIFEST) })}
			/>
		</Modal>
	);
};
