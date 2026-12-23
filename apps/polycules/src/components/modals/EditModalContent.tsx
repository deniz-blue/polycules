import { ActionIcon, Anchor, Badge, Button, Center, Collapse, Divider, Group, Input, Loader, Menu, Paper, Select, SelectProps, SimpleGrid, Stack, Text, TextInput } from "@mantine/core";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { BlueDenizPolyRelationship, HostPluralSystemMember, HostPluralSystemProfile } from "../../lexicons";
import { isHandle, type AtprotoDid, type CanonicalResourceUri, type Handle, type RecordKey } from "@atcute/lexicons/syntax";
import { IconAt, IconCheck, IconDots, IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import { parseCanonicalResourceUriValid } from "../../lib/atproto/util";
import { isAtprotoDid } from "@atcute/identity";
import { ReactNode, useCallback, useRef, useState } from "react";
import { deleteRelationship, saveRelationship } from "../../lib/atproto/relationship-records";
import { readStyle, type RelationshipStyle } from "../../lib/relationship-style";
import type { IncomingRelationship } from "../../lib/atproto/incoming-relationships";
import { memberRkeyIn } from "../../lib/atproto/relationship-ends";
import { queryClient } from "../../query-client";
import { ProfileLinkItems } from "../atproto/ProfileLinkItems";
import { RelationshipPerson } from "../atproto/RelationshipPerson";
import { RelationshipRequests } from "./RelationshipRequests";
import { useReturnState } from "../../lib/store";
import { RelationshipStyleFields } from "../RelationshipStyleFields";
import * as TID from "@atcute/tid";
import { ResolvedActor } from "@atcute/identity-resolver";
import { notifications } from "@mantine/notifications";

export const EditModalContent = ({
	did,
}: {
	did: AtprotoDid;
}) => {
	const relationships = useQuery<Record<string, BlueDenizPolyRelationship.Main>>({
		queryKey: ["at", did, "blue.deniz.poly.relationship", "*"],
	});
	const [prefill, setPrefill] = useState<Prefill>({ version: 0, to: "" });
	const formRef = useRef<HTMLDivElement>(null);

	const fillForm = (incoming: IncomingRelationship) => {
		const handle = queryClient.getQueryData<ResolvedActor>(["identity", incoming.theirDid])?.handle;
		setPrefill(current => ({
			version: current.version + 1,
			to: handle && handle !== "handle.invalid" ? handle : incoming.theirDid,
			fromMemberRkey: incoming.ownMemberRkey,
			toMemberRkey: incoming.theirMemberRkey,
		}));
		formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
	};

	return (
		<Stack>
			<Divider label="Add Relationship" />

			<div ref={formRef}>
				<AddRelationship key={prefill.version} did={did} prefill={prefill} />
			</div>

			<Divider label="My Relationships" />

			<Collapse expanded={!relationships.data && relationships.isLoading}>
				<Center w="100%" h="100%">
					<Loader />
				</Center>
			</Collapse>

			<Stack gap={0}>
				{Object.entries(relationships.data ?? {}).map(([rkey, relationship]) => (
					<Relationship key={rkey} did={did} rkey={rkey} relationship={relationship} />
				))}

				{relationships.data && Object.keys(relationships.data).length === 0 && (
					<Text c="dimmed" ta="center">
						No relationships found.
					</Text>
				)}
			</Stack>

			<RelationshipRequests did={did} onAdd={fillForm} />
		</Stack>
	)
};

interface Prefill {
	version: number;
	to: string;
	fromMemberRkey?: string;
	toMemberRkey?: string;
}

export const AddRelationship = ({
	did,
	prefill,
}: {
	did: AtprotoDid;
	prefill: Prefill;
}) => {
	const [toInput, setToInput] = useState(prefill.to);
	const [fromMemberRkey, setFromMemberRkey] = useState<string | null>(prefill.fromMemberRkey ?? null);
	const [toMemberRkey, setToMemberRkey] = useState<string | null>(prefill.toMemberRkey ?? null);
	const [style, setStyle] = useState<RelationshipStyle>({});

	const toIdentity = useQuery<ResolvedActor>({
		enabled: isHandle(toInput) || isAtprotoDid(toInput),
		queryKey: ["identity", toInput as AtprotoDid | Handle],
	});

	const qHasMembers = useQuery({
		queryKey: ["at", did, "host.plural.system.member", "*"],
		select: (members: Record<string, HostPluralSystemMember.Main>) => Object.keys(members).length > 0,
	});

	const mutation = useMutation({
		mutationFn: async ({
			fromMemberRecordKey,
			toDid,
			toMemberRecordKey,
		}: {
			fromMemberRecordKey: string | null,
			toDid: AtprotoDid,
			toMemberRecordKey: string | null,
		}) => {
			await saveRelationship(TID.now(), {
				$type: "blue.deniz.poly.relationship",
				via: fromMemberRecordKey ? {
					$type: "blue.deniz.poly.relationship#recordLink",
					uri: `at://${did}/host.plural.system.member/${fromMemberRecordKey}`,
				} : undefined,
				subject: toMemberRecordKey ? {
					$type: "blue.deniz.poly.relationship#recordLink",
					uri: `at://${toDid}/host.plural.system.member/${toMemberRecordKey}`,
				} : {
					$type: "blue.deniz.poly.relationship#didLink",
					did: toDid,
				},
				...readStyle(style),
				createdAt: new Date().toISOString(),
			});
		},
		onSuccess: () => {
			setToInput("");
			setFromMemberRkey(null);
			setToMemberRkey(null);
			setStyle({});
		},
		onError: (error) => {
			console.error("Failed to add relationship", error);
			notifications.show({
				title: "Failed to add relationship",
				message: "An error occurred while adding the relationship. Please try again.",
				color: "red",
			});
		},
	});

	const onAddRelationship = useCallback(() => {
		if (!toIdentity.data?.did) return;
		mutation.mutate({
			toDid: toIdentity.data.did as AtprotoDid,
			fromMemberRecordKey: fromMemberRkey,
			toMemberRecordKey: toMemberRkey,
		});
	}, [fromMemberRkey, toMemberRkey, style, mutation, toIdentity]);

	return (
		<Stack
			align="center"
			w="100%"
		>
			<SimpleGrid
				cols={{ base: 1, sm: qHasMembers.data ? 2 : 1 }}
				w="100%"
			>
				{qHasMembers.data && (
					<MemberPicker
						did={did}
						value={fromMemberRkey}
						onChange={setFromMemberRkey}
						label="From"
						description="Member of the relationship, if any"
						bottomLabel={(
							<Text span inherit>
								Members are from <Anchor href="https://plural.host" target="_blank" inherit>plural.host</Anchor>
							</Text>
						)}
					/>
				)}
				<Stack gap={4}>
					<TextInput
						label="To"
						description="User handle or DID"
						placeholder="alice.bsky.social or did:plc:..."
						value={toInput}
						onChange={(event) => setToInput(event.currentTarget.value)}
						onKeyUp={e => e.key == "Enter" && onAddRelationship()}
						leftSection={<IconAt size={18} />}
						rightSection={toIdentity.isLoading ? <Loader size={16} /> : null}
						error={toInput && toIdentity.isError ? "Invalid handle or DID" : undefined}
					/>
					<Collapse expanded={toIdentity.isError}>
						<Text c="red" fz="sm">
							Invalid handle or DID
						</Text>
					</Collapse>
					{toIdentity.data && (
						<MemberPicker
							did={toIdentity.data!.did as AtprotoDid}
							value={toMemberRkey}
							onChange={setToMemberRkey}
						/>
					)}
				</Stack>
			</SimpleGrid>

			<Stack gap="xs" w="100%">
				<RelationshipStyleFields value={style} onChange={patch => setStyle(current => ({ ...current, ...patch }))} />
			</Stack>

			<Button
				onClick={onAddRelationship}
				loading={mutation.isPending}
				disabled={!toIdentity.data}
				justify="center"
				leftSection={<IconPlus size={16} />}
			>
				Add Relationship
			</Button>
		</Stack>
	)
};

export const MemberPicker = ({
	did,
	value,
	onChange,
	bottomLabel,
	description,
	label,
}: {
	did: AtprotoDid;
	value: string | null;
	onChange: (value: string | null) => void;
	label?: ReactNode;
	description?: ReactNode;
	bottomLabel?: ReactNode;
}) => {
	const systemProfileQuery = useQuery<HostPluralSystemProfile.Main>({
		queryKey: ["at", did, "host.plural.system.profile", "self"],
	});

	const systemMembersQuery = useQuery<Record<string, HostPluralSystemMember.Main>>({
		queryKey: ["at", did, "host.plural.system.member", "*"],
	});

	const systemMembers = systemMembersQuery.data ?? {};

	const renderFromOption: SelectProps["renderOption"] = ({ option, checked }) => (
		<Group flex="1" gap="xs">
			{option.label}
			{checked && <IconCheck style={{ marginInlineStart: 'auto' }} />}
		</Group>
	);

	let systemLabel = systemProfileQuery.data?.displayName ? `System (${systemProfileQuery.data.displayName})` : (
		systemProfileQuery.data ? "System" : "User"
	);

	return (
		<Stack gap={4}>
			<Select
				label={label}
				description={description}
				value={value ?? ""}
				onChange={v => onChange(v || null)}
				data={[
					{ value: "", label: systemLabel },
					...(Object.entries(systemMembers).map(([rkey, member]) => ({
						value: rkey,
						label: member.displayName ?? rkey,
					}))),
				]}
				renderOption={renderFromOption}
			/>
			<Input.Description>
				{bottomLabel}
			</Input.Description>
		</Stack>
	)
};

export const Relationship = ({
	did: ownDid,
	relationship,
	rkey,
}: {
	did: AtprotoDid;
	relationship: BlueDenizPolyRelationship.Main;
	rkey: RecordKey;
}) => {
	const [showConfirmation, setShowConfirmation] = useState(false);
	const [editing, setEditing] = useState(false);
	const { did, memberRkey } = readSubject(relationship);
	const returnState = useReturnState(ownDid, rkey);

	const deleteMutation = useMutation({
		mutationFn: () => deleteRelationship(rkey),
		onError: (error) => notifyFailure("Failed to remove relationship", error),
	});

	return (
		<Paper w="100%">
			<Group gap={0} wrap="nowrap" align="center">
				<RelationshipPerson
					did={did}
					memberRkey={memberRkey}
					style={readStyle(relationship)}
					ownDid={ownDid}
					ownMemberRkey={memberRkeyIn(ownDid, (relationship.via as { uri?: unknown } | undefined)?.uri)}
				/>
				{returnState === "waiting" && <Badge variant="light" color="yellow" flex="none">Waiting</Badge>}
				{returnState === "unknown" && <Text c="red" fz="xs">Couldn't check</Text>}
				<Menu>
					<Menu.Target>
						<ActionIcon
							size="input-md"
							color="gray"
							variant="subtle"
							aria-label="More"
						>
							<IconDots size={16} />
						</ActionIcon>
					</Menu.Target>
					<Menu.Dropdown>
						<Menu.Item
							leftSection={<IconPencil size={16} />}
							onClick={() => setEditing(true)}
						>
							Edit
						</Menu.Item>
						<Menu.Item
							color="red"
							leftSection={<IconTrash size={16} />}
							onClick={() => setShowConfirmation(true)}
						>
							Remove
						</Menu.Item>
						<ProfileLinkItems did={did} />
					</Menu.Dropdown>
				</Menu>
			</Group>
			<Collapse expanded={editing}>
				{editing && <EditRelationship rkey={rkey} relationship={relationship} onDone={() => setEditing(false)} />}
			</Collapse>
			<Collapse expanded={showConfirmation}>
				<Paper p="xs" withBorder>
					<Stack gap={4} align="center">
						<Text fz="sm">Are you sure you want to remove this relationship?</Text>
						<Group justify="center">
							<Button
								color="red"
								size="compact-sm"
								onClick={() => deleteMutation.mutate()}
								loading={deleteMutation.isPending}
							>
								Yes, remove
							</Button>
							<Button
								size="compact-sm"
								color="green"
								onClick={() => setShowConfirmation(false)}
							>
								No, cancel
							</Button>
						</Group>
					</Stack>
				</Paper>
			</Collapse>
		</Paper>
	);
};

const EditRelationship = ({
	relationship,
	rkey,
	onDone,
}: {
	relationship: BlueDenizPolyRelationship.Main;
	rkey: RecordKey;
	onDone: () => void;
}) => {
	const [changes, setChanges] = useState<RelationshipStyle>({});
	const mutation = useMutation({
		mutationFn: () => saveRelationship(rkey, withChanges(relationship, changes)),
		onSuccess: onDone,
		onError: (error) => notifyFailure("Failed to save relationship", error),
	});

	return (
		<Paper p="xs" withBorder>
			<Stack gap="xs">
				<RelationshipStyleFields
					value={{ ...readStyle(relationship), ...changes }}
					onChange={patch => setChanges(current => ({ ...current, ...patch }))}
				/>
				<Group justify="center">
					<Button size="compact-sm" onClick={() => mutation.mutate()} loading={mutation.isPending}>
						Save
					</Button>
					<Button size="compact-sm" color="gray" onClick={onDone}>
						Cancel
					</Button>
				</Group>
			</Stack>
		</Paper>
	);
};

const withChanges = (relationship: BlueDenizPolyRelationship.Main, changes: RelationshipStyle) => {
	const cleaned = readStyle(changes);
	const changed = Object.keys(changes) as (keyof RelationshipStyle)[];
	return { ...relationship, ...Object.fromEntries(changed.map(key => [key, cleaned[key]])) };
};

const notifyFailure = (title: string, error: Error) => {
	console.error(title, error);
	notifications.show({ title, message: "An error occurred. Please try again.", color: "red" });
};

const readSubject = ({ subject }: BlueDenizPolyRelationship.Main): { did: AtprotoDid; memberRkey?: string } => {
	if (subject.$type === "blue.deniz.poly.relationship#didLink") return { did: subject.did as AtprotoDid };
	if (subject.$type !== "blue.deniz.poly.relationship#recordLink") throw new Error("Unknown relationship type");
	const { repo, rkey } = parseCanonicalResourceUriValid(subject.uri as CanonicalResourceUri);
	return { did: repo as AtprotoDid, memberRkey: rkey };
};
