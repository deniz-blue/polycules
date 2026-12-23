import { deflateSync, inflateSync, strFromU8, strToU8 } from "fflate";
import { z } from "zod";
import { fromBase64Url, toBase64Url } from "./base64url";
import {
	LegacyGraphNodeRefSchema,
	LegacyGroupRelationshipSchema,
	LegacyPersonSchema,
	LegacyRelationshipSchema,
	LegacySystemSchema,
	type LegacyGraphNodeRef,
	type LegacyPolyculeManifest,
} from "./legacy-schema/legacy-types";

// Shared v2 links are compressed against these exact bytes, so changing any of them breaks those links
const DICTIONARY = strToU8(
	`{"pronouns":"she/her"}{"pronouns":"he/him"}{"pronouns":"they/them"}"website":"https://`
	+ `{"v":2,"people":[{"name":"","color":"#","avatarUrl":"https://","did":"did:web:","meta":{},"systemId":0},{"did":"did:plc:"},{"name":""},{"name":""}],`
	+ `"systems":[{"name":"","color":"#","avatarUrl":"https://","memberIds":[0,1,2,3,4,5]}],"groupRelationships":[{"memberIds":[0,1,2]}],`
	+ `"relationships":[[0,1,{"line":"dash-dot","color":"#"}],[1,2,{"line":"dotted","label":""}],[2,3,{"line":"double"}],`
	+ `[3,4,{"line":"dashed"}],[4,5,{"line":"solid"}],[5,6,{"label":""}],[6,7],[7,8],[8,9],[9,10],[10,11]]}`,
);

const Position = z.int().nonnegative();
const PositionOrId = z.union([Position, z.string()]);
const NodePosition = z.union([Position, LegacyGraphNodeRefSchema.extend({ id: PositionOrId })]);
const RelationshipDetails = LegacyRelationshipSchema.omit({ id: true, from: true, to: true });

const LinkV2Schema = z.looseObject({
	v: z.literal(2),
	people: LegacyPersonSchema.omit({ id: true, systemId: true })
		.extend({ systemId: PositionOrId.optional() })
		.array().default([]),
	systems: LegacySystemSchema.omit({ id: true, memberIds: true })
		.extend({ memberIds: PositionOrId.array().default([]) })
		.array().default([]),
	relationships: z.union([
		z.tuple([NodePosition, NodePosition]),
		z.tuple([NodePosition, NodePosition, RelationshipDetails]),
	]).array().default([]),
	groupRelationships: LegacyGroupRelationshipSchema.omit({ id: true, memberIds: true })
		.extend({ memberIds: NodePosition.array() })
		.array().default([]),
});

export const encodeLinkV2 = (manifest: LegacyPolyculeManifest) => {
	const json = strToU8(JSON.stringify(withPositions(manifest)));
	return toBase64Url(deflateSync(json, { level: 9, dictionary: DICTIONARY })).replace(/=+$/, "");
};

export const decodeLinkV2 = (payload: string) => {
	const json = strFromU8(inflateSync(fromBase64Url(payload), { dictionary: DICTIONARY }));
	return withIds(LinkV2Schema.parse(JSON.parse(json)));
};

const positionsById = (items: { id: string }[]) =>
	new Map(items.map((item, position) => [item.id, position] as const).reverse());

const withPositions = ({ v: _v, people, systems, relationships, groupRelationships, ...others }: LegacyPolyculeManifest) => {
	const personAt = positionsById(people);
	const systemAt = positionsById(systems);

	const nodePosition = (ref: LegacyGraphNodeRef) => {
		const { type, id, ...extra } = ref as LegacyGraphNodeRef & Record<string, unknown>;
		const position = type === "person" ? personAt.get(id) : systemAt.get(id);
		if (position === undefined) return ref;
		if (Object.keys(extra).length) return { ...extra, type, id: position };
		return type === "person" ? position : people.length + position;
	};

	return {
		v: 2,
		...others,
		people: people.map(({ id: _id, name, systemId, ...person }) => ({
			name: name || undefined,
			...person,
			systemId: systemId === undefined ? undefined : systemAt.get(systemId) ?? systemId,
		})),
		systems: systems.map(({ id: _id, name, memberIds, ...system }) => ({
			name: name || undefined,
			...system,
			memberIds: memberIds.map(id => personAt.get(id) ?? id),
		})),
		relationships: relationships.map(({ id: _id, from, to, ...details }) => {
			const ends = [nodePosition(from), nodePosition(to)];
			return Object.values(details).some(value => value !== undefined) ? [...ends, details] : ends;
		}),
		groupRelationships: groupRelationships.length
			? groupRelationships.map(({ id: _id, memberIds, ...group }) => ({ ...group, memberIds: memberIds.map(nodePosition) }))
			: undefined,
	};
};

const withIds = ({ v: _v, people, systems, relationships, groupRelationships, ...others }: z.infer<typeof LinkV2Schema>): LegacyPolyculeManifest => {
	const idAt = (prefix: string, count: number, position: number) => {
		if (position >= count) throw new Error("The link refers to someone who is not in it");
		return prefix + position;
	};
	const personId = (member: number | string) => typeof member === "string" ? member : idAt("p", people.length, member);
	const systemId = (member: number | string) => typeof member === "string" ? member : idAt("s", systems.length, member);
	const nodeRef = (position: z.infer<typeof NodePosition>): LegacyGraphNodeRef => {
		if (typeof position !== "number")
			return { ...position, id: position.type === "person" ? personId(position.id) : systemId(position.id) };
		return position < people.length
			? { type: "person", id: personId(position) }
			: { type: "system", id: systemId(position - people.length) };
	};

	return {
		...others,
		v: 1,
		people: people.map(({ systemId: system, ...person }, position) => ({
			...person,
			id: `p${position}`,
			...(system !== undefined && { systemId: systemId(system) }),
		})),
		systems: systems.map((system, position) => ({
			...system,
			id: `s${position}`,
			memberIds: system.memberIds.map(personId),
		})),
		relationships: relationships.map(([from, to, details], position) => ({
			...details,
			id: `r${position}`,
			from: nodeRef(from),
			to: nodeRef(to),
		})),
		groupRelationships: groupRelationships.map((group, position) => ({
			...group,
			id: `g${position}`,
			memberIds: group.memberIds.map(nodeRef),
		})),
	};
};
