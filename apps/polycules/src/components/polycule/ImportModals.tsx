import { Button, JsonInput, Stack, TextInput } from "@mantine/core";
import { useInputState } from "@mantine/hooks";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { useMutation } from "@tanstack/react-query";
import { useMemo } from "react";
import { prettifyError, ZodError } from "zod";
import { LegacyPolyculeManifestSchema, type LegacyPolyculeManifest } from "../../lib/legacy-schema/legacy-types";
import { usePolyculeStore } from "../../lib/polycule-store";
import { fetchGraph } from "../../lib/serde";

export const describeError = (error: unknown) => error instanceof ZodError ? prettifyError(error) : String(error);

const importGraph = (modalId: string, root: LegacyPolyculeManifest) => {
	usePolyculeStore.getState().load(root);
	notifications.show({ message: "Imported!", color: "green" });
	modals.close(modalId);
};

const readJson = (input: string): { data?: LegacyPolyculeManifest; error?: string; isJson: boolean } => {
	try {
		const parsed = LegacyPolyculeManifestSchema.safeParse(JSON.parse(input));
		return { data: parsed.data, error: parsed.error && prettifyError(parsed.error), isJson: true };
	} catch {
		return { isJson: false };
	}
};

export const JSONImportModal = ({ modalId }: { modalId: string }) => {
	const [input, setInput] = useInputState("");
	const { data, error } = useMemo(() => readJson(input), [input]);

	return (
		<Stack>
			<JsonInput
				data-autofocus
				value={input}
				onChange={setInput}
				validationError="Invalid JSON"
				error={error}
				styles={{ error: { whiteSpace: "pre-wrap" } }}
				label="Polycule JSON"
				placeholder="Paste JSON here..."
				rows={10}
			/>

			<Button variant="light" disabled={!data} onClick={() => data && importGraph(modalId, data)}>
				Import
			</Button>
		</Stack>
	);
};

export const URLImportModal = ({ modalId }: { modalId: string }) => {
	const [url, setUrl] = useInputState("");
	const request = useMutation({
		mutationFn: fetchGraph,
		onSuccess: root => importGraph(modalId, root),
	});

	return (
		<Stack>
			<TextInput
				data-autofocus
				value={url}
				onChange={setUrl}
				onKeyUp={e => e.key === "Enter" && url && request.mutate(url)}
				label="URL to Polycule JSON"
				placeholder="https://..."
				error={request.error && describeError(request.error)}
				styles={{ error: { whiteSpace: "pre-wrap" } }}
			/>

			<Button variant="light" disabled={!url} loading={request.isPending} onClick={() => request.mutate(url)}>
				Import
			</Button>
		</Stack>
	);
};
