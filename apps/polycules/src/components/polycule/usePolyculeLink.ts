import { modals } from "@mantine/modals";
import { useLocation } from "@tanstack/react-router";
import { useThrottledCallback } from "@mantine/hooks";
import { useEffect, useRef, useState } from "react";
import type { LegacyPolyculeManifest } from "../../lib/legacy-schema/legacy-types";
import { usePolyculeStore } from "../../lib/polycule-store";
import { useCoordsStore } from "../../lib/rendering/useRenderer";
import { decodeGraph, encodeGraph, linkFormatOf } from "../../lib/serde";
import { keepLinkAcrossReload, linkAfterReload } from "./linkAcrossReload";

export type LinkState =
	| { status: "loading" }
	| { status: "ready" }
	| { status: "failed"; error: unknown };

export const usePolyculeLink = (): LinkState => {
	const hash = useLocation({ select: location => location.hash });
	const [state, setState] = useState<LinkState>({ status: "loading" });
	const shownLink = useRef<string>(undefined);
	const stopFollowing = useRef<() => void>(undefined);

	const show = (link: string) => {
		if (window.location.hash.slice(1) !== shownLink.current) return;
		shownLink.current = link;
		window.history.replaceState(window.history.state, "", "#" + link);
	};

	// WebKit throws a SecurityError after 100 history.replaceState calls in 30 seconds
	const writeThrottled = useThrottledCallback((root: LegacyPolyculeManifest) => {
		if (stopFollowing.current && usePolyculeStore.getState().root === root) show(currentLink());
	}, 400);

	useEffect(() => {
		const addressed = window.location.hash.slice(1);
		if (addressed === shownLink.current) return;
		const link = linkAfterReload(addressed);
		shownLink.current = addressed;
		if (link !== addressed) show(link);
		stopFollowing.current?.();
		stopFollowing.current = undefined;
		modals.closeAll();
		setState({ status: "loading" });

		decodeGraph(link).then(root => {
			if (shownLink.current !== link) return;
			useCoordsStore.setState({ coords: null });
			usePolyculeStore.getState().load(root);
			usePolyculeStore.getState().setLinkFormat(linkFormatOf(link));
			stopFollowing.current = followEdits(writeThrottled, show);
			setState({ status: "ready" });
		}).catch(error => {
			console.error("Failed to decode data:", error);
			if (shownLink.current === link) setState({ status: "failed", error });
		});
	}, [hash]);

	useEffect(() => () => stopFollowing.current?.(), []);

	return state;
};

const currentLink = () => {
	const { root, linkFormat } = usePolyculeStore.getState();
	return encodeGraph(root, linkFormat);
};

const followEdits = (write: (root: LegacyPolyculeManifest) => void, writeNow: (link: string) => void) => {
	let edited = false;
	const unsubscribe = usePolyculeStore.subscribe((state, previous) => {
		if (state.root === previous.root && state.linkFormat === previous.linkFormat) return;
		edited = true;
		write(state.root);
	});
	const flush = () => {
		if (!edited) return;
		const link = currentLink();
		keepLinkAcrossReload(link);
		writeNow(link);
	};
	const flushIfHidden = () => document.visibilityState === "hidden" && flush();
	window.addEventListener("blur", flush);
	window.addEventListener("pagehide", flush);
	document.addEventListener("visibilitychange", flushIfHidden);

	return () => {
		unsubscribe();
		window.removeEventListener("blur", flush);
		window.removeEventListener("pagehide", flush);
		document.removeEventListener("visibilitychange", flushIfHidden);
	};
};
