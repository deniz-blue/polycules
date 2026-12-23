import { isAtprotoDid } from "@atcute/identity";
import type { ResolvedActor } from "@atcute/identity-resolver";
import { isHandle, type AtprotoDid, type Handle } from "@atcute/lexicons/syntax";
import { Loader, TextInput } from "@mantine/core";
import { IconAt } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useAccount } from "../../../lib/atproto/accounts";

export const AccountField = ({
	did,
	onChange,
}: {
	did?: string;
	onChange: (did: string | undefined) => void;
}) => {
	const account = useAccount({ did });
	const [typed, setTyped] = useState<string>();
	const identity = useQuery<ResolvedActor>({
		queryKey: ["identity", typed as AtprotoDid | Handle],
		enabled: !!typed && (isHandle(typed) || isAtprotoDid(typed)),
	});

	useEffect(() => {
		if (typed && identity.data && identity.data.did !== did) onChange(identity.data.did);
	}, [identity.data?.did]);

	const invalid = !!typed && (identity.isError || (!isHandle(typed) && !isAtprotoDid(typed)));

	return (
		<TextInput
			label="Account"
			description="User handle or DID"
			placeholder="alice.bsky.social"
			leftSection={<IconAt size={18} />}
			rightSection={identity.isFetching ? <Loader size={16} /> : null}
			value={typed ?? account?.handle ?? did ?? ""}
			onChange={event => {
				const value = event.currentTarget.value.trim().replace(/^@/, "");
				setTyped(value);
				if (!value) onChange(undefined);
			}}
			error={invalid && !identity.isFetching ? "Invalid handle or DID" : undefined}
		/>
	);
};
