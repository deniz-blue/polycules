import { temporal } from "zundo";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type {
	LegacyGraphNodeRef,
	LegacyPerson,
	LegacyPolyculeManifest,
	LegacyRelationship,
	LegacySystem,
} from "./legacy-schema/legacy-types";
import type { LinkFormat } from "./serde";

export const EMPTY_MANIFEST: LegacyPolyculeManifest = {
	v: 1,
	people: [],
	systems: [],
	relationships: [],
	groupRelationships: [],
};

const randomId = (prefix: string) => prefix + Math.random().toString(36).slice(2);

export const nodeRefEquals = (a: LegacyGraphNodeRef, b: LegacyGraphNodeRef) => a.type === b.type && a.id === b.id;

export const findPerson = (root: LegacyPolyculeManifest, id: string | undefined) => root.people.find(p => p.id === id);
export const findSystem = (root: LegacyPolyculeManifest, id: string | undefined) => root.systems.find(s => s.id === id);

export const findNode = (root: LegacyPolyculeManifest, ref: LegacyGraphNodeRef) =>
	ref.type === "person" ? findPerson(root, ref.id) : findSystem(root, ref.id);

export const membersOfSystem = (root: LegacyPolyculeManifest, systemId: string) => {
	const memberIds = findSystem(root, systemId)?.memberIds ?? [];
	return root.people.filter(p => memberIds.includes(p.id));
};

export const otherEnd = (relationship: LegacyRelationship, node: LegacyGraphNodeRef) =>
	nodeRefEquals(relationship.to, node) ? relationship.from : relationship.to;

export const relationshipsOfNode = (root: LegacyPolyculeManifest, node: LegacyGraphNodeRef) =>
	root.relationships.filter(r =>
		(nodeRefEquals(r.from, node) || nodeRefEquals(r.to, node)) && findNode(root, otherEnd(r, node)));

const withoutNodes = (root: LegacyPolyculeManifest, removed: LegacyGraphNodeRef[]): LegacyPolyculeManifest => {
	const isRemoved = (ref: LegacyGraphNodeRef) => removed.some(other => nodeRefEquals(ref, other));
	const personIds = removed.filter(r => r.type === "person").map(r => r.id);
	return {
		...root,
		people: root.people.filter(p => !personIds.includes(p.id)),
		systems: root.systems
			.filter(s => !isRemoved({ type: "system", id: s.id }))
			.map(s => ({ ...s, memberIds: s.memberIds.filter(id => !personIds.includes(id)) })),
		relationships: root.relationships.filter(r => !isRemoved(r.from) && !isRemoved(r.to)),
		groupRelationships: root.groupRelationships.map(g => ({ ...g, memberIds: g.memberIds.filter(m => !isRemoved(m)) })),
	};
};

const withMembership = (root: LegacyPolyculeManifest, personId: string, systemId: string | undefined): LegacyPolyculeManifest => ({
	...root,
	people: root.people.map(p => p.id === personId ? { ...p, systemId } : p),
	systems: root.systems.map(s => ({
		...s,
		memberIds: s.id === systemId
			? [...s.memberIds.filter(id => id !== personId), personId]
			: s.memberIds.filter(id => id !== personId),
	})),
});

interface PolyculeState {
	root: LegacyPolyculeManifest;
	linkFormat: LinkFormat;

	load: (root: LegacyPolyculeManifest) => void;
	setLinkFormat: (linkFormat: LinkFormat) => void;

	addPerson: (person: Omit<LegacyPerson, "id">) => string;
	updatePerson: (id: string, patch: Partial<LegacyPerson>) => void;
	removePerson: (id: string) => void;

	addSystem: (system: Omit<LegacySystem, "id">) => string;
	updateSystem: (id: string, patch: Partial<LegacySystem>) => void;
	removeSystem: (id: string) => void;
	unlinkSystem: (id: string) => void;

	setSystemOfPerson: (personId: string, systemId: string | undefined) => void;

	addRelationship: (relationship: Omit<LegacyRelationship, "id">) => string;
	updateRelationship: (id: string, patch: Partial<LegacyRelationship>) => void;
	removeRelationship: (id: string) => void;
}

export const usePolyculeStore = create<PolyculeState>()(
	temporal(
		immer((set) => ({
			root: EMPTY_MANIFEST,
			linkFormat: "v2",

			load: (root) => {
				set({ root });
				usePolyculeStore.temporal.getState().clear();
			},

			setLinkFormat: (linkFormat) => set({ linkFormat }),

			addPerson: (person) => {
				const id = randomId("p_");
				set(state => {
					const added = { ...state.root, people: [...state.root.people, { ...person, id }] };
					state.root = person.systemId ? withMembership(added, id, person.systemId) : added;
				});
				return id;
			},

			updatePerson: (id, patch) => set(({ root }) => {
				root.people = root.people.map(p => p.id === id ? { ...p, ...patch } : p);
			}),

			removePerson: (id) => set(state => {
				state.root = withoutNodes(state.root, [{ type: "person", id }]);
			}),

			addSystem: (system) => {
				const id = randomId("s_");
				set(({ root }) => {
					root.systems = [...root.systems, { ...system, id }];
				});
				return id;
			},

			updateSystem: (id, patch) => set(({ root }) => {
				root.systems = root.systems.map(s => s.id === id ? { ...s, ...patch } : s);
			}),

			removeSystem: (id) => set(state => {
				const members = findSystem(state.root, id)?.memberIds ?? [];
				state.root = withoutNodes(state.root, [
					{ type: "system", id },
					...members.map(memberId => ({ type: "person" as const, id: memberId })),
				]);
			}),

			unlinkSystem: (id) => set(state => {
				const unlinked = withoutNodes(state.root, [{ type: "system", id }]);
				state.root = { ...unlinked, people: unlinked.people.map(p => p.systemId === id ? { ...p, systemId: undefined } : p) };
			}),

			setSystemOfPerson: (personId, systemId) => set(state => {
				state.root = withMembership(state.root, personId, systemId);
			}),

			addRelationship: (relationship) => {
				const id = randomId("r_");
				set(({ root }) => {
					root.relationships = [...root.relationships, { ...relationship, id }];
				});
				return id;
			},

			updateRelationship: (id, patch) => set(({ root }) => {
				root.relationships = root.relationships.map(r => r.id === id ? { ...r, ...patch } : r);
			}),

			removeRelationship: (id) => set(({ root }) => {
				root.relationships = root.relationships.filter(r => r.id !== id);
			}),
		})),
		{
			partialize: ({ root }) => ({ root }),
			equality: (past, current) => past.root === current.root,
		},
	),
);
