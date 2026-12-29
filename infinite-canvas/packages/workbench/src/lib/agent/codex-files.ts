import { blobToDataUrl } from "@workbench/services/image-storage";

export const acceptedFiles = "image/png,image/jpeg,image/webp,.txt,.md,.csv,.json,.xml,.yaml,.yml,.log,.js,.ts,.py,.html,.css";
export const fileHint = "最多 6 个附件，图片共 18 MB，UTF-8 文本共 64 KB。";

export async function readCodexFiles(files: File[], existing: CodexFiles) {
    const images = files.filter(file => /^image\/(png|jpeg|webp)$/.test(file.type));
    const docs = files.filter(file => !images.includes(file));
    const bytes = (items: { size: number }[]) => items.reduce((sum, f) => sum + f.size, 0);
    if (files.length + existing.length > 6 ||
        bytes(images) + bytes(existing.filter(f => "dataUrl" in f)) > 18 * 1024 ** 2 ||
        bytes(docs) + bytes(existing.filter(f => "text" in f)) > 65536) throw Error(fileHint);
    const result: CodexFiles = [];
    for (const file of files) {
        const base = { name: file.name, id: crypto.randomUUID(), size: file.size, type: file.type };
        if (!file.size) throw Error("附件为空或格式不支持。");
        if (images.includes(file)) {
            const bitmap = await createImageBitmap(file);
            const { width, height } = bitmap;
            const scale = Math.min(1, 240 / Math.max(width, height));
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(width * scale));
            canvas.height = Math.max(1, Math.round(height * scale));
            canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            bitmap.close();
            result.push({ ...base, width, height, preview: canvas.toDataURL("image/jpeg", 0.8), dataUrl: await blobToDataUrl(file) });
        } else {
            if (!acceptedFiles.split(",").includes("." + file.name.split(".").pop()?.toLowerCase())) throw Error("附件为空或格式不支持。");
            const text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
            if (text.includes("\0")) throw Error("附件为空或格式不支持。");
            result.push({ ...base, text });
        }
    }
    return result;
}
export type CodexFiles = ({ id: string; name: string; type: string; size: number } & (
    | { text: string }
    | { dataUrl: string; preview: string; width: number; height: number }
))[];
