import { randomId, useHotkeys } from "@mantine/hooks";
import { modals } from "@mantine/modals";
import type { MouseEvent, PropsWithChildren, ReactNode } from "react";

const ConfirmOnEnter = ({ children, onConfirm }: PropsWithChildren<{ onConfirm: () => void }>) => {
	useHotkeys([
		["Enter", onConfirm],
	]);

	return children;
};

export const confirmableCallback = (message: ReactNode, onConfirm: () => void) => {
	return (e: MouseEvent) => {
		if (e.shiftKey) return onConfirm();
		openAppConfirmModal(message, onConfirm);
	};
};

export const openAppConfirmModal = (message: ReactNode, onConfirm: () => void) => {
	const modalId = randomId();
	modals.openConfirmModal({
		title: "Confirmation",
		modalId,
		children: (
			<ConfirmOnEnter onConfirm={() => {
				modals.close(modalId);
				onConfirm();
			}}>
				{message}
			</ConfirmOnEnter>
		),
		labels: { confirm: "Proceed", cancel: "Cancel" },
		//                  ^ findher.ogg
		confirmProps: {
			color: "red",
		},
		onConfirm,
	});
};
