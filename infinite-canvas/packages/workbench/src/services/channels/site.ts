export const siteApiOnly = import.meta.env?.VITE_SITE_API_ONLY === "true";

export type SiteToken = { id: number; name: string; group: string; suffix: string };

type CanvasHost = {
    userId: number;
    listTokens(): Promise<SiteToken[]>;
    relay(tokenId: number, request: Request): Promise<Response>;
};

export function canvasHost() {
    return (window.frameElement as (Element & { canvasHost?: CanvasHost }) | null)?.canvasHost;
}

// A site build must never fall back to script-supplied credentials.
export function siteModelFetch(tokenId?: number): typeof fetch | undefined {
    if (!siteApiOnly) return undefined;
    return async (input, init) => {
        const host = canvasHost();
        if (!host || !tokenId) throw new Error("MODEL_AUTH");
        return host.relay(tokenId, new Request(input, init));
    };
}
