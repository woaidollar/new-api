import { lazy, Suspense, type ComponentProps } from "react";

const Markdown = lazy(() => import("streamdown").then(({ Streamdown }) => ({ default: Streamdown })));

export function Streamdown(props: ComponentProps<typeof Markdown>) {
  return (
    <Suspense fallback={<div className="whitespace-pre-wrap">{props.children}</div>}>
      <Markdown {...props} />
    </Suspense>
  );
}
