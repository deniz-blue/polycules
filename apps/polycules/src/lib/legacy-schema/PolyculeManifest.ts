import { z } from "zod";
import { LegacyPersonSchema, type LegacyPerson } from "./Person";
import { LegacySystemSchema, type LegacySystem } from "./System";
import { LegacyRelationshipSchema, type LegacyRelationship } from "./Relationship";
import { LegacyGroupRelationshipSchema, type LegacyGroupRelationship } from "./GroupRelationship";

export type LegacyPolyculeManifest = {
    v: 1;
    people: LegacyPerson[];
    systems: LegacySystem[];
    relationships: LegacyRelationship[];
    groupRelationships: LegacyGroupRelationship[];
};
export const LegacyPolyculeManifestSchema = z.looseObject({
    v: z.literal(1),
    people: LegacyPersonSchema.array(),
    systems: LegacySystemSchema.array(),
    relationships: LegacyRelationshipSchema.array(),
    groupRelationships: LegacyGroupRelationshipSchema.array().default([]),
});
