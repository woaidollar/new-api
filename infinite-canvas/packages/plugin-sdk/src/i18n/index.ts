import { useSyncExternalStore } from "react";
import { canvasMessages } from "./messages";

export type CanvasLanguage = "zh-CN" | "zh-TW" | "en";

export function normalizeCanvasLanguage(value?: string | null): CanvasLanguage {
    const language = (value ?? "").trim().replaceAll("_", "-").toLowerCase();
    if (language === "zhtw" || /^zh-(tw|hk|mo)(-|$)/.test(language) || /^zh-hant(-|$)/.test(language)) return "zh-TW";
    if (language === "zh" || language === "zhcn" || /^zh-(cn|sg)(-|$)/.test(language) || /^zh-hans(-|$)/.test(language)) return "zh-CN";
    return "en";
}

const languageEvent = "infinite-canvas:language";
export const getCanvasLanguage = (): CanvasLanguage => typeof document === "undefined" ? "en" : normalizeCanvasLanguage(document.documentElement.lang);
const subscribe = (callback: () => void) => {
    document.addEventListener(languageEvent, callback);
    return () => document.removeEventListener(languageEvent, callback);
};

export function setCanvasLanguage(value?: string | null) {
    const language = normalizeCanvasLanguage(value);
    if (document.documentElement.lang === language) return;
    document.documentElement.lang = language;
    document.dispatchEvent(new Event(languageEvent));
}

export function useCanvasLocale() {
    return useSyncExternalStore(subscribe, getCanvasLanguage, () => "en" as CanvasLanguage);
}

// Only built-in messages are translated. Canvas documents and user input stay unchanged.
export function canvasTranslate<T>(message: T, values?: readonly unknown[]): T {
    if (typeof message !== "string") return message;
    const language = getCanvasLanguage();
    const entry = Object.prototype.hasOwnProperty.call(canvasMessages, message) ? canvasMessages[message] : undefined;
    const translated = language === "zh-CN" || !entry ? message : entry[language === "en" ? 0 : 1];
    return (values ? translated.replace(/\{(\d+)\}/g, (match, index: string) => Number(index) < values.length ? String(values[Number(index)]) : match) : translated) as T;
}

export function initializeCanvasLanguage() {
    let embedded = false;
    try {
        embedded = window.parent !== window && window.parent.location.origin === window.location.origin &&
            Boolean(window.frameElement?.hasAttribute("data-newapi-canvas-frame"));
    } catch {
        // Cross-origin frames use the browser language.
    }
    const requested = new URLSearchParams(window.location.search).get("hostLanguage");
    let savedLanguage: string | null = null;
    try {
        // NewAPI stores its interface language with i18next's default detector key.
        // Read it when this page is opened directly instead of inside the host iframe.
        savedLanguage = window.localStorage.getItem("i18nextLng");
    } catch {
        // Storage can be unavailable in restricted browser contexts.
    }
    setCanvasLanguage(requested || savedLanguage || navigator.language);
    document.title = canvasTranslate("无限画布");
    if (embedded) {
        window.addEventListener("message", (event: MessageEvent) => {
            if (event.origin === window.location.origin && event.source === window.parent &&
                event.data?.type === "newapi:canvas-language" && typeof event.data.language === "string") {
                setCanvasLanguage(event.data.language);
            }
        });
    } else {
        window.addEventListener("storage", (event: StorageEvent) => {
            if (event.key === "i18nextLng") setCanvasLanguage(event.newValue || navigator.language);
        });
    }
}
