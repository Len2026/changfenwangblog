import type { ReadingPost } from "./blog-assistant-client";

export const commands: Record<string, string> = {
	"/summary": "总结这篇文章",
	"/outline": "文章目录",
	"/section": "当前章节",
	"/related": "相关文章",
	"/latest": "最新文章",
	"/random": "随便看看",
	"/series": "系列学习路线",
	"/graph": "文章关联图",
	"/categories": "分类浏览",
	"/tags": "标签浏览",
	"/friends": "查找友链",
	"/about": "关于博主",
	"/help": "全部指令",
	"/clear": "清空对话",
};

export function pageActions(url: URL, reading: boolean): string[] {
	if (reading) return ["/summary", "/outline", "/related", "/graph"];
	if (url.pathname === "/friends/")
		return ["/friends", "/random", "/latest", "/about"];
	if (url.pathname === "/about/")
		return ["/about", "/latest", "/series", "/categories"];
	if (url.pathname === "/series/")
		return ["/series", "/graph", "/latest", "/random"];
	if (/^\/(?:categories|archive|tags)\//.test(url.pathname)) {
		const tags = url.pathname === "/tags/" || url.searchParams.has("tag");
		return [tags ? "/tags" : "/categories", "/related", "/random", "/series"];
	}
	return ["/latest", "/categories", "/random", "/about"];
}

export function filterArchive(
	posts: ReadingPost[],
	params: URLSearchParams,
): ReadingPost[] {
	const tags = params.getAll("tag");
	const categories = params.getAll("category");
	return posts.filter(
		(p) =>
			(!tags.length || tags.some((t) => p.tags.includes(t))) &&
			(!categories.length || categories.includes(p.category)) &&
			(!params.has("uncategorized") || !p.category),
	);
}

export function relatedPosts(
	posts: ReadingPost[],
	current: ReadingPost,
): ReadingPost[] {
	return posts
		.filter((p) => p.url !== current.url)
		.map((post) => ({
			post,
			score:
				(current.series && current.series === post.series ? 8 : 0) +
				(current.category && current.category === post.category ? 4 : 0) +
				post.tags.filter((t) => current.tags.includes(t)).length * 2,
		}))
		.filter((item) => item.score > 0)
		.sort((a, b) => b.score - a.score)
		.map((item) => item.post);
}

export function seriesPosts(posts: ReadingPost[], name: string): ReadingPost[] {
	return posts
		.filter((p) => p.series === name)
		.sort(
			(a, b) =>
				(a.seriesOrder ?? Number.POSITIVE_INFINITY) -
				(b.seriesOrder ?? Number.POSITIVE_INFINITY),
		);
}

export function topics(post: ReadingPost): string[] {
	return Array.from(
		new Set(
			[post.series, post.category, ...post.tags].filter(
				(s): s is string => !!s,
			),
		),
	);
}

export function formatQuestion(question: string, selection: string): string {
	if (!selection) return question;
	if (!question) return selection;
	return `${selection} ${question}`;
}
