// 博客助手总开关。修改后重启开发服务器，静态站点需要重新构建。
// 也可在当前终端用 BLOG_ASSISTANT_ENABLED=true 临时开启，避免改动写作配置。
export const assistantConfig: { enable: boolean } = {
	enable: false,
};

// 仅供 Astro 配置及服务端页面直接导入。开发与构建共用相同判断。
const override = globalThis.process?.env.BLOG_ASSISTANT_ENABLED;
export const assistantEnabled: boolean =
	override === undefined ? assistantConfig.enable : override === "true";
