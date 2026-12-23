import { z } from "zod";

export type LegacyPerson = z.infer<z.ZodObject<typeof LegacyPersonSchema.shape>>;
export const LegacyPersonSchema = z.looseObject({
    id: z.string(),
    systemId: z.string().optional(),

    name: z.string().default(""),
    avatarUrl: z.string().nullish(),
    color: z.string().nullish(),
    did: z.string().optional(),

    meta: z.record(z.string(), z.string()).optional(),
});
