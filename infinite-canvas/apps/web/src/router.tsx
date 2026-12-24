import { LoaderCircle } from "lucide-react";
import { PluginPageView } from "@infinite-canvas/workbench/components/plugins/plugin-contributions";
import { createBrowserRouter, Outlet } from "react-router-dom";

import { AnalyticsTracker } from "@/components/layout/analytics-tracker";
import UserLayout from "@infinite-canvas/workbench/layouts/user-layout";
import NotFound from "@infinite-canvas/workbench/pages/not-found";

export const router = createBrowserRouter([
    {
        hydrateFallbackElement: (
            <div className="grid h-dvh place-items-center" role="status">
                <LoaderCircle className="size-5 animate-spin text-muted-foreground" />
            </div>
        ),
        element: (
            <UserLayout>
                <AnalyticsTracker />
                <Outlet />
            </UserLayout>
        ),
        children: [
            { path: "/extensions/:pageId", element: <PluginPageView /> },
            { path: "/", lazy: async () => ({ Component: (await import("@infinite-canvas/workbench/pages/home")).default }) },
            { path: "/create/history", lazy: async () => ({ Component: (await import("@infinite-canvas/workbench/pages/create/history")).default }) },
            { path: "/create", lazy: async () => ({ Component: (await import("@infinite-canvas/workbench/pages/create")).default }) },
            { path: "/assets", lazy: async () => ({ Component: (await import("@infinite-canvas/workbench/pages/assets")).default }) },
            { path: "/prompts", lazy: async () => ({ Component: (await import("@infinite-canvas/workbench/pages/prompts")).default }) },
            { path: "/canvas", lazy: async () => ({ Component: (await import("@infinite-canvas/workbench/pages/canvas")).default }) },
            { path: "/canvas/:id", lazy: async () => ({ Component: (await import("@infinite-canvas/workbench/pages/canvas/project")).default }) },
            { path: "*", element: <NotFound /> },
        ],
    },
], { basename: import.meta.env.BASE_URL });
