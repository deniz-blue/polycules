import { useCallback, useRef } from "react";
import { vec2 } from "@deniz-blue/vec2";
import { useRendering } from "../../lib/rendering/useRenderingStore";
import { lineDashes, type LineStyle } from "../../lib/relationship-style";
import { lineEnds, type Anchor } from "./lineEnds";
import { useGraphTheme } from "./useGraphTheme";

export interface GraphLinkProps {
	from: string;
	to: string;
	line?: LineStyle;
	color?: string;
	width?: number;
	offset?: number;
};

export const GraphLink = ({
	from,
	to,
	line: style,
	color,
	width,
	offset = 0,
}: GraphLinkProps) => {
	const theme = useGraphTheme();
	const ref = useRef<SVGGElement>(null);
	const ends = useRef<{ from: Anchor; to: Anchor }>({ from: vec2(), to: vec2() });
	const strokeWidth = width ?? theme.linkWidth;
	const shape = useRef({ offset, strokeWidth });
	shape.current = { offset, strokeWidth };

	const render = useCallback((end: "from" | "to", position: Anchor) => {
		ends.current[end] = position;
		const { offset, strokeWidth } = shape.current;
		const nodeRadius = useGraphTheme.getState().nodeSize / 2;
		const [start, finish] = lineEnds(ends.current.from, ends.current.to, offset, strokeWidth / 2, nodeRadius);
		for (const line of ref.current?.children ?? []) {
			line.setAttribute("x1", start.x.toString());
			line.setAttribute("y1", start.y.toString());
			line.setAttribute("x2", finish.x.toString());
			line.setAttribute("y2", finish.y.toString());
		}
	}, []);

	useRendering(from, useCallback((position: Anchor) => render("from", position), [render]));
	useRendering(to, useCallback((position: Anchor) => render("to", position), [render]));

	return (
		<g ref={ref}>
			<line
				data-from={from}
				data-to={to}
				data-type="link"
				stroke={color ?? theme.linkColor}
				strokeWidth={strokeWidth}
				strokeDasharray={lineDashes(style, strokeWidth)}
				strokeLinecap="round"
			/>
			{style === "double" && (
				<line stroke={theme.backgroundColor} strokeWidth={strokeWidth / 3} strokeLinecap="round" />
			)}
		</g>
	);
};
