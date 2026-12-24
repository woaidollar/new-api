import { workbenchViteConfig } from "../../packages/workbench/vite";

process.env.VITE_SITE_API_ONLY = "true";

const config = workbenchViteConfig(new URL("./", import.meta.url));

// 先下载界面模块和静态依赖，仍由 startBrowser 完成存储初始化后再执行。
// 不递归加载动态依赖，其他页面、编辑器等仍按需下载。
config.plugins?.push({
    name: "preload-workbench",
    apply: "build",
    transformIndexHtml(_, { bundle, chunk }) {
        if (!bundle || !chunk) return;
        const files = new Set<string>();
        const collect = (file: string) => {
            const item = bundle[file];
            if (!item || item.type !== "chunk" || item === chunk || files.has(file)) return;
            files.add(file);
            item.imports.forEach(collect);
        };
        for (const file of chunk.dynamicImports) {
            const item = bundle[file];
            if (item?.type === "chunk" && item.moduleIds.some(id => id.endsWith("/src/bootstrap.tsx"))) collect(file);
        }
        return [...files].map(file => ({
            tag: "link",
            attrs: { rel: "modulepreload", crossorigin: true, href: `${config.base}${file}` },
        }));
    },
});

export default config;
