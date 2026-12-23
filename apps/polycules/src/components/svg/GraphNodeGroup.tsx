import type { Vec2 } from "@deniz-blue/vec2";
import { useCallback, useRef } from "react";
import { useRendering } from "../../lib/rendering/useRenderingStore";
import { useGraphTheme } from "./useGraphTheme";

export interface GraphNodeGroupProps {
	groupId: string;
	color?: string;
	primaryName?: string;
};

export const GraphSystem = ({
	groupId,
	color,
	primaryName,
}: GraphNodeGroupProps) => {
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

			<text
				textAnchor="middle"
				fontSize={theme.secondaryTextSize}
				fill={theme.secondaryTextColor}
				pointerEvents="none"
				opacity={0.4}
			>
				{primaryName ?? ""}
			</text>
		</g>
	)
};
