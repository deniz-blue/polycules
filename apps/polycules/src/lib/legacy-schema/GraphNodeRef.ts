import { z } from "zod";
import type { LegacyPerson } from "./Person";
import type { LegacySystem } from "./System";

export type LegacyGraphNodeRef = z.infer<z.ZodObject<typeof LegacyGraphNodeRefSchema.shape>>;
export const LegacyGraphNodeRefSchema = z.looseObject({
    type: z.enum(["system", "person"]),
    id: z.string(),
});

export type LegacyGraphNode =
    | { type: "person"; data: LegacyPerson }
    | { type: "system"; data: LegacySystem };
