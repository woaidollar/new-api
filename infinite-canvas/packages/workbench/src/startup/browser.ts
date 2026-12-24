import "./random-uuid";
import { initializePlugins } from "../services/plugins/runtime";
import { createBrowserStorage } from "../services/storage/browser";
import { prepareBrowserStorage } from "../services/storage/browser-stores";
import { initializeStorage } from "../services/storage/runtime";
import { initializeChannels } from "../services/channels/runtime";
import { initializeModels } from "../services/api/models/runtime";
import { initializeNetwork } from "../services/network/runtime";
import { initializeWorkspaceConfig } from "../services/workspace-config/runtime";
import { createBrowserWorkspaceConfig } from "../services/workspace-config/browser";
import { loadWorkspaceConfig } from "../stores/use-workspace-config-store";
import { initializeStorageInspection } from "../services/storage-inspection/runtime";
import { createBrowserStorageInspection } from "../services/storage-inspection/browser";

export async function startBrowser() {
    await prepareBrowserStorage();
    const storage = createBrowserStorage();
    initializeStorage(storage);
    initializeStorageInspection(createBrowserStorageInspection());
    initializeWorkspaceConfig(createBrowserWorkspaceConfig());
    await loadWorkspaceConfig();
    // 模型脚本库在导入时读取存储。存储就绪后并行加载模块，仍按依赖顺序初始化服务。
    const [network, models, channels, config, plugins] = await Promise.all([
        import("../services/network/browser"),
        import("../services/api/models/browser"),
        import("../services/channels/browser"),
        import("../stores/use-config-store"),
        import("../services/plugins/browser"),
    ]);
    initializeNetwork(network.createBrowserNetwork());
    initializeChannels(channels.createBrowserChannels());
    await config.loadChannelConfig();
    initializeModels(models.createBrowserModels());
    initializePlugins(plugins.createBrowserPlugins());
}
