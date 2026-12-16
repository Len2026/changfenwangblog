import type {
	BlogAnswer,
	Citation,
	ReadingPost,
} from "./blog-assistant-client";
import { keywords } from "./blog-assistant-client";
import {
	articleLink,
	currentSection,
	headingText,
	outline,
} from "./blog-assistant-window";
import {
	commands,
	filterArchive,
	relatedPosts,
	seriesPosts,
	topics,
} from "./blog-reading";

export function node<K extends keyof HTMLElementTagNameMap>(
	tag: K,
	cls = "",
	text = "",
): HTMLElementTagNameMap[K] {
	const item = document.createElement(tag);
	item.className = cls;
	item.textContent = text;
	return item;
}

export function action(label: string, run: () => void): HTMLButtonElement {
	const button = node("button", "chip", label);
	button.type = "button";
	button.onclick = run;
	return button;
}

function copy(label: string, text: string) {
	const button = action(label, async () => {
		try {
			await navigator.clipboard.writeText(text);
			button.textContent = "已复制";
		} catch {
			button.textContent = "请手动复制";
		}
		window.setTimeout(() => {
			button.textContent = label;
		}, 1400);
	});
	return button;
}

function marked(text: string, query: string): DocumentFragment {
	const frag = document.createDocumentFragment();
	const words = [...keywords(query)]
		.filter(
			(w) =>
				![
					"什么",
					"怎么",
					"一下",
					"介绍",
					"这篇",
					"文章",
					"博客",
					"推荐",
					"相关",
					"哪些",
				].includes(w),
		)
		.sort((a, b) => b.length - a.length);
	// keywords() emits only alphanumerics or Chinese bigrams. Never parse HTML from a response.
	if (!words.length) {
		frag.append(text);
		return frag;
	}
	const split = new RegExp(`(${words.slice(0, 35).join("|")})`, "gi");
	text.split(split).forEach((s, i) => {
		frag.append(i % 2 ? node("mark", "", s) : s);
	});
	return frag;
}

function sourceCard(
	source: Citation,
	index: number,
	post: ReadingPost | undefined,
	question: string,
) {
	const card = node("article", "source-card");
	const link = node("a", "source-heading");
	link.href = source.url;
	link.append(
		node("span", "source-number", String(index + 1).padStart(2, "0")),
	);
	const text = node("span", "source-label");
	text.append(marked(source.heading || source.title, question));
	if (source.heading)
		text.append(
			node(
				"small",
				"",
				[...new Set([source.title, ...(source.parents ?? [])])].join(" › "),
			),
		);
	link.append(text);
	if (
		post?.cover?.startsWith("/") &&
		new URL(post.cover, location.origin).origin === location.origin
	) {
		const pic = node("img");
		pic.loading = "lazy";
		pic.alt = "";
		pic.src = post.cover;
		pic.onerror = () => pic.remove();
		link.append(pic);
	}
	const caption = node("div", "source-tags");
	caption.textContent = [
		post?.publishedDate,
		...(post?.tags ?? source.tags ?? []).slice(0, 3).map((t) => `#${t}`),
	]
		.filter(Boolean)
		.join("  ");
	card.append(link);
	if (caption.textContent) card.append(caption);
	const links = node("div", "card-actions");
	if (source.excerpt) {
		const detail = node("div", "source-excerpt");
		detail.append(marked(source.excerpt, question));
		detail.hidden = true;
		const toggle = action("查看上下文", () => {
			detail.hidden = !detail.hidden;
			toggle.textContent = detail.hidden ? "查看上下文" : "收起原文";
			toggle.setAttribute("aria-expanded", String(!detail.hidden));
		});
		toggle.setAttribute("aria-expanded", "false");
		card.append(detail);
		links.append(
			toggle,
			copy("复制引用", [source.excerpt, source.title, link.href].join("\n")),
		);
	}
	const visit = node("a", "visit", "阅读原文 ↗");
	visit.href = source.url;
	links.append(visit);
	card.append(links);
	return card;
}

export type ReadingAnswer = Omit<BlogAnswer, "mode"> & {
	mode: BlogAnswer["mode"] | "reading";
	extra?: HTMLElement;
};

export function renderAnswer(
	reply: HTMLElement,
	data: ReadingAnswer,
	posts: ReadingPost[],
	question: string,
	api: string,
): void {
	const labels: Record<string, string> = {
		quote: "站内摘录",
		selection: "选文摘录",
		summary: "文章摘要",
		detail: "原文详情",
		empty: "未找到答案",
		missing: "未收录",
		mention: "相关段落",
		correction: "拼写建议",
		reading: "阅读助手",
		recommend: "站内推荐",
	};
	const header = node("div", "reply-title");
	const label =
		data.mode === "ai"
			? "AI 回答"
			: data.mode === "mock"
				? "模拟回答 · 基于原文"
				: labels[data.kind] || "站内推荐";
	header.append(node("strong", "", label));
	const refs = data.sources.map(
		(s, i) =>
			"[" +
			(i + 1) +
			"] " +
			s.title +
			" " +
			new URL(s.url, location.origin).href,
	);
	if (data.mode !== "reading") {
		const button = copy("复制", [data.answer, ...refs].join("\n"));
		button.setAttribute("aria-label", "复制回答和引用");
		header.append(button);
	}
	reply.className = "reply";
	reply.replaceChildren(header);
	if (data.mode === "fallback" || (api && data.mode === "catalog")) {
		reply.append(
			node(
				"div",
				"mode-note",
				data.mode === "fallback"
					? "生成失败或引用无效，已切回站内原文。"
					: "全文服务暂时不可用，已切换到文章目录。",
			),
		);
	}
	const body = node("div", "answer-text");
	if (data.mode === "mock" || data.mode === "ai") {
		body.textContent = data.answer;
		void import("./blog-assistant-markdown")
			.then(({ renderMarkdown }) => {
				if (body.isConnected) renderMarkdown(body, data.answer, data.sources);
			})
			.catch(() => {
				body.textContent = data.answer;
			});
	} else body.append(marked(data.answer, question));
	reply.append(body);
	if (data.extra) reply.append(data.extra);
	data.sources.forEach((source, index) => {
		const post = posts.find((p) => p.url === source.url.split("#")[0]);
		reply.append(sourceCard(source, index, post, question));
	});
}

function graph(post: ReadingPost, posts: ReadingPost[]) {
	const panel = node("div", "graph-panel");
	const picker = node("select");
	picker.setAttribute("aria-label", "选择关联图文章");
	for (const p of posts) {
		const option = node("option", "", p.title);
		option.value = p.url;
		picker.append(option);
	}
	picker.value = post.url;
	const map = node("div", "graph");
	const matches = node("div", "reading-list");
	function draw(center: ReadingPost) {
		map.replaceChildren();
		matches.replaceChildren();
		const all = topics(center);
		if (!all.length) {
			map.append("这篇文章还没有标签或分类。");
			return;
		}
		const hub = node("a", "graph-hub");
		hub.title = center.title;
		hub.append(node("span", "", center.title));
		hub.href = center.url;
		map.append(hub);
		const spokes = document.createElementNS(
			"http://www.w3.org/2000/svg",
			"svg",
		);
		spokes.setAttribute("aria-hidden", "true");
		map.prepend(spokes);
		const labels = all.slice(0, 8);
		for (const [i, tag] of labels.entries()) {
			const a = (i * 2 * Math.PI) / labels.length - Math.PI / 2;
			const x = `${50 + 34 * Math.cos(a)}%`;
			const y = `${50 + 39 * Math.sin(a)}%`;
			const line = document.createElementNS(spokes.namespaceURI, "line");
			line.setAttribute("x1", "50%");
			line.setAttribute("y1", "50%");
			line.setAttribute("x2", x);
			line.setAttribute("y2", y);
			spokes.append(line);
			const entry = action(tag, () => {
				for (const b of map.querySelectorAll("button"))
					b.setAttribute("aria-pressed", String(b === entry));
				matches.replaceChildren(node("strong", "", `与「${tag}」关联的文章`));
				for (const p of posts.filter((p) => topics(p).includes(tag))) {
					const link = node("a", "", p.title);
					link.href = p.url;
					matches.append(link);
				}
			});
			entry.title = tag;
			entry.style.left = x;
			entry.style.top = y;
			map.append(entry);
		}
	}
	picker.onchange = () =>
		draw(posts.find((p) => p.url === picker.value) ?? post);
	draw(post);
	panel.append(picker, map, matches);
	return panel;
}

function friends(filter: string) {
	const list = node("div", "reading-list");
	const search = node("input");
	search.placeholder = "搜索友链名称、简介或标签";
	search.setAttribute("aria-label", search.placeholder);
	search.value = filter;
	const results = node("div", "reading-list");
	const cards =
		document.querySelectorAll<HTMLAnchorElement>("main a.friend-card");
	function update() {
		results.replaceChildren();
		for (const card of cards) {
			if (!["https:", "http:"].includes(card.protocol)) continue;
			const title =
				card.querySelector(".font-bold")?.textContent?.trim() || card.hostname;
			const desc = card.querySelector("[title]")?.getAttribute("title") || "";
			if (
				![title, desc, card.dataset.tags, card.hostname]
					.join(" ")
					.toLowerCase()
					.includes(search.value.trim().toLowerCase())
			)
				continue;
			const link = node("a", "", `${title} ↗`);
			link.append(node("small", "", desc));
			link.href = card.href;
			link.target = "_blank";
			link.rel = "noopener noreferrer";
			results.append(link);
		}
		if (!results.childElementCount)
			results.append("没有匹配的友链，试试其他关键词。");
	}
	search.oninput = update;
	update();
	list.append(search, results);
	return list;
}

export function runReading(
	command: string,
	posts: ReadingPost[],
	current: ReadingPost | undefined,
	run: (q: string) => void,
	graphEnabled = true,
): ReadingAnswer {
	const reply = (
		answer: string,
		sources: Citation[] = [],
		extra?: HTMLElement,
	): ReadingAnswer => ({
		answer,
		sources,
		kind: "reading",
		mode: "reading",
		extra,
	});
	const [name, ...args] = command.split(/\s+/);
	const filter = args.join(" ");
	const list = node("div", "reading-list");
	if (name === "/help") {
		for (const [cmd, label] of Object.entries(commands)) {
			if (!graphEnabled && cmd === "/graph") continue;
			list.append(action(`${cmd}   ${label}`, () => run(cmd)));
		}
		return reply("输入 / 选择指令。Alt + / 打开或关闭助手。", [], list);
	}
	if (name === "/friends") {
		if (location.pathname === "/friends/")
			return reply(
				"从本站公开友链中查找，点击可在新标签页访问。",
				[],
				friends(filter),
			);
		const link = node("a", "", "打开友链页 ↗");
		link.href = "/friends/";
		list.append(link);
		return reply("在友链页打开助手即可搜索网站。", [], list);
	}
	if (!posts.length) return reply("暂时没有可用的公开文章，请稍后再试。");
	if (name === "/latest")
		return reply("这些是最近发布的文章。", posts.slice(0, 3));
	if (name === "/random") {
		const pool = posts.filter((p) => p !== current);
		return reply("换个话题，读读这篇。", [
			pool[Math.floor(Math.random() * pool.length)] ?? posts[0],
		]);
	}
	if (name === "/graph" && graphEnabled)
		return reply(
			"点击主题节点，查看与它关联的文章。",
			[],
			graph(current ?? posts[0], posts),
		);
	if (name === "/series") {
		const names = [
			...new Set(posts.map((p) => p.series).filter((s): s is string => !!s)),
		];
		for (const title of names) {
			list.append(node("strong", "", title));
			for (const [i, p] of seriesPosts(posts, title).entries()) {
				const link = node("a", "", `${i + 1}. ${p.title}`);
				link.href = p.url;
				if (p === current) link.setAttribute("aria-current", "page");
				list.append(link);
			}
		}
		return reply(
			names.length ? "按作者设定的顺序阅读系列文章。" : "暂时没有公开系列。",
			[],
			list,
		);
	}
	if (name === "/categories" || name === "/tags") {
		const tags = name === "/tags";
		const labels = new Set(
			posts.flatMap((p) => (tags ? p.tags : [p.category || "未分类"])),
		);
		for (const label of labels) {
			const group = posts.filter((p) =>
				tags ? p.tags.includes(label) : (p.category || "未分类") === label,
			);
			const details = node("details");
			details.append(node("summary", "", `${label} · ${group.length}`));
			for (const p of group) {
				const link = node("a", "", p.title);
				link.href = p.url;
				details.append(link);
			}
			list.append(details);
		}
		return reply(tags ? "按标签展开文章。" : "按分类展开文章。", [], list);
	}
	if (name === "/related") {
		if (!current) {
			const filtered = filterArchive(
				posts,
				new URLSearchParams(location.search),
			);
			return reply(
				filtered.length ? "当前范围内的文章。" : "当前筛选下没有公开文章。",
				filtered.slice(0, 3),
			);
		}
		const related = relatedPosts(posts, current);
		return related.length
			? reply("与本文同系列、分类或标签的文章。", related.slice(0, 3))
			: reply(
					"暂时没有共享分类或标签的文章，可以看看其他新作。",
					posts.filter((p) => p !== current).slice(0, 3),
				);
	}
	if (!current) return reply("请先打开一篇公开文章，再使用此指令。");
	if (name === "/outline" || name === "/section") {
		const headings = outline();
		const active = currentSection();
		if (name === "/section") {
			const heading = active ?? headings[0];
			if (!heading)
				return reply("当前文章没有章节标题，可以阅读原文。", [current]);
			const context =
				heading.closest("section")?.querySelector("p")?.textContent ??
				heading.nextElementSibling?.textContent;
			return reply(
				active ? "你正在阅读这一节。" : "你正在读开篇，接下来是这一节。",
				[
					{
						...current,
						heading: headingText(heading),
						url: articleLink(current, heading),
						excerpt: context?.slice(0, 550) ?? "",
					},
				],
			);
		}
		for (const h of headings) {
			const link = node("a", `level-${h.tagName}`, headingText(h));
			link.href = articleLink(current, h);
			if (h === active) link.setAttribute("aria-current", "location");
			list.append(link);
		}
		return reply(
			headings.length ? "点击章节回到原文。" : "当前文章没有章节标题。",
			[],
			list,
		);
	}
	return reply("暂不支持这条指令，输入 /help 查看可用功能。");
}
