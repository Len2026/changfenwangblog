// 仅供 Astro 服务端和构建配置使用。修改后重启开发服务器，静态站需要重新构建。
export const assistantConfig = {
    enable: true,
    articleSummary: false,
    selection: true,
    graph: true,
    retrievalProgress: true,
    debugPanel: false,
};

// 在当前终端单独开启功能，不用改动日常写作配置。
function flag(name: string, fallback: boolean): boolean {
    const override = globalThis.process?.env[`BLOG_ASSISTANT_${name}`];
    return override === undefined ? fallback : override === "true";
}

export const assistantEnabled: boolean = flag(
    "ENABLED",
    assistantConfig.enable,
);
export const assistantFeatures: Omit<typeof assistantConfig, "enable"> = {
    articleSummary:
        assistantEnabled && flag("SUMMARY", assistantConfig.articleSummary),
    selection: assistantEnabled && flag("SELECTION", assistantConfig.selection),
    graph: assistantEnabled && flag("GRAPH", assistantConfig.graph),
    retrievalProgress:
        assistantEnabled && flag("PROGRESS", assistantConfig.retrievalProgress),
    debugPanel: assistantEnabled && flag("DEBUG", assistantConfig.debugPanel),
};
