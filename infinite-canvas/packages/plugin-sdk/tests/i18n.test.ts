import assert from "node:assert/strict";
import { test } from "node:test";
import { canvasTranslate, normalizeCanvasLanguage, setCanvasLanguage } from "../src/i18n";

test("maps Chinese variants and defaults other languages to English", () => {
    for (const language of ["zhCN", "zh-CN", "zh-Hans", "zh-SG", "zh"]) {
        assert.equal(normalizeCanvasLanguage(language), "zh-CN");
    }
    for (const language of ["zhTW", "zh-TW", "zh-HK", "zh-Hant", "zh-MO"]) {
        assert.equal(normalizeCanvasLanguage(language), "zh-TW");
    }
    for (const language of ["en", "fr", "ja", "", undefined]) {
        assert.equal(normalizeCanvasLanguage(language), "en");
    }
});

test("updates built-in messages and notifies subscribers when the language changes", () => {
    const documentDescriptor = Object.getOwnPropertyDescriptor(globalThis, "document");
    const documentStub = Object.assign(new EventTarget(), { documentElement: { lang: "zh-CN" } });
    Object.defineProperty(globalThis, "document", { configurable: true, value: documentStub });
    try {
        let changes = 0;
        documentStub.addEventListener("infinite-canvas:language", () => changes++);
        assert.equal(canvasTranslate("保存"), "保存");
        setCanvasLanguage("zh-TW");
        assert.equal(canvasTranslate("保存"), "儲存");
        assert.equal(canvasTranslate("画布"), "畫布");
        setCanvasLanguage("fr");
        assert.equal(canvasTranslate("保存"), "Save");
        assert.equal(canvasTranslate("删除{0}", ["example"]), "Delete example");
        setCanvasLanguage("en");
        assert.equal(changes, 2);
        assert.equal(canvasTranslate("User-authored text"), "User-authored text");
    } finally {
        if (documentDescriptor) Object.defineProperty(globalThis, "document", documentDescriptor);
        else Reflect.deleteProperty(globalThis, "document");
    }
});
