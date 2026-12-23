import type { AtprotoDid } from "@atcute/lexicons/syntax";
import { ActionIcon, Button, Center, Group, Loader, Menu, Paper, Stack, Text } from "@mantine/core";
import { IconDots, IconPlus } from "@tabler/icons-react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { BlueDenizPolyRelationship, HostPluralSystemMember } from "../../lexicons";
import {
	findIncomingRelationships,
	memberRkeyIn,
	memberUri,
	type BacklinkTarget,
	type IncomingRelationship,
} from "../../lib/atproto/incoming-relationships";
import { ProfileLinkItems } from "../atproto/ProfileLinkItems";
import { RelationshipPerson } from "../atproto/RelationshipPerson";

export const IncomingRelationships = ({
	did,
	onAdd,
}: {
	did: AtprotoDid;
	onAdd: (incoming: IncomingRelationship) => void;
}) => {
	const own = useQuery<Record<string, BlueDenizPolyRelationship.Main>>({
		queryKey: ["at", did, "blue.deniz.poly.relationship", "*"],
	});
	const members = useQuery<Record<string, HostPluralSystemMember.Main>>({
		queryKey: ["at", did, "host.plural.system.member", "*"],
	});
	const memberRkeys = Object.keys(members.data ?? {});

	const incoming = useInfiniteQuery({
		queryKey: ["incomingRelationships", did, memberRkeys],
		enabled: !members.isPending,
		queryFn: ({ pageParam }) => findIncomingRelationships(did, pageParam),
		initialPageParam: [did, ...memberRkeys.map(rkey => memberUri(did, rkey))].map((subject): BacklinkTarget => ({ subject })),
		getNextPageParam: page => page.pending.length ? page.pending : undefined,
	});

	const rows = incoming.data?.pages.flatMap(page => page.found) ?? [];

	const memberName = (rkey: string) => members.data?.[rkey]?.displayName ?? members.data?.[rkey]?.name ?? rkey;

	const isReturned = (row: IncomingRelationship) => Object.values(own.data ?? {}).some(mine => {
		const subject = mine.subject as { did?: string; uri?: string };
		const theirs = row.theirMemberRkey ? memberUri(row.theirDid, row.theirMemberRkey) : row.theirDid;
		return memberRkeyIn(did, mine.via?.uri) === row.ownMemberRkey && (subject.uri ?? subject.did) === theirs;
	});

	return (
		<Stack gap={0}>
			{rows.map(row => (
				<Paper key={row.uri} w="100%">
					<Group gap={0} wrap="nowrap" align="center">
						<RelationshipPerson
							did={row.theirDid}
							memberRkey={row.theirMemberRkey}
							style={row.style}
							towards={row.ownMemberRkey && memberName(row.ownMemberRkey)}
						/>
						{own.data && !isReturned(row) && (
							<ActionIcon
								size="input-md"
								color="gray"
								variant="subtle"
								aria-label="Add relationship"
								onClick={() => onAdd(row)}
							>
								<IconPlus size={16} />
							</ActionIcon>
						)}
						<Menu>
							<Menu.Target>
								<ActionIcon size="input-md" color="gray" variant="subtle" aria-label="More">
									<IconDots size={16} />
								</ActionIcon>
							</Menu.Target>
							<Menu.Dropdown>
								<ProfileLinkItems did={row.theirDid} />
							</Menu.Dropdown>
						</Menu>
					</Group>
				</Paper>
			))}

			{incoming.isPending && (
				<Center>
					<Loader />
				</Center>
			)}

			{incoming.data && rows.length === 0 && !incoming.hasNextPage && (
				<Text c="dimmed" ta="center">
					No relationships found.
				</Text>
			)}

			{incoming.isError && (
				<Group justify="center">
					<Text c="red" fz="sm">Couldn't load</Text>
					<Button
						size="compact-sm"
						color="gray"
						loading={incoming.isFetching}
						onClick={() => incoming.isFetchNextPageError ? incoming.fetchNextPage() : incoming.refetch()}
					>
						Retry
					</Button>
				</Group>
			)}

			{incoming.hasNextPage && !incoming.isError && (
				<Center>
					<Button
						variant="subtle"
						color="gray"
						loading={incoming.isFetchingNextPage}
						onClick={() => incoming.fetchNextPage()}
					>
						Show more
					</Button>
				</Center>
			)}
		</Stack>
	);
};
