import { useThemeStore, type ThemeName } from "@workbench/stores/use-theme-store";

const isTheme = (value: unknown): value is ThemeName => value === "light" || value === "dark";

export function connectHostTheme() {
    if (window.parent === window) return;
    try {
        if (window.parent.location.origin !== window.location.origin) return;
    } catch {
        return;
    }
    if (!window.frameElement?.hasAttribute("data-newapi-canvas-frame")) return;
    const requested = new URLSearchParams(window.location.search).get("hostTheme");
    const initial = isTheme(requested) ? requested
        : window.parent.document.documentElement.classList.contains("dark") ? "dark" : "light";
    document.documentElement.setAttribute("data-newapi-embedded", "");
    if (window.frameElement.hasAttribute("data-newapi-asset-frame")) {
        document.documentElement.setAttribute("data-newapi-asset-embedded", "");
    }
    const applyTheme = (hostTheme: ThemeName) => {
        // Opt into the shared control palette for embedded dark mode.
        if (hostTheme === "dark") document.documentElement.dataset.workbenchPalette = "newapi";
        else delete document.documentElement.dataset.workbenchPalette;
        useThemeStore.setState({ hostTheme });
    };
    applyTheme(initial);
    if (!window.frameElement.hasAttribute("data-newapi-asset-frame")) connectHostDialogs();
    const applyColors = (primary: unknown, foreground: unknown) => {
        if (typeof primary === "string" && CSS.supports("color", primary)) {
            document.documentElement.style.setProperty("--newapi-primary", primary);
        }
        if (typeof foreground === "string" && CSS.supports("color", foreground)) {
            document.documentElement.style.setProperty("--newapi-primary-foreground", foreground);
        }
    };
    const surfaceNames = ["background", "foreground", "card", "card-foreground", "muted", "muted-foreground", "border", "input", "popover", "popover-foreground", "secondary", "secondary-foreground", "accent", "accent-foreground"];
    const applySurfaces = (surfaces: Record<string, unknown>) => {
        for (const name of surfaceNames) {
            const value = surfaces[name];
            if (typeof value === "string" && CSS.supports("color", value)) {
                const prefix = name.startsWith("accent") ? "--newapi-" : "--";
                document.documentElement.style.setProperty(`${prefix}${name}`, value);
            }
        }
    };
    const hostStyle = window.parent.getComputedStyle(window.parent.document.body);
    applySurfaces(Object.fromEntries(surfaceNames.map((name) => [name, hostStyle.getPropertyValue(`--${name}`).trim()])));
    applyColors(hostStyle.getPropertyValue("--primary").trim(), hostStyle.getPropertyValue("--primary-foreground").trim());
    window.addEventListener("message", (event: MessageEvent) => {
        if (event.origin !== window.location.origin || event.source !== window.parent) return;
        if (event.data?.type === "newapi:canvas-colors") {
            applyColors(event.data.primary, event.data.foreground);
            if (event.data.surfaces && typeof event.data.surfaces === "object") applySurfaces(event.data.surfaces);
        }
        if (event.data?.type === "newapi:canvas-theme" && isTheme(event.data.theme)) {
            applyTheme(event.data.theme);
        }
    });
}

// Keep the workbench at its original position while dialog portals use the
// entire host viewport. The iframe remains mounted, preserving editor state.
function connectHostDialogs() {
    let open = false;
    const root = document.getElementById("root");
    if (!root) return;
    let restoreStyles = () => {};
    const saveStyles = () => {
        const properties = [
            ...["position", "left", "top", "width", "height"].map((name) => [root, name] as const),
            [document.documentElement, "background"] as const,
            [document.body, "background"] as const,
        ];
        const saved = properties.map(([element, name]) => [
            element, name, element.style.getPropertyValue(name), element.style.getPropertyPriority(name),
        ] as const);
        return () => {
            for (const [element, name, value, priority] of saved) {
                if (value) element.style.setProperty(name, value, priority);
                else element.style.removeProperty(name);
            }
        };
    };
    const positionRoot = () => {
        const slot = window.frameElement?.parentElement;
        if (!slot) return;
        const rect = slot.getBoundingClientRect();
        Object.assign(root.style, {
            position: "fixed", left: `${rect.left}px`, top: `${rect.top}px`,
            width: `${rect.width}px`, height: `${rect.height}px`,
        });
    };
    const update = () => {
        const next = Boolean(document.querySelector(
            '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]'
        ));
        if (next === open) return;
        open = next;
        if (open) {
            restoreStyles = saveStyles();
            document.documentElement.setAttribute("data-newapi-dialog-open", "");
            document.documentElement.style.setProperty("background", "transparent", "important");
            document.body.style.setProperty("background", "transparent", "important");
            positionRoot();
        } else {
            document.documentElement.removeAttribute("data-newapi-dialog-open");
            restoreStyles();
        }
        window.parent.postMessage({ type: "newapi:canvas-dialog", open }, window.location.origin);
    };
    new MutationObserver(update).observe(document.body, {
        childList: true, subtree: true, attributes: true, attributeFilter: ["data-state"],
    });
    window.parent.addEventListener("resize", () => { if (open) positionRoot(); });
}
