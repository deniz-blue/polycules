import type { AtprotoDid } from "@atcute/lexicons/syntax";
import { Menu } from "@mantine/core";
import { IconExternalLink } from "@tabler/icons-react";

export const ProfileLinkItems = ({ did }: { did: AtprotoDid }) => (
	<>
		<Menu.Item
			component="a"
			href={`https://bsky.app/profile/${did}`}
			target="_blank"
			leftSection={<IconExternalLink size={16} />}
		>
			View on bsky.app
		</Menu.Item>
		<Menu.Item
			component="a"
			href={`https://pds.ls/at://${did}`}
			target="_blank"
			leftSection={<IconExternalLink size={16} />}
		>
			View on pds.ls
		</Menu.Item>
	</>
);
