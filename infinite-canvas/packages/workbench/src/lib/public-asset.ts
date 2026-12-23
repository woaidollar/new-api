/** Resolve bundled public assets under the web app's deployment base. */
export function publicAssetUrl(url: string, base = import.meta.env?.BASE_URL ?? "/") {
    if (!/^\/(?:icons|agents|sponsors)\//.test(url)) return url;
    return `${base.replace(/\/$/, "")}${url}`;
}
