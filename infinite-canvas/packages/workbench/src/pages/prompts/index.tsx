import { canvasTranslate, useCanvasLocale } from "@infinite-canvas/plugin-sdk/i18n";
import { type UIEvent, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { FolderOpen, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { Button } from "@infinite-canvas/plugin-sdk/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@infinite-canvas/plugin-sdk/ui/select";

import { PromptMasonry } from "@workbench/components/prompts/prompt-masonry";
import { PromptSearch } from "@workbench/components/prompts/prompt-list-controls";
import { ListEmpty } from "@workbench/components/ui/list-empty";
import { FadeContent, Skeleton } from "@workbench/components/ui/react-bits";
import { usePromptList } from "@workbench/components/prompts/use-prompt-list";
import { PromptDetailDialog } from "@workbench/components/prompts/prompt-detail-dialog";
import { useCopyText } from "@workbench/hooks/use-copy-text";
import { workbenchMessageOptions } from "@workbench/components/ui/sonner";
import { ALL_PROMPTS_OPTION, type Prompt } from "@workbench/services/api/prompts";
import { savePromptAssets } from "@workbench/services/prompt-assets";
import { useThemeStore } from "@workbench/stores/use-theme-store";

export default function PromptsPage() {
    const language = useCanvasLocale();
    const [initialAssetLanguage] = useState(language);
    const assetFrame = useRef<HTMLIFrameElement>(null);
    const sendAssetLanguage = () => assetFrame.current?.contentWindow?.postMessage({ type: "newapi:canvas-language", language }, window.location.origin);
    const embedded = useThemeStore((state) => state.hostTheme !== null);
    const theme = useThemeStore((state) => state.hostTheme ?? state.theme);
    const [assetsOpen, setAssetsOpen] = useState(false);
    useEffect(() => { if (assetsOpen) sendAssetLanguage(); }, [assetsOpen, language]);
    const [titleKeyword, setTitleKeyword] = useState("");
    const [selectedCategory, setSelectedCategory] = useState(ALL_PROMPTS_OPTION);
    const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
    const copyText = useCopyText();
    const { query, items: promptItems, categories: promptCategoryOptions, total: totalPrompts } = usePromptList({ keyword: titleKeyword, tags: [], category: selectedCategory });

    useEffect(() => {
        if (query.isError) {
            console.error("[提示词] 读取列表失败", query.error);
            toast.error(canvasTranslate("获取提示词失败"), workbenchMessageOptions.error);
        }
    }, [query.error, query.isError]);

    const savePromptAsset = async (item: Prompt) => {
        try {
            const result = await savePromptAssets(item);
            if (result.imageFailed) toast.warning(canvasTranslate("文本已加入，封面图片暂时无法保存。"), workbenchMessageOptions.warning);
            else toast.success(canvasTranslate("已加入我的资产"), workbenchMessageOptions.success);
        } catch (error) {
            console.error("[提示词] 加入资产失败", error);
            toast.error(canvasTranslate("暂时无法保存素材，请重试。"), workbenchMessageOptions.error);
        }
    };

    const handleListScroll = (event: UIEvent<HTMLDivElement>) => {
        const target = event.currentTarget;
        if (query.hasNextPage && !query.isFetchingNextPage && target.scrollTop + target.clientHeight >= target.scrollHeight - 160) void query.fetchNextPage();
    };

    const filters = (
        <div className="prompt-filters grid min-w-0 grid-cols-[minmax(0,14rem)_minmax(0,14rem)] items-center gap-3">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger aria-label={canvasTranslate("分类")} className="h-10 min-w-0 w-full rounded-md data-[size=default]:h-10 [&_[data-slot=select-value]]:min-w-0 [&_[data-slot=select-value]]:truncate"><SelectValue placeholder={canvasTranslate("分类")} /></SelectTrigger>
                <SelectContent>
                    {promptCategoryOptions.map((option) => <SelectItem key={option} value={option}>{option === ALL_PROMPTS_OPTION ? canvasTranslate("全部分类") : option}</SelectItem>)}
                </SelectContent>
            </Select>
            <div className="min-w-0 [&_.prompt-search]:rounded-md [&_input]:min-w-0">
                <PromptSearch value={titleKeyword} onChange={setTitleKeyword} placeholder={canvasTranslate("搜索标题、内容或标签")} />
            </div>
        </div>
    );

    return (
        <div className={`flex h-full flex-col overflow-hidden bg-background text-stone-800 dark:text-stone-100 ${embedded ? "p-4 sm:p-6" : ""}`}>
            <div className={embedded ? "flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-card dark:bg-transparent" : "flex min-h-0 flex-1 flex-col"}>
                {embedded && <header className="space-y-4 border-b border-border px-4 py-4 sm:px-6 dark:rounded-t-[11px] dark:bg-card" style={{ fontFamily: window.parent.getComputedStyle(window.parent.document.body).fontFamily }}>
                    <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                            <h1 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">{canvasTranslate("提示词中心")}</h1>
                            <p className="text-xs text-muted-foreground">{canvasTranslate("当前共 {{count}} 条提示词").replace("{{count}}", String(totalPrompts))}</p>
                        </div>
                        <Dialog.Root open={assetsOpen} onOpenChange={setAssetsOpen}>
                            <Dialog.Trigger asChild>
                                <Button className="prompt-assets-button"><FolderOpen className="size-4" />{canvasTranslate("我的资产")}</Button>
                            </Dialog.Trigger>
                            <Dialog.Portal>
                                <Dialog.Overlay className="fixed inset-0 z-[1100] bg-black/45" />
                                <Dialog.Content aria-describedby={undefined} className="workbench-dialog fixed top-1/2 left-1/2 z-[1100] flex h-[min(85vh,850px)] w-[calc(100%_-_2rem)] max-w-[1200px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-border bg-background text-foreground outline-none">
                                    <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3">
                                        <Dialog.Title className="text-base font-semibold">{canvasTranslate("我的资产")}</Dialog.Title>
                                        <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label={canvasTranslate("关闭")}><X className="size-4" /></Button></Dialog.Close>
                                    </div>
                                    <iframe ref={assetFrame} onLoad={sendAssetLanguage} title={canvasTranslate("我的资产")} data-newapi-canvas-frame data-newapi-asset-frame
                                        src={`/infinite-canvas/assets?${new URLSearchParams({ hostTheme: theme, hostLanguage: initialAssetLanguage })}`}
                                        className="min-h-0 w-full flex-1 border-0" />
                                </Dialog.Content>
                            </Dialog.Portal>
                        </Dialog.Root>
                    </div>
                    {filters}
                </header>}
                <main className={`min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 ${embedded ? "" : "bg-background lg:py-8"}`} onScroll={handleListScroll}>
                    <div className={embedded ? "w-full" : "mx-auto max-w-7xl"}>
                        {!embedded && <FadeContent y={6} duration={0.22} className="text-center">
                            <h1 className="text-2xl font-semibold text-stone-950 dark:text-stone-100">{canvasTranslate("提示词中心")}</h1>
                            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{canvasTranslate("当前共 {{count}} 条提示词").replace("{{count}}", String(totalPrompts))}</p>
                        </FadeContent>}
                        <div className={embedded ? "min-w-0" : "mt-6 min-w-0"}>
                            {!embedded && filters}
                            <section className="min-w-0">
                                {query.isLoading ? <div role="status" aria-label={canvasTranslate("正在加载提示词")} className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                                    {(["aspect-[3/4]", "aspect-square", "aspect-[4/5]", "aspect-[3/4]", "aspect-[4/5]", "aspect-[3/4]", "aspect-square", "aspect-[4/5]"] as const).map((ratio, index) => (
                                        <Skeleton key={index} className={`${ratio} w-full rounded-xl`} />
                                    ))}
                                </div> : <div className="mt-5">
                                    <PromptMasonry items={promptItems} onOpen={setSelectedPrompt} onCopy={(item) => copyText(item.prompt, canvasTranslate("提示词已复制"))} onSave={(item) => void savePromptAsset(item)} />
                                    {!promptItems.length && <ListEmpty className="py-16" text={canvasTranslate("没有找到匹配的提示词")} />}
                                </div>}
                                <div className="mt-6 text-center text-xs text-stone-500 dark:text-stone-400">{query.isFetchingNextPage ? canvasTranslate("加载中...") : query.hasNextPage ? canvasTranslate("继续向下滚动加载更多") : promptItems.length > 0 ? canvasTranslate("已经到底了") : null}</div>
                            </section>
                        </div>
                    </div>
                </main>
            </div>

            <PromptDetailDialog prompt={selectedPrompt} onClose={() => setSelectedPrompt(null)} onCopy={(prompt) => copyText(prompt, canvasTranslate("提示词已复制"))} onSaveAsset={savePromptAsset} />
        </div>
    );
}

