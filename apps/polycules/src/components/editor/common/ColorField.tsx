import { CloseButton, ColorInput } from "@mantine/core";

const SWATCHES = ["#2e2e2e", "#868e96", "#fa5252", "#e64980", "#be4bdb", "#7950f2", "#4c6ef5", "#228be6", "#15aabf", "#12b886", "#40c057", "#82c91e", "#fab005", "#fd7e14"];

export const ColorField = ({
	value,
	onChange,
}: {
	value: string | undefined;
	onChange: (value: string | undefined) => void;
}) => {
	return (
		<ColorInput
			label="Color"
			placeholder="Default color"
			rightSection={value && <CloseButton aria-label="Clear color" onClick={() => onChange(undefined)} />}
			format="hex"
			value={value ?? ""}
			onChange={color => onChange(color || undefined)}
			swatches={SWATCHES}
		/>
	);
};
