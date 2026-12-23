import { nodeKey } from "../../lib/polycule-graph";
import { useCoordsStore } from "../../lib/rendering/useRenderer";
import { useGraphUIStore } from "../../lib/useGraphUIStore";
import { useGraphTheme } from "../svg/useGraphTheme";
import { linkTarget } from "./linkDrag";

export const NewLink = () => {
	const newLink = useGraphUIStore(state => state.newLink);
	const theme = useGraphTheme();
	if (!newLink) return undefined;

	const positions = useCoordsStore.getState().coords?.nodes;
	const from = positions?.[newLink.from];
	const target = linkTarget(newLink.from, newLink.to);
	const highlighted = target && positions?.[nodeKey({ type: "person", id: target.id })];
	if (!from) return undefined;

	return (
		<g pointerEvents="none">
			<line
				x1={from.x}
				y1={from.y}
				x2={newLink.to.x}
				y2={newLink.to.y}
				stroke={theme.linkColor}
				strokeWidth={theme.linkWidth}
				strokeLinecap="round"
			/>
			{highlighted && (
				<circle
					cx={highlighted.x}
					cy={highlighted.y}
					r={theme.nodeSize * 0.6}
					stroke="var(--mantine-color-blue-outline)"
					strokeWidth={2}
					fill="none"
				/>
			)}
		</g>
	);
};
