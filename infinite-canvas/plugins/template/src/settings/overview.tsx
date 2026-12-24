import { canvasTranslate } from "@infinite-canvas/plugin-sdk/i18n";
import type { PluginSettings } from "@infinite-canvas/plugin-sdk";

export const overview: PluginSettings = { id: "template:overview", title: "概览", Content: () => <p>{canvasTranslate("在这里放插件的设置内容。")}</p> };
