import { lineDashes, type LineStyle } from "../lib/relationship-style";

const LENGTH = 44;
const WIDTH = 4;
const DOUBLE_WIDTH = 8;

export const LineSample = ({
	line,
	color = "var(--mantine-color-dark-1)",
}: {
	line?: LineStyle;
	color?: string;
}) => {
	const width = line === "double" ? DOUBLE_WIDTH : WIDTH;

	return (
		<svg width={LENGTH} height={DOUBLE_WIDTH} aria-hidden style={{ display: "block", flex: "none" }}>
			<line x1={width / 2} x2={LENGTH - width / 2} y1="50%" y2="50%" stroke={color} strokeWidth={width} strokeDasharray={lineDashes(line, width)} strokeLinecap="round" />
			{line === "double" && (
				<line x1={0} x2={LENGTH} y1="50%" y2="50%" stroke="var(--mantine-color-dark-7)" strokeWidth={width / 2} />
			)}
		</svg>
	);
};
