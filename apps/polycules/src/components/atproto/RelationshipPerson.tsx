import type { AppBskyActorProfile } from "@atcute/bluesky";
import type { ResolvedActor } from "@atcute/identity-resolver";
import { isBlob } from "@atcute/lexicons/interfaces";
import type { AtprotoDid } from "@atcute/lexicons/syntax";
import { Avatar, Button, Group, Stack, Text } from "@mantine/core";
import { IconArrowRight } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import type { HostPluralSystemMember, HostPluralSystemProfile } from "../../lexicons";
import type { RelationshipStyle } from "../../lib/relationship-style";
import { LineSample } from "../LineSample";

export const RelationshipPerson = ({
	did,
	memberRkey,
	style = {},
	ownDid,
	ownMemberRkey,
}: {
	did: AtprotoDid;
	memberRkey?: string;
	style?: RelationshipStyle;
	ownDid: AtprotoDid;
	ownMemberRkey?: string;
}) => {
	const qOwnMembers = useQuery<Record<string, HostPluralSystemMember.Main>>({
		queryKey: ["at", ownDid, "host.plural.system.member", "*"],
		enabled: !!ownMemberRkey,
	});
	const ownMember = ownMemberRkey ? qOwnMembers.data?.[ownMemberRkey] : undefined;
	const ownMemberName = ownMember?.displayName ?? ownMember?.name ?? ownMemberRkey;

	const qBlueSkyProfile = useQuery<AppBskyActorProfile.Main>({
		queryKey: ["at", did, "app.bsky.actor.profile", "self"],
	});

	const qSystemMember = useQuery<HostPluralSystemMember.Main>({
		queryKey: ["at", did, "host.plural.system.member", memberRkey!],
		enabled: !!memberRkey,
	});

	const qSystemProfile = useQuery<HostPluralSystemProfile.Main>({
		queryKey: ["at", did, "host.plural.system.profile", "self"],
		enabled: !!memberRkey,
	});

	const qIdentity = useQuery<ResolvedActor>({
		queryKey: ["identity", did],
	});

	const avatarCid = isBlob(qSystemMember.data?.avatar) ? qSystemMember.data.avatar.ref.$link : undefined;
	const avatarUrl = avatarCid ? (
		`${qIdentity.data?.pds.replace(/\/$/, "")}/xrpc/com.atproto.sync.getBlob?did=${did}&cid=${avatarCid}`
	) : `https://blobs.blue/${did}/avatar-thumb`;

	const title = memberRkey
		? (qSystemMember.data?.displayName ?? qSystemMember.data?.name ?? memberRkey)
		: (qBlueSkyProfile.data?.displayName ?? did);

	const systemTitle = memberRkey
		? (qSystemProfile.data?.displayName ?? "System")
		: "";

	const handle = qIdentity.data?.handle
		? `@${qIdentity.data.handle}`
		: did;

	return (
		<Button
			component="div"
			variant="subtle"
			color="gray"
			size="md"
			flex="1"
			miw={0}
			h="auto"
			justify="left"
			styles={{
				root: { padding: 4 },
				label: { overflow: "visible", whiteSpace: "normal" },
				section: { marginInlineStart: 4 },
			}}
			leftSection={(
				<Avatar
					src={avatarUrl}
					size="sm"
				/>
			)}
		>
			<Stack
				c="var(--mantine-color-text)"
				fw="normal"
				ta="start"
				gap={4}
				style={{ wordBreak: "break-word" }}
			>
				<Text span inline inherit>
					{title}
				</Text>
				<Text span inline c="dimmed" fz="xs">
					{systemTitle ? `${systemTitle} - ` : ""}{handle}
				</Text>
				{(ownMemberName || style.line || style.color || style.label) && (
					<Group gap={6}>
						{ownMemberName && (
							<Group gap={2} wrap="nowrap">
								<IconArrowRight size={12} aria-label="with" />
								<Text span inline fz="xs">{ownMemberName}</Text>
							</Group>
						)}
						{(style.line || style.color || style.label) && <LineSample line={style.line} color={style.color} />}
						<Text span inline fz="xs">
							{style.label}
						</Text>
					</Group>
				)}
			</Stack>
		</Button>
	);
};
