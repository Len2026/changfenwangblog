import assert from "node:assert/strict";
import { after, test } from "node:test";
import { askBlog, type BlogQuestion, ChatError } from "./blog-assistant-client";

const api = "https://assistant.invalid";
const question: BlogQuestion = {
	question: "LangGraph",
	path: "/",
	context: [],
};
const citation = {
	title: "学习笔记",
	heading: "流程",
	url: "/posts/test/#flow",
	excerpt: "正文",
};
const result = {
	answer: "管流程",
	kind: "quote",
	mode: "search",
	sources: [citation],
};
const posts = [
	{
		id: "test",
		title: "学习笔记",
		tags: ["LangGraph"],
		category: "应用",
		description: "公开摘要",
		password: false,
		draft: false,
	},
	{
		id: "private",
		title: "私密",
		tags: ["LangGraph"],
		description: "隐私",
		password: true,
		draft: false,
	},
	{
		id: "draft",
		title: "草稿",
		tags: ["LangGraph"],
		description: "草稿",
		password: false,
		draft: true,
	},
];
const origin = Object.getOwnPropertyDescriptor(globalThis, "location");
Object.defineProperty(globalThis, "location", {
	value: { origin: "https://blog.invalid" },
	configurable: true,
});
after(() => {
	if (origin) Object.defineProperty(globalThis, "location", origin);
	else Reflect.deleteProperty(globalThis, "location");
});

function stream(text: string): Response {
	const bytes = new TextEncoder().encode(text);
	return new Response(
		new ReadableStream({
			start(controller) {
				// Split every code point and every line across packets.
				for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
				controller.close();
			},
		}),
		{ headers: { "Content-Type": "application/x-ndjson" } },
	);
}

test("reads fragmented Chinese output and replaces it with the final local answer", async (t) => {
	t.mock.method(globalThis, "fetch", async () =>
		stream(
			[
				JSON.stringify({ type: "delta", text: "前" }),
				JSON.stringify({ type: "delta", text: "缀" }),
				JSON.stringify({ type: "done", result }),
			].join("\n"),
		),
	);
	const partial: string[] = [];
	const answer = await askBlog(
		api,
		question,
		new AbortController().signal,
		(text) => partial.push(text),
	);
	assert.deepEqual(partial, ["前", "前缀"]);
	assert.deepEqual(answer, result);
});

test("an unavailable service, unsafe citation or incomplete stream falls back to the public catalog", async (t) => {
	const unsafe = { ...citation, url: "https://outside.invalid/" };
	const replies = [
		new Response(null, { status: 503 }),
		Response.json({ ...result, sources: [unsafe] }),
		stream('{"type":"delta","text":"截断"}'),
	];
	t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
		if (url === `${api}/chat`) return replies.shift();
		assert.equal(url, "/api/allPostMeta.json");
		assert.equal(init.body, undefined);
		return Response.json(posts);
	});
	for (let i = 0; i < 3; i++) {
		const answer = await askBlog(
			api,
			question,
			new AbortController().signal,
			() => {},
		);
		assert.equal(answer.mode, "catalog");
		assert.deepEqual(
			answer.sources.map((s) => s.url),
			["/posts/test/"],
		);
	}
});

test("recommendations prioritize categories and require explicit product names", async (t) => {
	t.mock.method(globalThis, "fetch", async () =>
		Response.json([
			{ ...posts[0], category: "应用开发" },
			{
				...posts[0],
				id: "food",
				title: "肠粉",
				category: "生活",
				tags: [],
				description: "今天不聊技术",
			},
		]),
	);
	const read = (text: string) =>
		askBlog(
			"",
			{ ...question, question: text },
			new AbortController().signal,
			() => {},
		);
	const tech = await read("推荐技术文章");
	assert.deepEqual(
		tech.sources.map((s) => s.url),
		["/posts/test/"],
	);
	assert.equal((await read("推荐 Kubernetes 技术文章")).kind, "empty");
});

test("static follow-ups only use indexed sources", async (t) => {
	t.mock.method(globalThis, "fetch", async () => Response.json(posts));
	const read = (context: string[]) =>
		askBlog(
			"",
			{ ...question, question: "第一篇讲什么？", context },
			new AbortController().signal,
			() => {},
		);
	assert.equal((await read(["/posts/test/#flow"])).answer, "公开摘要");
	assert.equal((await read(["/posts/private/"])).kind, "missing");
});

test("a rate limit remains visible instead of silently issuing another request", async (t) => {
	const fetch = t.mock.method(
		globalThis,
		"fetch",
		async () =>
			new Response(null, { status: 429, headers: { "Retry-After": "12" } }),
	);
	await assert.rejects(
		askBlog(api, question, new AbortController().signal, () => {}),
		(error: unknown) =>
			error instanceof ChatError && error.message.includes("12"),
	);
	assert.equal(fetch.mock.callCount(), 1);
});

test("cancellation does not trigger a second request", async (t) => {
	const controller = new AbortController();
	const fetch = t.mock.method(globalThis, "fetch", async () => {
		controller.abort();
		throw controller.signal.reason;
	});
	await assert.rejects(
		askBlog(api, question, controller.signal, () => {}),
		{ name: "AbortError" },
	);
	assert.equal(fetch.mock.callCount(), 1);
});

test("progress is separate from partial text and the authoritative final answer", async (t) => {
	const frames = [
		{ type: "progress", stage: "index", label: "已加载文章" },
		{ type: "delta", text: "临时输出" },
		{ type: "progress", stage: "verified", label: "引用编号已核对" },
		{ type: "done", result: { ...result, mode: "mock", answer: "原文 [1]" } },
	];
	t.mock.method(globalThis, "fetch", async () =>
		stream(frames.map((f) => JSON.stringify(f)).join("\n")),
	);
	const steps: string[] = [];
	const parts: string[] = [];
	const answer = await askBlog(
		api,
		{ ...question, progress: true },
		new AbortController().signal,
		(text) => parts.push(text),
		(frame) => steps.push(frame.stage),
	);
	assert.deepEqual(parts, ["临时输出"]);
	assert.deepEqual(steps, ["index", "verified"]);
	assert.equal(answer.mode, "mock");
	assert.equal(answer.answer, "原文 [1]");
});

test("a failed selection action never submits the text to a second endpoint", async (t) => {
	const fetch = t.mock.method(
		globalThis,
		"fetch",
		async () => new Response(null, { status: 503 }),
	);
	await assert.rejects(
		askBlog(
			api,
			{ ...question, selection: "选文", action: "translate" },
			new AbortController().signal,
			() => {},
		),
		ChatError,
	);
	assert.equal(fetch.mock.callCount(), 1);
});
