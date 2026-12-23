import { useEffect, useRef, useState } from "react";

import { PromptCard } from "@workbench/components/prompts/prompt-card";
import type { Prompt } from "@workbench/services/api/prompts";

/** 提示词瀑布流：按顺序轮流放入各列，加载更多时已有卡片不会换位置。 */
export function PromptMasonry({ items, onOpen, onCopy, onSave }: { items: Prompt[]; onOpen: (item: Prompt) => void; onCopy: (item: Prompt) => void; onSave: (item: Prompt) => void }) {
    const container = useRef<HTMLDivElement>(null);
    const [columnCount, setColumnCount] = useState(2);
    useEffect(() => {
        const element = container.current;
        if (!element) return;
        const update = () => setColumnCount(Math.max(1, Math.floor((element.clientWidth + 16) / 296)));
        update();
        const observer = new ResizeObserver(update);
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    const visibleColumns = Math.min(columnCount, Math.max(1, items.length));
    return <div ref={container} className="flex w-full items-start gap-4">
        {Array.from({ length: visibleColumns }, (_, column) => <div key={column} className="flex min-w-0 flex-1 flex-col gap-4">
            {items.filter((_, index) => index % visibleColumns === column).map((item) => <PromptCard key={`${item.sourceId}:${item.id}`} item={item} onOpen={() => onOpen(item)} onCopy={() => onCopy(item)} onSave={() => onSave(item)} />)}
        </div>)}
    </div>;
}
