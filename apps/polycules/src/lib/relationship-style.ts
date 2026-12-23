export const LINE_STYLES = [
	{ value: "solid", name: "Solid" },
	{ value: "dashed", name: "Dashed" },
	{ value: "dotted", name: "Dotted" },
	{ value: "dash-dot", name: "Dash-dot" },
	{ value: "double", name: "Double" },
] as const;

export type LineStyle = typeof LINE_STYLES[number]["value"];

export const LABEL_LIMIT = 40;

export interface RelationshipStyle {
	line?: LineStyle;
	label?: string;
	color?: string;
}

export const lineDashes = (line: LineStyle | undefined, width: number) => {
	if (line === "dashed") return `${width} ${width * 2}`;
	if (line === "dotted") return `0 ${width * 1.6}`;
	if (line === "dash-dot") return `${width * 1.5} ${width * 1.8} 0 ${width * 1.8}`;
	return undefined;
};

const knownLine = (value: unknown) => LINE_STYLES.find(line => line.value === value)?.value;

const shortText = (value: unknown) => {
	if (typeof value !== "string") return undefined;
	const graphemes = Array.from(new Intl.Segmenter().segment(value.replace(/\s+/g, " ").trim()), part => part.segment);
	return graphemes.slice(0, LABEL_LIMIT).join("") || undefined;
};

const hexColor = (value: unknown) =>
	typeof value === "string" && /^#(?:[\da-f]{3}){1,2}$/i.test(value) ? value.toLowerCase() : undefined;

export const readStyle = (relationship: { line?: unknown; label?: unknown; color?: unknown }): RelationshipStyle => ({
	line: knownLine(relationship.line),
	label: shortText(relationship.label),
	color: hexColor(relationship.color),
});
