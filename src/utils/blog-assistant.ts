import {
	askBlog,
	type BlogQuestion,
	ChatError,
	type ProgressFrame,
	type ReadingPost,
	readCatalog,
	type SelectionTask,
	selectionTasks,
} from "./blog-assistant-client";
import { bindSummaries } from "./blog-assistant-summary";
import {
	action,
	node,
	type ReadingAnswer,
	renderAnswer,
	runReading,
} from "./blog-assistant-view";
import {
	bindSelection,
	bindWindow,
	currentSection,
	element,
	type Highlight,
	headingText,
	publicBody,
} from "./blog-assistant-window";
import { commands, formatQuestion, pageActions } from "./blog-reading";

export function initBlogAssistant(): void {
	const button = document.querySelector<HTMLButtonElement>("#ask-blog");
	const chat = document.querySelector<HTMLDialogElement>("#blog-chat");
	if (!button || !chat || button.dataset.ready) return;
	const trigger = button;
	trigger.dataset.ready = "true";
	const form = element<HTMLFormElement>(chat, "form");
	const input = element<HTMLTextAreaElement>(form, "textarea");
	const send = element<HTMLButtonElement>(form, "[type=submit]");
	const stop = element(form, "#stop-chat");
	const menu = element(form, ".command-menu");
	const intro = element(chat, "#chat-intro");
	const prompts = element(intro, ".prompts");
	const scroller = element(chat, ".chat-scroll");
	const log = element(chat, '[role="log"]');
	const follow = element(chat, ".follow-ups");
	const status = element(chat, "#chat-mode");
	const context = element(form, ".reading-context");
	const quote = element(form, ".selected-text");
	const local = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
	const configured = trigger.dataset.api?.replace(/\/+$/, "");
	const api =
		configured === "static"
			? ""
			: configured ||
				(local ? `http://127.0.0.1:${import.meta.env.DEV ? 8766 : 8765}` : "");
	const graphEnabled = trigger.dataset.graph === "true";
	const progressEnabled = trigger.dataset.progress === "true";
	bindSummaries(api);
	let tools: { actions: string[]; mock: boolean } | undefined;
	function capabilities(data: { actions?: unknown; mode: string }) {
		return {
			actions: Array.isArray(data.actions)
				? data.actions.filter((t) => typeof t === "string")
				: [],
			mock: data.mode === "mock",
		};
	}
	// Selecting text checks capabilities only. The selection stays in the tab until a task is clicked.
	async function getTools() {
		const empty = { actions: [], mock: false };
		if (!api) return empty;
		if (tools) return tools;
		try {
			const res = await fetch(`${api}/health`, {
				credentials: "omit",
				referrerPolicy: "no-referrer",
				cache: "no-store",
				signal: AbortSignal.timeout(3500),
			});
			if (res.ok) {
				tools = capabilities(await res.json());
				return tools;
			}
		} catch {
			/* The basic search and copy actions remain available. */
		}
		return empty;
	}
	let pending: AbortController | undefined;
	let previous: ReadingAnswer | undefined;
	let earlier: string[] = [];
	let posts: ReadingPost[] = [];
	let catalog: Promise<void> | undefined;
	let selection: Highlight | undefined;
	let menuIndex = 0;
	let check: AbortController | undefined;
	let mode = api ? "站内检索" : "文章目录";
	trigger.hidden = false;

	function current() {
		return publicBody()
			? posts.find((p) => p.url === location.pathname)
			: undefined;
	}

	function update() {
		send.hidden = !!pending;
		send.disabled = !!pending || (!input.value.trim() && !selection);
		stop.hidden = !pending;
		log.setAttribute("aria-busy", String(!!pending));
		status.textContent = pending ? "正在查找…" : mode;
		trigger.dataset.state = pending
			? "busy"
			: publicBody()
				? "reading"
				: "idle";
		quote.hidden = !selection;
		input.maxLength = selection ? 399 - selection.text.length : 400;
		input.placeholder = selection
			? "针对选中文字提问…"
			: "问问博客里的内容，或输入 /";
	}

	function refreshPage() {
		const isPost = !!publicBody();
		context.hidden = !isPost;
		const active = currentSection();
		const title =
			current()?.title ??
			document
				.querySelector('[data-assistant-public] [data-pagefind-meta="title"]')
				?.textContent?.trim();
		const text = active ? headingText(active) : title || "当前文章";
		element(context, "span").textContent = `正在阅读 · ${text}`;
		context.title = title || text;
		const heading = element(intro, "h2");
		heading.textContent = isPost
			? "一起读这篇文章"
			: location.pathname === "/friends/"
				? "想找哪位博友？"
				: "今天想读点什么？";
		prompts.replaceChildren();
		for (const original of pageActions(new URL(location.href), isPost)) {
			const cmd =
				!graphEnabled && original === "/graph"
					? isPost
						? "/categories"
						: "/about"
					: original;
			const button = action(commands[cmd], () => submit(cmd));
			const icon = element<HTMLTemplateElement>(
				intro,
				`template[data-icon="${cmd.slice(1)}"]`,
			);
			button.prepend(icon.content.cloneNode(true));
			prompts.append(button);
		}
		const examples = element(intro, ".examples");
		examples.replaceChildren();
		const examplesList = isPost
			? ["/section", "/series"]
			: location.pathname === "/about/"
				? ["博主做过哪些项目？", "怎么联系博主？"]
				: ["LangGraph 是做什么的？", "博客是怎么部署的？"];
		for (const question of examplesList)
			examples.append(
				action(commands[question] ?? question, () => submit(question)),
			);
		update();
	}

	function suggestions() {
		follow.replaceChildren();
		if (pending || !previous) return;
		const first = previous.sources[0];
		function suggest(q: string, label = q) {
			if (follow.childElementCount >= 4) return;
			follow.append(action(label, () => submit(q)));
		}
		if (previous.suggestion)
			suggest(previous.suggestion, `试试「${previous.suggestion}」`);
		if (
			previous.kind === "quote" &&
			first?.heading &&
			first.excerpt.length > previous.answer.length
		)
			suggest("展开这一节");
		if (current() && previous.kind !== "summary")
			suggest("/summary", commands["/summary"]);
		else if (first?.url.startsWith("/posts/") && previous.kind !== "summary")
			suggest("第一篇讲什么？");
		if (previous.sources[1]?.url.startsWith("/posts/"))
			suggest("第二篇讲什么？");
		const topic = first?.tags?.find(
			(t) =>
				/^[a-zA-Z]{4,}$/.test(t) &&
				!first.heading.toLowerCase().includes(t.toLowerCase()),
		);
		if (topic) suggest(`${topic} 是什么？`);
		if (earlier.length) suggest("之前那篇讲什么？");
		if (!follow.childElementCount) suggest("/latest", "最新文章");
	}

	function removeQuote() {
		selection = undefined;
		quote.hidden = true;
		element(quote, "blockquote").textContent = "";
		element(quote, ".selection-context").textContent = "";
		update();
	}
	function reset() {
		pending?.abort();
		pending = undefined;
		previous = undefined;
		earlier = [];
		log.replaceChildren();
		intro.hidden = false;
		input.value = "";
		menu.hidden = true;
		removeQuote();
		refreshPage();
		suggestions();
		scroller.scrollTop = 0;
	}
	function showSelection(
		item: Highlight,
		op: "ask" | "search" | SelectionTask,
	) {
		if (pending) return;
		selection = item;
		element(quote, "blockquote").textContent = item.text;
		element(quote, ".selection-context").textContent = item.context;
		element<HTMLDetailsElement>(quote, "details").open = false;
		open();
		if (op === "search") submit("");
		else if (op !== "ask") submit(selectionTasks[op], undefined, op);
	}

	const hideToolbar =
		trigger.dataset.selection === "true"
			? bindSelection(showSelection, getTools)
			: () => {};
	const resize = bindWindow(chat, open, () => {
		hideToolbar();
		pending?.abort();
		removeQuote();
		posts = [];
		catalog = undefined;
		update();
	});
	function open() {
		if (!chat || chat.open) return;
		hideToolbar();
		refreshPage();
		suggestions();
		chat.showModal();
		resize();
		if (matchMedia("(pointer:fine)").matches) input.focus();
		else element(chat, "#close-chat").focus({ preventScroll: true });
		check?.abort();
		const request = new AbortController();
		check = request;
		const signal = AbortSignal.any([request.signal, AbortSignal.timeout(6000)]);
		catalog = readCatalog(signal)
			.then((rows) => {
				if (!signal.aborted) {
					posts = rows;
					refreshPage();
					suggestions();
				}
			})
			.catch(() => {});
		if (api) {
			fetch(`${api}/health`, {
				signal,
				credentials: "omit",
				referrerPolicy: "no-referrer",
				cache: "no-store",
			})
				.then(async (response) => {
					if (!response.ok) throw new Error();
					const data = await response.json();
					if (signal.aborted) return;
					tools = capabilities(data);
					if (
						import.meta.env.DEV &&
						local &&
						trigger.dataset.debug === "true" &&
						data.debug &&
						["localhost", "127.0.0.1", "[::1]"].includes(
							new URL(api, location.href).hostname,
						)
					) {
						void import("./blog-assistant-debug")
							.then(({ installInspector }) =>
								installInspector(chat, api, data.retrieval),
							)
							.catch(() => {});
					}
					mode =
						data.mode === "mock"
							? "模拟问答"
							: data.mode === "ai"
								? "站内问答"
								: "本地知识库";
					if (data.updatedAt) {
						const date = new Date(data.updatedAt);
						mode += ` · ${date.getMonth() + 1}月${date.getDate()}日更新`;
						status.title = `知识库更新于 ${date.toLocaleString()}`;
					}
					update();
				})
				.catch(() => {
					if (chat.open && !request.signal.aborted) {
						mode = "文章目录";
						tools = undefined;
						status.title = "全文检索暂不可用";
						update();
					}
				});
		}
	}

	trigger.onclick = open;
	chat.addEventListener("close", () => {
		check?.abort();
		menu.hidden = true;
		removeQuote();
	});
	element(chat, "#reset-chat").onclick = reset;
	element(quote, "[data-remove]").onclick = removeQuote;
	element(quote, "[data-search]").onclick = () => submit("");
	context.onclick = () => submit("/section");
	stop.onclick = () => pending?.abort();
	update();

	function message(type: string, text: string) {
		const item = node("div", type, text);
		log.append(item);
		scroller.scrollTop = scroller.scrollHeight;
		return item;
	}

	type Retry = { request: BlogQuestion; reply: HTMLElement };
	async function submit(raw: string, retry?: Retry, task?: SelectionTask) {
		if (pending) return;
		const cmd = raw.startsWith("/") ? raw.split(/\s+/)[0] : "";
		if (cmd === "/clear") {
			reset();
			return;
		}
		if (!raw && !selection && !retry) return;
		const q =
			cmd === "/summary"
				? "总结这篇文章"
				: cmd === "/about"
					? "博主是谁？"
					: raw;
		const question =
			retry?.request.question ??
			formatQuestion(q, cmd ? "" : (selection?.text ?? ""));
		if (question.length > 400) {
			input.setCustomValidity("选文和问题合计最多 400 字，请缩短问题。");
			input.reportValidity();
			input.setCustomValidity("");
			return;
		}
		const request: BlogQuestion = retry?.request ?? {
			...(progressEnabled ? { progress: true } : {}),
			...(selection && task ? { action: task, selection: selection.text } : {}),
			question,
			path: location.pathname,
			context: previous?.sources.slice(0, 3).map((s) => s.url) ?? [],
			...(earlier.length ? { earlier } : {}),
		};
		const controller = new AbortController();
		pending = controller;
		const timeout = window.setTimeout(() => controller.abort("timeout"), 25000);
		intro.hidden = true;
		menu.hidden = true;
		suggestions();
		if (!retry) {
			log.querySelector(".loading button")?.remove();
			log.querySelector(".regenerate-answer")?.remove();
			if (input.value.trim() === raw || input.value.startsWith("/"))
				input.value = "";
			if (log.childElementCount >= 48) {
				log.firstElementChild?.remove();
				log.firstElementChild?.remove();
			}
			message(
				"question",
				task
					? `${selectionTasks[task]} · ${selection?.text}`
					: cmd && commands[raw]
						? commands[raw]
						: question,
			);
			removeQuote();
		}
		const reply = retry?.reply ?? message("loading", "");
		reply.className = "loading";
		const partial = node("div", "stream-text", "正在查找博客内容…");
		reply.replaceChildren(partial);
		const steps = node("details", "retrieval-steps");
		const caption = node("summary");
		const list = node("ol");
		steps.append(caption, list);
		function report(frame: ProgressFrame) {
			if (
				!progressEnabled ||
				pending !== controller ||
				list.childElementCount >= 10
			)
				return;
			if (!steps.isConnected) reply.prepend(steps);
			caption.textContent = frame.label;
			list.append(node("li", "", frame.label));
		}
		update();
		scroller.scrollTop = scroller.scrollHeight;
		try {
			let result: ReadingAnswer;
			if (cmd && cmd !== "/about" && cmd !== "/summary") {
				await catalog;
				controller.signal.throwIfAborted();
				result = runReading(
					Object.hasOwn(commands, cmd) && (cmd !== "/graph" || graphEnabled)
						? raw
						: "/help",
					posts,
					current(),
					submit,
					graphEnabled,
				);
			} else if (cmd === "/summary" && !publicBody()) {
				result = {
					answer: "请先打开一篇公开文章。",
					mode: "reading",
					kind: "missing",
					sources: [],
				};
			} else {
				result = await askBlog(
					api,
					request,
					controller.signal,
					(text) => {
						if (pending !== controller) return;
						const atBottom =
							scroller.scrollHeight -
								scroller.scrollTop -
								scroller.clientHeight <
							32;
						partial.textContent = text;
						if (atBottom) scroller.scrollTop = scroller.scrollHeight;
					},
					report,
				);
				if (result.mode === "catalog") mode = "文章目录";
			}
			if (pending !== controller) return;
			if (
				!retry &&
				previous?.sources[0] &&
				previous.sources[0].url !== result.sources[0]?.url
			) {
				earlier = [previous.sources[0].url, ...earlier].slice(0, 2);
			}
			previous = result;
			renderAnswer(reply, result, posts, cmd ? "" : question, api);
			const title = element(reply, ".reply-title");
			if (list.childElementCount && result.mode !== "catalog") {
				caption.textContent = `查看检索过程 · ${list.childElementCount} 步`;
				title.after(steps);
			}
			if (["mock", "ai", "fallback"].includes(result.mode)) {
				const again = action("重新生成", () => submit(raw, { request, reply }));
				again.classList.add("regenerate-answer");
				title.querySelector("strong")?.after(again);
			}
		} catch (error) {
			if (pending !== controller) return;
			reply.textContent =
				error instanceof ChatError
					? error.message
					: controller.signal.reason === "timeout"
						? "请求超时。"
						: controller.signal.aborted
							? "已停止回答。"
							: "暂时无法读取博客内容。";
			reply.append(action("重试", () => submit(raw, { request, reply })));
		} finally {
			clearTimeout(timeout);
			if (pending === controller) {
				pending = undefined;
				update();
				suggestions();
				scroller.scrollTop +=
					reply.getBoundingClientRect().top -
					scroller.getBoundingClientRect().top -
					16;
			}
		}
	}

	function selectCommand(index: number) {
		const options = menu.querySelectorAll("button");
		if (!options.length) return;
		menuIndex = (index + options.length) % options.length;
		options.forEach((option, i) => {
			option.setAttribute("aria-selected", String(i === menuIndex));
		});
		options[menuIndex].scrollIntoView({ block: "nearest" });
	}

	function showCommands() {
		menu.replaceChildren();
		if (input.value.startsWith("/") && !pending) {
			for (const [cmd, label] of Object.entries(commands)) {
				if (!graphEnabled && cmd === "/graph") continue;
				if (!publicBody() && ["/summary", "/outline", "/section"].includes(cmd))
					continue;
				if (!cmd.startsWith(input.value.toLowerCase())) continue;
				const item = action(label, () => submit(cmd));
				item.setAttribute("role", "option");
				item.prepend(node("code", "", cmd));
				menu.append(item);
			}
		}
		menu.hidden = !menu.childElementCount;
		if (!menu.hidden) selectCommand(0);
		update();
	}
	element(form, "#slash-chat").onclick = () => {
		if (!menu.hidden) {
			menu.hidden = true;
			return;
		}
		if (input.value && !input.value.startsWith("/")) {
			submit("/help");
			return;
		}
		input.value = "/";
		input.focus();
		showCommands();
	};
	input.oninput = showCommands;
	input.onkeydown = (event) => {
		if (event.isComposing) return;
		if (!menu.hidden) {
			if (event.key === "Escape") {
				event.preventDefault();
				menu.hidden = true;
				return;
			}
			if (["ArrowUp", "ArrowDown"].includes(event.key)) {
				event.preventDefault();
				selectCommand(menuIndex + (event.key === "ArrowUp" ? -1 : 1));
				return;
			}
			if (event.key === "Enter" && !event.shiftKey) {
				event.preventDefault();
				menu.querySelectorAll("button")[menuIndex]?.click();
				return;
			}
		}
		if (event.key === "Enter" && !event.shiftKey) {
			event.preventDefault();
			form.requestSubmit();
		}
	};
	form.onsubmit = (e) => {
		e.preventDefault();
		if (!menu.hidden) {
			menu.querySelectorAll("button")[menuIndex]?.click();
			return;
		}
		submit(input.value.trim());
	};
}
