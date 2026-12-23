import type { RelationshipStyle } from "./relationship-style";

export interface RelationshipLink {
	from: string;
	to: string;
	style: RelationshipStyle;
	authored?: boolean;
}

export interface RelationshipLine {
	key: string;
	from: string;
	to: string;
	style: RelationshipStyle;
	offset: number;
	width: number;
	authorEnd?: string;
}

interface Account {
	style: RelationshipStyle;
	authorEnd?: string;
}

const SINGLE_WIDTH = 12;
const PARALLEL_WIDTH = 8;
const PARALLEL_SPACING = 13;

const conflicts = (a: RelationshipStyle, b: RelationshipStyle) =>
	(["line", "label", "color"] as const).some(key => a[key] !== undefined && b[key] !== undefined && a[key] !== b[key]);

const combined = (a: RelationshipStyle, b: RelationshipStyle): RelationshipStyle => ({
	line: a.line ?? b.line,
	label: a.label ?? b.label,
	color: a.color ?? b.color,
});

const addAccount = (accounts: Account[], link: RelationshipLink): Account[] => {
	const match = accounts.findIndex(account => !conflicts(account.style, link.style));
	if (match === -1) return [...accounts, { style: link.style, authorEnd: link.authored ? link.from : undefined }];
	return accounts.map((account, i) => i === match ? { ...account, style: combined(account.style, link.style) } : account);
};

export const relationshipLines = (links: RelationshipLink[]): RelationshipLine[] => {
	const pairs = Map.groupBy(links, link => JSON.stringify([link.from, link.to].sort()));

	return [...pairs].flatMap(([pair, between]) => {
		const [from, to] = JSON.parse(pair) as [string, string];
		const accounts = between.reduce(addAccount, []);
		const parallel = accounts.length > 1;

		return accounts.map((account, i) => ({
			key: `${pair} ${i}`,
			from,
			to,
			style: account.style,
			offset: (i - (accounts.length - 1) / 2) * PARALLEL_SPACING,
			width: parallel ? PARALLEL_WIDTH : SINGLE_WIDTH,
			authorEnd: parallel ? account.authorEnd : undefined,
		}));
	});
};
