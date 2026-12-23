import type { AtprotoDid } from "@atcute/lexicons/syntax";
import { ActionIcon, Button, Center, Divider, Group, Menu, Paper, Stack, Text } from "@mantine/core";
import { IconDots, IconPlus } from "@tabler/icons-react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { HostPluralSystemMember } from "../../lexicons";
import {
	findIncomingRelationships,
	type BacklinkTarget,
	type IncomingRelationship,
} from "../../lib/atproto/incoming-relationships";
import { isReturned, memberUri } from "../../lib/atproto/relationship-ends";
import { useGraphStore } from "../../lib/store";
import { ProfileLinkItems } from "../atproto/ProfileLinkItems";
import { RelationshipPerson } from "../atproto/RelationshipPerson";

const SHOWN_STEP = 20;

export const RelationshipRequests = ({
	did,
	onAdd,
}: {
	did: AtprotoDid;
	onAdd: (request: IncomingRelationship) => void;
}) => {
	const own = useGraphStore(state => state.accounts[did]);
	const members = useQuery<Record<string, HostPluralSystemMember.Main>>({
		queryKey: ["at", did, "host.plural.system.member", "*"],
	});
	const memberRkeys = Object.keys(members.data ?? {});
	const [shown, setShown] = useState(SHOWN_STEP);

	const incoming = useInfiniteQuery({
		queryKey: ["incomingRelationships", did, memberRkeys],
		enabled: !members.isPending,
		queryFn: ({ pageParam }) => findIncomingRelationships(did, pageParam),
		initialPageParam: [did, ...memberRkeys.map(rkey => memberUri(did, rkey))].map((subject): BacklinkTarget => ({ subject })),
		getNextPageParam: page => page.pending.length ? page.pending : undefined,
	});

	const found = incoming.data?.pages.flatMap(page => page.found) ?? [];
	const requests = own
		? [...new Map(found.filter(row => !isReturned(row, own)).map(row => [`${row.from} ${row.to}`, row])).values()]
		: [];

	useEffect(() => {
		const short = own && requests.length < shown;
		if (short && incoming.hasNextPage && !incoming.isFetching && !incoming.isError) void incoming.fetchNextPage();
	});

	if (!requests.length && !incoming.isError) return null;

	return (
		<>
			<Divider label="Requests" />

			<Stack gap={0}>
				{requests.slice(0, shown).map(row => (
					<Paper key={row.uri} w="100%">
						<Group gap={0} wrap="nowrap" align="center">
							<RelationshipPerson
								did={row.theirDid}
								memberRkey={row.theirMemberRkey}
								style={row.style}
								ownDid={did}
								ownMemberRkey={row.ownMemberRkey}
							/>
							<ActionIcon
								size="input-md"
								color="gray"
								variant="subtle"
								aria-label="Add relationship"
								onClick={() => onAdd(row)}
							>
								<IconPlus size={16} />
							</ActionIcon>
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

				{!incoming.isError && (requests.length > shown || incoming.hasNextPage) && (
					<Center>
						<Button
							variant="subtle"
							color="gray"
							loading={incoming.isFetchingNextPage}
							onClick={() => setShown(count => count + SHOWN_STEP)}
						>
							Show more
						</Button>
					</Center>
				)}
			</Stack>
		</>
	);
};
