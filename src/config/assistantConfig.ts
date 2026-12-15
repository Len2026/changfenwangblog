// 博客助手总开关。修改后重启开发服务器，静态站点需要重新构建。
// 也可在当前终端用 BLOG_ASSISTANT_ENABLED=true 临时开启，避免改动写作配置。
export const assistantConfig: { enable: boolean } = {
	enable: false,
};
