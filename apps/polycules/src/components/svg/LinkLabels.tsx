import { useEffect, useLayoutEffect, useRef } from "react";
import type { RelationshipLine } from "../../lib/relationship-lines";
import { useCoordsStore } from "../../lib/rendering/useRenderer";
import { placeLabels } from "./placeLabels";
import { useGraphTheme } from "./useGraphTheme";

const wrap = (text: string, width = 20) =>
	text.match(new RegExp(`\\S.{0,${width - 1}}(?=\\s|$)|\\S{1,${width}}`, "gu")) ?? [];

export const LinkLabels = ({ lines }: { lines: RelationshipLine[] }) => {
	const ref = useRef<SVGGElement>(null);
	const labelled = lines.filter(line => line.style.label);
	const labelledRef = useRef(labelled);
	labelledRef.current = labelled;

	useEffect(() => {
		let frame = 0;
		let placedFor: unknown;
		return useCoordsStore.subscribe(({ coords }) => {
			frame++;
			if (!coords || !ref.current || (coords === placedFor && frame % 30)) return;
			placedFor = coords;
			placeLabels(ref.current, labelledRef.current, { ...coords.nodes, ...coords.circles });
		});
	}, []);

	return (
		<g ref={ref} pointerEvents="none">
			{labelled.map(line => <LinkLabel key={line.key} text={line.style.label!} color={line.style.color} />)}
		</g>
	);
};

const LinkLabel = ({ text, color }: { text: string; color?: string }) => {
	const theme = useGraphTheme();
	const textRef = useRef<SVGTextElement>(null);
	const backgroundRef = useRef<SVGRectElement>(null);
	const rows = wrap(text);

	useLayoutEffect(() => {
		const box = textRef.current!.getBBox();
		const background = backgroundRef.current!;
		background.setAttribute("x", (box.x - 6).toString());
		background.setAttribute("y", (box.y - 2).toString());
		background.setAttribute("width", (box.width + 12).toString());
		background.setAttribute("height", (box.height + 4).toString());
	}, [text]);

	return (
		<g data-type="label">
			<rect ref={backgroundRef} rx={6} fill={theme.backgroundColor} stroke={color ?? theme.linkColor} strokeWidth={2} />
			<text ref={textRef} textAnchor="middle" fontSize={theme.secondaryTextSize} fill={theme.primaryTextColor}>
				{rows.map((row, i) => (
					<tspan key={i} x={0} dy={i ? "1.2em" : `${0.32 - (rows.length - 1) * 0.6}em`}>{row}</tspan>
				))}
			</text>
		</g>
	);
};
