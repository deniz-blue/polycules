import { Anchor, Center, Image, Stack, Text } from "@mantine/core";
import type { RefCallback } from "react";

const allowClick: RefCallback<HTMLAnchorElement> = (element) => {
	if (!element) return;
	const controller = new AbortController();
	element.addEventListener("pointerdown", e => e.stopPropagation(), { signal: controller.signal });
	element.addEventListener("touchstart", e => e.stopPropagation(), { signal: controller.signal });
	return () => controller.abort();
};

export const Information = () => {
	const width = Math.min(500, window.innerWidth - 32);
	const height = 500;

	return (
		<g pointerEvents="unset">
			<foreignObject x={-width / 2} y={-height / 2} width={width} height={height}>
				<Center w="100%" h="100%">
					<Stack c="dimmed" align="center" ta="center" gap="sm">
						<Text inherit>
							Welcome to <Text inline span inherit td="underline dotted">poly.deniz.blue</Text>
						</Text>

						<Text inherit>
							A graph editor for <Anchor
								href="https://en.wikipedia.org/wiki/Polyamory"
								target="_blank"
								ref={allowClick}
							>
								<Text inline inherit span ff="Times New Roman">&pi;</Text> non-monogamous
							</Anchor> relationships that can include <Anchor
								href="https://morethanone.info"
								target="_blank"
								ref={allowClick}
							>
								<Image
									w={20}
									h={20}
									display="inline"
									style={{ lineHeight: 1, verticalAlign: "middle" }}
									src="https://github.com/deniz-blue/md-emojis/raw/main/emojis/identity/plurality-colors.svg"
								/>
								{" "}plurality
							</Anchor>
						</Text>
						<Text inherit>
							Start by adding new systems or people
						</Text>
						<Text inherit fz="xs">
							You can share your graph with others by exporting as a link or a json.
							{" "}
							This project is <Anchor
								href="https://github.com/deniz-blue/polycules/tree/main/apps/polycules"
								target="_blank"
								ref={allowClick}
								inherit
							>
								open source
							</Anchor>!
						</Text>
					</Stack>
				</Center>
			</foreignObject>
		</g>
	);
};
