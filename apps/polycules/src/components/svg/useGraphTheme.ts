import { create } from "zustand";

const DefaultGraphTheme = {
	nodeSize: 48,
	nodeColor: "#4c5155",
	nodePadding: 4,

	primaryTextColor: "#ffffff",
	primaryTextSize: 14,

	secondaryTextColor: "#cccccc",
	secondaryTextSize: 12,

	groupDefaultColor: "#868e96",
	groupBackgroundOpacity: 0.2,

	linkColor: "#333333",
	linkWidth: 12,

	backgroundColor: "#242424",
};

export const useGraphTheme = create<typeof DefaultGraphTheme>()(() => DefaultGraphTheme);

export const nameOutline = ({ backgroundColor }: typeof DefaultGraphTheme) => ({
	stroke: backgroundColor,
	strokeWidth: 6,
	strokeLinejoin: "round" as const,
	paintOrder: "stroke",
});
