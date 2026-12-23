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
        window.frameElement?.hasAttribute("data-newapi-canvas-frame")) {
        const publishProject = () => {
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
        publishProject();
        router.subscribe(publishProject);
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
