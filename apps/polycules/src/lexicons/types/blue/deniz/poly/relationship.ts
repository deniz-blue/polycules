import type {} from "@atcute/lexicons";
import * as v from "@atcute/lexicons/validations";
import type {} from "@atcute/lexicons/ambient";

const _didLinkSchema = /*#__PURE__*/ v.object({
  $type: /*#__PURE__*/ v.optional(
    /*#__PURE__*/ v.literal("blue.deniz.poly.relationship#didLink"),
  ),
  did: /*#__PURE__*/ v.didString(),
});
const _mainSchema = /*#__PURE__*/ v.record(
  /*#__PURE__*/ v.tidString(),
  /*#__PURE__*/ v.object({
    $type: /*#__PURE__*/ v.literal("blue.deniz.poly.relationship"),
    /**
     * Hex color of the line, like #4c6ef5
     * @maxLength 7
     */
    color: /*#__PURE__*/ v.optional(
      /*#__PURE__*/ v.constrain(/*#__PURE__*/ v.string(), [
        /*#__PURE__*/ v.stringLength(0, 7),
      ]),
    ),
    createdAt: /*#__PURE__*/ v.datetimeString(),
    /**
     * @maxLength 400
     * @maxGraphemes 40
     */
    label: /*#__PURE__*/ v.optional(
      /*#__PURE__*/ v.constrain(/*#__PURE__*/ v.string(), [
        /*#__PURE__*/ v.stringLength(0, 400),
        /*#__PURE__*/ v.stringGraphemes(0, 40),
      ]),
    ),
    line: /*#__PURE__*/ v.optional(
      /*#__PURE__*/ v.string<
        "dash-dot" | "dashed" | "dotted" | "double" | "solid" | (string & {})
      >(),
    ),
    get subject() {
      return /*#__PURE__*/ v.variant([didLinkSchema, recordLinkSchema]);
    },
    get via() {
      return /*#__PURE__*/ v.optional(recordLinkSchema);
    },
  }),
);
const _recordLinkSchema = /*#__PURE__*/ v.object({
  $type: /*#__PURE__*/ v.optional(
    /*#__PURE__*/ v.literal("blue.deniz.poly.relationship#recordLink"),
  ),
  uri: /*#__PURE__*/ v.resourceUriString(),
});

type didLink$schematype = typeof _didLinkSchema;
type main$schematype = typeof _mainSchema;
type recordLink$schematype = typeof _recordLinkSchema;

export interface didLinkSchema extends didLink$schematype {}
export interface mainSchema extends main$schematype {}
export interface recordLinkSchema extends recordLink$schematype {}

export const didLinkSchema = _didLinkSchema as didLinkSchema;
export const mainSchema = _mainSchema as mainSchema;
export const recordLinkSchema = _recordLinkSchema as recordLinkSchema;

export interface DidLink extends v.InferInput<typeof didLinkSchema> {}
export interface Main extends v.InferInput<typeof mainSchema> {}
export interface RecordLink extends v.InferInput<typeof recordLinkSchema> {}

declare module "@atcute/lexicons/ambient" {
  interface Records {
    "blue.deniz.poly.relationship": mainSchema;
  }
}
