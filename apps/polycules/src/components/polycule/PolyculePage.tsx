import { Affix, Center, Code, Loader, Modal, Text } from "@mantine/core";
import { useNavigate } from "@tanstack/react-router";
import { describeError } from "./ImportModals";
import { PolyculeGraph } from "./PolyculeGraph";
import { PolyculeToolbar } from "./PolyculeToolbar";
import { usePolyculeLink } from "./usePolyculeLink";

export const PolyculePage = () => {
	const link = usePolyculeLink();
	const navigate = useNavigate();

	if (link.status === "loading") return (
		<Affix position={{ top: 0, left: 0 }} w="100%" h="100%">
			<Center h="100%">
				<Loader />
			</Center>
		</Affix>
	);

	if (link.status === "failed") return (
		<Modal opened size="xl" title="Error" onClose={() => navigate({ to: "/" })}>
			<Text component="div">
				Failed to import polycule from URL:
				<Code block style={{ whiteSpace: "pre-wrap" }}>
					{describeError(link.error)}
				</Code>
			</Text>
		</Modal>
	);

	return (
		<>
			<PolyculeGraph />
			<PolyculeToolbar />
		</>
	);
};
