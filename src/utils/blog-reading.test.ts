import assert from "node:assert/strict";
import { test } from "node:test";
import { type ReadingPost, readCatalog } from "./blog-assistant-client";
import {
	filterArchive,
	formatQuestion,
	pageActions,
	relatedPosts,
	seriesPosts,
	topics,
} from "./blog-reading";

function post(id: string, props: Partial<ReadingPost> = {}): ReadingPost {
	return {
		id,
		title: id,
		tags: [],
		category: "",
		description: "摘要",
		heading: "",
		excerpt: "摘要",
		url: `/posts/${id}/`,
		draft: false,
		password: false,
		...props,
	};
}

test("only explicitly public entries and safe slugs become reading cards", async (t) => {
	const items = [
		post("中文/index.md"),
		post("draft", { draft: true }),
		post("locked", { password: true }),
		{ id: "unknown" },
		post("../private"),
		post("a\\b"),
		post("a#anchor"),
	];
	t.mock.method(globalThis, "fetch", async () => Response.json(items));
	assert.deepEqual(
		(await readCatalog()).map((p) => p.url),
		["/posts/%E4%B8%AD%E6%96%87/index/"],
	);
});

test("archive applies category and tag filters together", () => {
	const a = post("a", { category: "笔记", tags: ["LangChain"] });
	const b = post("b", { tags: ["LangChain"] });
	const filters = new URLSearchParams("category=笔记&tag=Python&tag=LangChain");
	assert.deepEqual(filterArchive([a, b], filters), [a]);
	assert.deepEqual(
		filterArchive([a, b], new URLSearchParams("uncategorized=true")),
		[b],
	);
});

test("series order ranks numbered entries first and does not mutate the catalog", () => {
	const posts = [
		post("end", { series: "A" }),
		post("two", { series: "A", seriesOrder: 2 }),
		post("one", { series: "A", seriesOrder: 1 }),
		post("another", { series: "B" }),
	];
	assert.deepEqual(
		seriesPosts(posts, "A").map((p) => p.id),
		["one", "two", "end"],
	);
	assert.equal(posts[0].id, "end");
});

test("the graph de-duplicates topics, and recommendations exclude self and unrelated posts", () => {
	const a = post("a", {
		category: "技术",
		tags: ["技术", "编程"],
		series: "A",
	});
	const b = post("b", { tags: ["编程"] });
	const c = post("c", { series: "A" });
	assert.deepEqual(topics(a), ["A", "技术", "编程"]);
	assert.deepEqual(relatedPosts([a, b, post("other"), c], a), [c, b]);
});

test("page actions require a public body for reading and respect filters", () => {
	const actions = (path: string, reading = false) =>
		pageActions(new URL(path, "https://blog.invalid"), reading);
	assert.ok(!actions("/posts/secret/").includes("/summary"));
	assert.ok(actions("/posts/public/", true).includes("/outline"));
	assert.ok(actions("/archive/?tag=Astro").includes("/tags"));
	assert.ok(actions("/friends/").includes("/friends"));
});

test("a selection works alone or as an explicit part of the question", () => {
	assert.equal(formatQuestion("是什么", "LangGraph"), "LangGraph 是什么");
	assert.equal(formatQuestion("", "LangGraph"), "LangGraph");
	assert.equal(formatQuestion("怎么部署", ""), "怎么部署");
});
