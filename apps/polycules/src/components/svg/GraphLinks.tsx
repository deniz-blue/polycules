import { relationshipLines, type RelationshipLink } from "../../lib/relationship-lines";
import { GraphLink } from "./GraphLink";
import { LinkLabels } from "./LinkLabels";

export const GraphLinks = ({ links }: { links: RelationshipLink[] }) => {
	const lines = relationshipLines(links);

	return (
		<>
			{lines.filter(line => line.from !== line.to).map(line => (
				<GraphLink
					key={line.key}
					from={line.from}
					to={line.to}
					line={line.style.line}
					color={line.style.color}
					width={line.width}
					offset={line.offset}
				/>
			))}
			<LinkLabels lines={lines} />
		</>
	);
};
