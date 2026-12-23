import type { AppBskyActorProfile } from "@atcute/bluesky";
import { isAtprotoDid } from "@atcute/identity";
import type { ResolvedActor } from "@atcute/identity-resolver";
import type { AtprotoDid } from "@atcute/lexicons/syntax";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../query-client";

export interface Account {
	name?: string;
	handle?: string;
	avatarUrl: string;
}

interface Named {
	name: string;
	did?: unknown;
}

export const accountDid = ({ did }: { did?: unknown }) =>
	typeof did === "string" && isAtprotoDid(did) ? did : undefined;

const toAccount = (did: AtprotoDid, profile?: AppBskyActorProfile.Main, identity?: ResolvedActor): Account => ({
	name: profile?.displayName || undefined,
	handle: identity?.handle !== "handle.invalid" ? identity?.handle : undefined,
	avatarUrl: `https://blobs.blue/${did}/avatar-thumb`,
});

export const useAccount = (person: { did?: unknown }) => {
	const did = accountDid(person);
	const profile = useQuery<AppBskyActorProfile.Main>({
		queryKey: ["at", did!, "app.bsky.actor.profile", "self"],
		enabled: !!did,
	});
	const identity = useQuery<ResolvedActor>({ queryKey: ["identity", did!], enabled: !!did });
	return did ? toAccount(did, profile.data, identity.data) : undefined;
};

export const cachedAccount = (person: { did?: unknown }) => {
	const did = accountDid(person);
	return did ? toAccount(
		did,
		queryClient.getQueryData(["at", did, "app.bsky.actor.profile", "self"]),
		queryClient.getQueryData(["identity", did]),
	) : undefined;
};

export const shownName = (node: Named | undefined, account = node && cachedAccount(node)) =>
	node?.name || account?.name || account?.handle || (node && accountDid(node)) || "";
