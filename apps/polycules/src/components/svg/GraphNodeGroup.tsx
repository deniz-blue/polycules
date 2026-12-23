import type { Vec2 } from "@deniz-blue/vec2";
import { useCallback, useRef } from "react";
import { useRendering } from "../../lib/rendering/useRenderingStore";
import { nameOutline, useGraphTheme } from "./useGraphTheme";

export const GraphSystem = ({
	groupId,
	color,
}: {
	groupId: string;
	color?: string;
}) => {
	const theme = useGraphTheme();
	const ref = useRef<SVGGElement>(null);

	useRendering(groupId, useCallback(({ x, y, r }: Vec2 & { r?: number }) => {
		ref.current?.setAttribute("transform", `translate(${x}, ${y})`);
		if (r !== undefined) ref.current?.querySelector("circle")?.setAttribute("r", r.toString());
	}, []));

	return (
		<g
			ref={ref}
			data-type="group"
			data-id={groupId}
		>
			<circle
				fill={color ?? theme.groupDefaultColor}
				opacity={theme.groupBackgroundOpacity}
			/>
		</g>
	)
};

export const GraphSystemName = ({
	groupId,
	name,
}: {
	groupId: string;
	name: string;
}) => {
	const theme = useGraphTheme();
	const ref = useRef<SVGGElement>(null);

	useRendering(groupId, useCallback(({ x, y }: Vec2) => {
		ref.current?.setAttribute("transform", `translate(${x}, ${y})`);
	}, []));

	return (
		<g
			ref={ref}
			data-type="group-name"
			data-id={groupId}
			pointerEvents="none"
		>
			<text
				textAnchor="middle"
				fontSize={theme.secondaryTextSize}
				fill={theme.secondaryTextColor}
				fillOpacity={0.7}
				{...nameOutline(theme)}
			>
				{name}
			</text>
		</g>
	)
};
