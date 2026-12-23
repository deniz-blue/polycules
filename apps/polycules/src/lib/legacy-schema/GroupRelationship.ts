import { z } from "zod";
import { LegacyGraphNodeRefSchema } from "./GraphNodeRef";

export type LegacyGroupRelationship = z.infer<z.ZodObject<typeof LegacyGroupRelationshipSchema.shape>>;
export const LegacyGroupRelationshipSchema = z.looseObject({
    id: z.string(),
    memberIds: LegacyGraphNodeRefSchema.array(),
});
