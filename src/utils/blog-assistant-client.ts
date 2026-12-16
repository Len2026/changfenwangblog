export interface Citation {
	title: string;
	url: string;
	heading: string;
	excerpt: string;
	tags?: string[];
	parents?: string[];
	kind?: string;
	language?: string;
}

export interface BlogAnswer {
	answer: string;
	kind: string;
	mode: "search" | "mock" | "ai" | "fallback" | "catalog";
	sources: Citation[];
	suggestion?: string | null;
	confidence?: "high" | "related" | "none";
}

export const selectionTasks = {
	explain: "解释选文",
	summary: "概括",
	translate: "翻译",
	example: "找例子",
	keywords: "关键词",
	code: "解释代码",
	comments: "添加注释",
	function: "分析函数",
} as const;
export type SelectionTask = keyof typeof selectionTasks;
export interface ProgressFrame {
	type: "progress";
	stage: string;
	label: string;
}

export interface BlogQuestion {
	question: string;
	path: string;
	context: string[];
	earlier?: string[];
	action?: SelectionTask;
	selection?: string;
	progress?: boolean;
}

export interface PostMeta {
	cover?: string;
	series?: string;
	seriesOrder?: number;
	publishedDate?: string;
	id: string;
	title: string;
	description: string;
	tags: string[];
	category: string;
	password: boolean;
	draft: boolean;
}

export class ChatError extends Error {}

// Only permit public, same-site destinations. Never turn model text into HTML.
function validate(value: BlogAnswer): BlogAnswer {
	if (
		typeof value?.answer !== "string" ||
		!value.answer.trim() ||
		(value.suggestion != null && typeof value.suggestion !== "string") ||
		!Array.isArray(value.sources) ||
		value.sources.length > 8 ||
		!["search", "mock", "ai", "fallback", "catalog"].includes(value.mode) ||
		value.answer.length > 32000
	)
		throw new Error();
	for (const source of value.sources) {
		const link = new URL(source.url, location.origin);
		if (
			link.origin !== location.origin ||
			!/^\/(?:posts\/.+|about\/)$/.test(link.pathname) ||
			!source.url.startsWith("/") ||
			/^\/[/\\]/.test(source.url) ||
			/%(?![0-9a-f]{2})/i.test(source.url) ||
			link.search ||
			typeof source.title !== "string" ||
			typeof source.heading !== "string" ||
			typeof source.excerpt !== "string" ||
			(source.parents !== undefined &&
				(!Array.isArray(source.parents) ||
					!source.parents.every((p) => typeof p === "string"))) ||
			(source.tags !== undefined &&
				(!Array.isArray(source.tags) ||
					!source.tags.every((t) => typeof t === "string")))
		)
			throw new Error();
	}
	return value;
}

// A frame can span multiple network chunks, even in the middle of a Chinese character.
async function readReply(
	response: Response,
	onDelta: (text: string) => void,
	onProgress?: (frame: ProgressFrame) => void,
): Promise<BlogAnswer> {
	if (!response.headers.get("content-type")?.includes("application/x-ndjson")) {
		return validate(await response.json());
	}
	if (!response.body) throw new Error();
	const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
	let buffer = "";
	let partial = "";
	try {
		while (true) {
			const { value, done } = await reader.read();
			buffer += done ? "\n" : value;
			const lines = buffer.split("\n");
			buffer = lines.pop() ?? "";
			for (const line of lines) {
				if (!line.trim()) continue;
				const frame = JSON.parse(line);
				if (frame.type === "done") return validate(frame.result);
				if (frame.type === "progress") {
					if (
						typeof frame.stage !== "string" ||
						typeof frame.label !== "string" ||
						frame.label.length > 160
					)
						throw new Error();
					onProgress?.(frame);
					continue;
				}
				if (frame.type !== "delta" || typeof frame.text !== "string")
					throw new Error();
				partial += frame.text;
				if (partial.length > 32000) throw new Error();
				onDelta(partial);
			}
			if (done) throw new Error();
		}
	} finally {
		await reader.cancel().catch(() => {});
	}
}

export function keywords(text: string): Set<string> {
	const tokens = new Set<string>();
	for (const word of text
		.normalize("NFKC")
		.toLowerCase()
		.match(/[a-z0-9]{2,}|[\u4e00-\u9fff]{2,}/g) ?? []) {
		if (/^[a-z0-9]/.test(word)) tokens.add(word);
		else
			for (let i = 1; i < word.length; i++)
				tokens.add(word.slice(i - 1, i + 1));
	}
	return tokens;
}

export interface ReadingPost extends PostMeta, Omit<Citation, "tags"> {}

export async function readCatalog(
	signal?: AbortSignal,
): Promise<ReadingPost[]> {
	const response = await fetch("/api/allPostMeta.json", { signal });
	if (!response.ok) throw new Error("目录不可用");
	const rows: PostMeta[] = await response.json();
	return rows
		.filter((row) => row.draft === false && row.password === false)
		.flatMap((row) => {
			const parts = row.id.replace(/\.(mdx?|markdown)$/i, "").split("/");
			if (
				parts.some(
					(part) =>
						!part || part === "." || part === ".." || /[\\?#]/.test(part),
				)
			)
				return [];
			return [
				{
					...row,
					heading: "",
					excerpt: row.description,
					url: `/posts/${parts.map(encodeURIComponent).join("/")}/`,
				},
			];
		});
}

// Static deployments can still use the calendar's public metadata. The question
// stays in this tab and is never sent as part of the directory request.
async function catalog(
	request: BlogQuestion,
	signal: AbortSignal,
): Promise<BlogAnswer> {
	const posts = await readCatalog(signal);
	const sources: Citation[] = posts;
	const text = request.question;
	const reply = (
		answer: string,
		selected: Citation[],
		kind = "recommend",
	): BlogAnswer =>
		validate({ answer, sources: selected.slice(0, 3), mode: "catalog", kind });
	const ordinal = text.match(/第([一二三123])篇/);
	if (/上上轮|上上次|之前那篇|最开始那篇/.test(text)) {
		const path = text.includes("最开始")
			? request.earlier?.at(-1)
			: request.earlier?.[0];
		const item = sources.find((s) => s.url === path?.split("#")[0]);
		return item
			? reply(item.excerpt || "请打开原文阅读。", [item], "summary")
			: reply("没有可用的更早引用。", [], "missing");
	}
	if (ordinal || /总结|摘要|概括|这篇|本文/.test(text)) {
		const path = ordinal
			? request.context["一二三123".indexOf(ordinal[1]) % 3]
			: request.path === "/"
				? request.context[0]
				: request.path;
		const item = sources.find((source) => source.url === path?.split("#")[0]);
		return item
			? reply(
					item.excerpt || "这篇文章没有摘要，可以打开原文阅读。",
					[item],
					"summary",
				)
			: reply("当前文章不在公开目录里。可以看看这些文章。", sources, "missing");
	}
	if (/博主|关于我|你是谁|作者|项目/.test(text)) {
		return reply("可以从「关于我」了解博主和项目。", [
			{ url: "/about/", title: "关于我", heading: "", excerpt: "" },
		]);
	}
	if (!posts.length) return reply("博客暂时还没有公开文章。", [], "empty");
	const query = keywords(
		text.replace(
			/博客|文章|介绍|一下|怎么|什么|关于|推荐|几篇|相关|哪些|可以|最新|是做|想看|一篇/g,
			" ",
		),
	);
	const required = [...query].filter((word) => /^[a-z0-9]/.test(word));
	const matches = posts
		.map((row, index) => {
			const labels = [row.title, row.category, ...row.tags].join(" ");
			const topics = keywords(labels);
			if (/开发|编程|建站|软件|运维|算法|前端|后端/.test(labels)) {
				topics.add("技术");
			}
			const description = keywords(row.description);
			let score = 0;
			for (const word of query) {
				if (topics.has(word)) score += 3;
				else if (word !== "技术" && description.has(word)) score++;
			}
			if (
				required.some((word) => !topics.has(word) && !description.has(word))
			) {
				score = 0;
			}
			return { source: sources[index], score };
		})
		.filter((item) => item.score > 0)
		.sort((a, b) => b.score - a.score);
	if (matches.length)
		return reply(
			"以下文章的标题、标签或摘要里有相关内容。",
			matches.map((m) => m.source),
		);
	return reply(
		query.size
			? "没找到匹配的文章。可以换个关键词，或看看最近的文章。"
			: "这是最近发布的文章。",
		sources,
		query.size ? "empty" : "recommend",
	);
}

export async function askBlog(
	api: string,
	request: BlogQuestion,
	signal: AbortSignal,
	onDelta: (text: string) => void,
	onProgress?: (frame: ProgressFrame) => void,
): Promise<BlogAnswer> {
	if (api) {
		try {
			const response = await fetch(`${api}/chat`, {
				method: "POST",
				signal,
				credentials: "omit",
				referrerPolicy: "no-referrer",
				headers: {
					"Content-Type": "application/json",
					Accept: "application/x-ndjson",
				},
				body: JSON.stringify(request),
			});
			if (response.status === 429) {
				const wait = Number(response.headers.get("Retry-After"));
				throw new ChatError(
					wait > 0
						? `提问有点频繁，请在 ${wait} 秒后重试。`
						: "提问有点频繁，请稍后再试。",
				);
			}
			if (response.status === 422)
				throw new ChatError("提问内容无效，请修改后重试。");
			if (response.ok) return await readReply(response, onDelta, onProgress);
		} catch (error) {
			if (signal.aborted || error instanceof ChatError) throw error;
		}
	}
	if (request.action)
		throw new ChatError("选文处理暂不可用，可以先搜索相关内容。");
	return catalog(request, signal);
}
