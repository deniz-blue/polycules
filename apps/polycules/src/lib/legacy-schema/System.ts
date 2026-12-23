import { z } from "zod";

export type LegacySystem = z.infer<z.ZodObject<typeof LegacySystemSchema.shape>>;
export const LegacySystemSchema = z.looseObject({
    id: z.string(),
    memberIds: z.string().array(),

    name: z.string().default(""),
    avatarUrl: z.string().nullish(),
    color: z.string().nullish(),

    meta: z.record(z.string(), z.string()).optional(),
});
