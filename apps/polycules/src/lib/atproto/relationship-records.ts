import type { AtprotoDid } from "@atcute/lexicons/syntax";
import type { BlueDenizPolyRelationship } from "../../lexicons";
import { queryClient } from "../../query-client";
import { useGraphStore } from "../store";
import { useATProtoAuthStore } from "./useATProtoStore";
import { assertResponse } from "./util";

const COLLECTION = "blue.deniz.poly.relationship";

const signedIn = () => {
	const { rpc, agent } = useATProtoAuthStore.getState();
	if (!rpc || !agent) throw new Error("Not authenticated");
	return { rpc, repo: agent.sub as AtprotoDid };
};

const cacheRecord = (repo: AtprotoDid, rkey: string, record: BlueDenizPolyRelationship.Main | undefined) =>
	queryClient.setQueryData<Record<string, BlueDenizPolyRelationship.Main>>(["at", repo, COLLECTION, "*"], records => {
		if (record) return { ...records, [rkey]: record };
		const { [rkey]: _removed, ...others } = records ?? {};
		return others;
	});

export const saveRelationship = async (rkey: string, record: BlueDenizPolyRelationship.Main) => {
	const { rpc, repo } = signedIn();
	assertResponse(await rpc.post("com.atproto.repo.putRecord", {
		input: { repo, collection: COLLECTION, rkey, record },
	}));
	cacheRecord(repo, rkey, record);
	await useGraphStore.getState().crawlRelationship(repo, rkey, record);
};

export const deleteRelationship = async (rkey: string) => {
	const { rpc, repo } = signedIn();
	assertResponse(await rpc.post("com.atproto.repo.deleteRecord", {
		input: { repo, collection: COLLECTION, rkey },
	}));
	cacheRecord(repo, rkey, undefined);
	useGraphStore.getState().processRelationshipDelete(repo, rkey);
};
