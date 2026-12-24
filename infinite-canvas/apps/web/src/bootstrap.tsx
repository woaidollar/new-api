import React from "react";
import { createRoot } from "react-dom/client";
import "@infinite-canvas/workbench/styles/app.css";
import { RouterProvider } from "react-router-dom";

import { AppProviders } from "@infinite-canvas/workbench/components/layout/app-providers";

import { initAnalytics } from "@/lib/analytics";
import { router } from "./router";

import { NavigationContext } from "@infinite-canvas/workbench/constant/navigation-tools";
import { navigationTools } from "./navigation";

// Publish the active project to the same-origin NewAPI canvas page.
try {
    if (window.parent !== window && window.parent.location.origin === window.location.origin &&
        window.frameElement?.hasAttribute("data-newapi-canvas-frame") &&
        !window.frameElement.hasAttribute("data-newapi-asset-frame")) {
        const syncFromHost = () => {
            const host = new URL(window.parent.location.href);
            const path = host.pathname.replace(/\/$/, "");
            const current = router.state.navigation.location ?? router.state.location;
            const currentPath = current.pathname.replace(/\/$/, "");
            let target: string;
            if (path === "/inspiration") {
                const session = host.searchParams.get("session");
                const id = session && session.length <= 256 ? session : null;
                if (currentPath === "/infinite-canvas/create" && new URLSearchParams(current.search).get("session") === id) return;
                target = id ? `/create?${new URLSearchParams({ session: id })}` : "/create";
            } else if (path === "/canvas") {
                const id = host.searchParams.get("project");
                target = id && /^[\w-]{1,128}$/.test(id) ? `/canvas/${id}` : "/canvas";
                if (currentPath === `/infinite-canvas${target}`) return;
            } else if (path === "/asset-center") {
                if (currentPath === "/infinite-canvas/prompts") return;
                target = "/prompts";
            } else return;
            // 主站管理浏览历史，避免一次切换产生两条后退记录。
            void router.navigate(target, { replace: true });
        };
        window.addEventListener("message", (event) => {
            if (event.source === window.parent && event.origin === window.location.origin &&
                event.data?.type === "newapi:canvas-navigate") syncFromHost();
        });
        const publishProject = () => {
            if (!router.state.initialized || router.state.navigation.state !== "idle") return;
            const hostPath = window.parent.location.pathname.replace(/\/$/, "");
            if (hostPath === "/inspiration" && window.location.pathname.replace(/\/$/, "") === "/infinite-canvas/create") {
                const id = new URLSearchParams(window.location.search).get("session");
                if (!id || id.length <= 256) {
                    window.parent.postMessage({ type: "newapi:canvas-session", id: id || null }, window.location.origin);
                }
                return;
            }
            if (hostPath !== "/canvas") return;
            const match = window.location.pathname.match(/^\/infinite-canvas\/canvas(?:\/([\w-]{1,128}))?\/?$/);
            if (!match) return;
            window.parent.postMessage({ type: "newapi:canvas-project", id: match[1] || null }, window.location.origin);
        };
        // 加载期间主站可能已切换入口，先对齐当前地址再回传项目。
        syncFromHost();
        router.subscribe(publishProject);
        publishProject();
    }
} catch {
    // Standalone and cross-origin embeds do not synchronize with NewAPI.
}

initAnalytics();
document.body.style.fontFamily = '"SF Pro Display","SF Pro Text","PingFang SC","Microsoft YaHei","Helvetica Neue",sans-serif';

createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <NavigationContext.Provider value={navigationTools}>
            <AppProviders>
                <RouterProvider router={router} />
            </AppProviders>
        </NavigationContext.Provider>
    </React.StrictMode>,
);
