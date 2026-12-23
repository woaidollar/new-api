import assert from "node:assert/strict";
import test from "node:test";

import { publicAssetUrl } from "../src/lib/public-asset";

test("bundled icons respect the deployment base", () => {
    assert.equal(publicAssetUrl("/icons/claude.svg", "/infinite-canvas/"), "/infinite-canvas/icons/claude.svg");
    assert.equal(publicAssetUrl("/icons/openai.svg", "/"), "/icons/openai.svg");
    assert.equal(publicAssetUrl("/agents/claude-color.svg", "/canvas"), "/canvas/agents/claude-color.svg");
});

test("custom logos are left unchanged", () => {
    for (const url of ["data:image/png;base64,AA", "https://example.com/icon.svg", "/custom/logo.svg"]) {
        assert.equal(publicAssetUrl(url, "/infinite-canvas/"), url);
    }
});
