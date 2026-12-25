import { canvasTranslate, useCanvasLocale } from "@infinite-canvas/plugin-sdk/i18n";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Check, CircleCheckIcon, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon, X } from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { getPluginErrorMessage } from "@infinite-canvas/shared/plugins";
import { useThemeStore } from "@workbench/stores/use-theme-store";

export const workbenchMessageOptions = {
    info: { className: "workbench-message generation-workspace-controls", icon: <span aria-hidden>i</span> },
    success: { className: "workbench-message", icon: <Check size={11} strokeWidth={2.5} aria-hidden /> },
    error: { className: "workbench-message", icon: <X size={11} strokeWidth={2.5} aria-hidden /> },
    warning: { className: "workbench-message", icon: <span aria-hidden>!</span> },
};

export function getLocalizedPluginErrorMessage(error: unknown) {
    return canvasTranslate(getPluginErrorMessage(error));
}

export function Toaster({ ...props }: ToasterProps) {
    useCanvasLocale();
    const theme = useThemeStore((state) => state.theme);

    return createPortal(
        <Sonner
            theme={theme}
            className="toaster group"
            position="top-center"
            duration={3000}
            containerAriaLabel={canvasTranslate("操作提示")}
            icons={{
                success: <CircleCheckIcon className="size-4" />,
                info: <InfoIcon className="size-4" />,
                warning: <TriangleAlertIcon className="size-4" />,
                error: <OctagonXIcon className="size-4" />,
                loading: <Loader2Icon className="size-4 animate-spin" />,
            }}
            style={{
                zIndex: 1300,
                "--normal-bg": "var(--popover)",
                "--normal-text": "var(--popover-foreground)",
                "--normal-border": "var(--border)",
                "--border-radius": "var(--radius)",
                "--width": "100vw",
            } as CSSProperties}
            toastOptions={{ classNames: { toast: "cn-toast" } }}
            {...props}
        />,
        document.body,
    );
}
