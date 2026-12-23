import { Center, Input, SegmentedControl, TextInput, VisuallyHidden } from "@mantine/core";
import { LABEL_LIMIT, LINE_STYLES, type LineStyle, type RelationshipStyle } from "../lib/relationship-style";
import { ColorField } from "./editor/common/ColorField";
import { LineSample } from "./LineSample";

export const RelationshipStyleFields = ({
	value,
	onChange,
}: {
	value: RelationshipStyle;
	onChange: (patch: Partial<RelationshipStyle>) => void;
}) => (
	<>
		<TextInput
			label="Label"
			placeholder="<no label>"
			maxLength={LABEL_LIMIT}
			value={value.label ?? ""}
			onChange={e => onChange({ label: e.currentTarget.value || undefined })}
		/>
		<Input.Wrapper label="Line" labelElement="div">
			<SegmentedControl
				aria-label="Line"
				fullWidth
				value={value.line ?? "solid"}
				onChange={line => onChange({ line: line as LineStyle })}
				data={LINE_STYLES.map(({ value: line, name }) => ({
					value: line,
					label: (
						<Center h={20}>
							<LineSample line={line} color={value.color} />
							<VisuallyHidden>{name}</VisuallyHidden>
						</Center>
					),
				}))}
			/>
		</Input.Wrapper>
		<ColorField value={value.color} onChange={color => onChange({ color })} />
	</>
);
