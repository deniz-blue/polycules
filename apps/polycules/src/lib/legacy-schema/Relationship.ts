import { z } from "zod";
import { LegacyGraphNodeRefSchema } from "./GraphNodeRef";

export type LegacyRelationship = z.infer<z.ZodObject<typeof LegacyRelationshipSchema.shape>>;
export const LegacyRelationshipSchema = z.looseObject({
    id: z.string(),
    from: LegacyGraphNodeRefSchema,
    to: LegacyGraphNodeRefSchema,

    label: z.string().nullish(),
    line: z.string().optional(),
    color: z.string().nullish(),
});
