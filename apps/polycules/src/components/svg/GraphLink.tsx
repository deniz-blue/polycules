import { useCallback, useRef } from "react";
import { vec2, type Vec2 } from "@deniz-blue/vec2";
import { useRendering } from "../../lib/rendering/useRenderingStore";
import { lineDashes, type LineStyle } from "../../lib/relationship-style";
import { useGraphTheme } from "./useGraphTheme";

export interface GraphLinkProps {
	from: string;
	to: string;
	line?: LineStyle;
	color?: string;
	width?: number;
	offset?: number;
};

export const offsetEnds = (from: Vec2, to: Vec2, offset: number) => {
	const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
	const shift = vec2((from.y - to.y) / length * offset, (to.x - from.x) / length * offset);
	return [vec2(from.x + shift.x, from.y + shift.y), vec2(to.x + shift.x, to.y + shift.y)] as const;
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
	const ends = useRef({ from: vec2(), to: vec2() });
	const offsetRef = useRef(offset);
	offsetRef.current = offset;
	const strokeWidth = width ?? theme.linkWidth;

	const render = useCallback((end: "from" | "to", position: Vec2) => {
		ends.current[end] = position;
		const [start, finish] = offsetEnds(ends.current.from, ends.current.to, offsetRef.current);
		for (const line of ref.current?.children ?? []) {
			line.setAttribute("x1", start.x.toString());
			line.setAttribute("y1", start.y.toString());
			line.setAttribute("x2", finish.x.toString());
			line.setAttribute("y2", finish.y.toString());
		}
	}, []);

	useRendering(from, useCallback((position: Vec2) => render("from", position), [render]));
	useRendering(to, useCallback((position: Vec2) => render("to", position), [render]));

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
