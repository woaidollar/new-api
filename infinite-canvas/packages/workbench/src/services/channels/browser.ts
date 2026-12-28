import { canvasHost, siteApiOnly, siteModelFetch } from "./site";
import { appDatabase } from "@workbench/utils/indexed-db";
import { network } from "@workbench/services/network/runtime";
import localforage from "localforage";
import { fetchChannelModels } from "@infinite-canvas/model-runtime/channels";

import type { ChannelAdapter } from "./runtime";
import type { ModelChannel } from "@infinite-canvas/shared/channels";

export function createBrowserChannels(): ChannelAdapter {
    const store = localforage.createInstance({ name: appDatabase, storeName: "channels", driver: localforage.INDEXEDDB });
    const owner = siteApiOnly ? canvasHost()?.userId : undefined;
    const storageKey = siteApiOnly ? "channels:" + (owner ?? "guest") : "channels";
    return {
        async load() {
            if (siteApiOnly) {
                // Preserve the old model setup, never its plaintext credentials.
                const previous = await store.getItem<ModelChannel[]>("channels");
                if (previous) {
                    const sanitized = previous.map(({ id, name, groups }) => ({
                        id, name, baseUrl: location.origin,
                        groups: groups.map(({ id, name, models }) => ({ id, name, models, apiKey: "" })),
                    }));
                    if (owner && !await store.getItem(storageKey)) await store.setItem(storageKey, sanitized);
                    if (owner) await store.removeItem("channels");
                    else await store.setItem("channels", sanitized);
                }
            }
            return store.getItem<ModelChannel[]>(storageKey);
        },
        async save(channels) {
            await store.setItem(storageKey, channels);
            return channels;
        },
        listModels: (channel, group, format, signal) => fetchChannelModels(channel.baseUrl, group.apiKey, format, network.url, signal, siteModelFetch(group.siteTokenId)),
    };
}
