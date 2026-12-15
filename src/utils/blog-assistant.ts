import {
	askBlog,
	type BlogAnswer,
	type BlogQuestion,
	ChatError,
} from "./blog-assistant-client";

function element<T extends HTMLElement = HTMLElement>(
	root: HTMLElement,
	selector: string,
): T {
	const node = root.querySelector<T>(selector);
	if (!node) throw new Error(`Missing chat element ${selector}`);
	return node;
}

// Swup scrolls while the home banner and article are still animating. Use
// layout coordinates after the visit so temporary transforms do not shift the
// destination. Leave the same 80px clearance as the article's table of contents.
function alignCitation(destination: URL) {
	if (
		location.pathname !== destination.pathname ||
		location.hash !== destination.hash
	)
		return;
	const heading = document.getElementById(
		decodeURIComponent(destination.hash.slice(1)),
	);
	if (!heading?.closest("main .custom-md")) return;
	let top = 0;
	for (
		let node: Element | null = heading;
		node instanceof HTMLElement;
		node = node.offsetParent
	) {
		top += node.offsetTop;
	}
	window.scrollTo({ top: Math.max(0, top - 80), behavior: "instant" });
}

export function initBlogAssistant(): void {
	const trigger = document.querySelector<HTMLButtonElement>("#ask-blog");
	const chat = document.querySelector<HTMLDialogElement>("#blog-chat");
	if (!trigger || !chat || trigger.dataset.ready) return;
	trigger.dataset.ready = "true";
	const form = element<HTMLFormElement>(chat, "form");
	const input = element<HTMLTextAreaElement>(form, "textarea");
	const send = element<HTMLButtonElement>(form, "[type=submit]");
	const stop = element(form, "#stop-chat");
	const intro = element(chat, "#chat-intro");
	const scroller = element(chat, ".chat-scroll");
	const log = element(chat, '[role="log"]');
	const follow = element(chat, ".follow-ups");
	const status = element(chat, "#chat-mode");
	const local = ["localhost", "127.0.0.1"].includes(location.hostname);
	const configured = trigger.dataset.api?.replace(/\/+$/, "");
	const api =
		configured === "static"
			? ""
			: configured || (local ? "http://127.0.0.1:8765" : "");
	const summary = element(intro, "[data-summary]");
	const latest = element(intro, "[data-latest]");
	let pending: AbortController | undefined;
	let previous: BlogAnswer | undefined;
	let citation: URL | undefined;
	trigger.hidden = false;
	status.textContent = api ? "站内问答" : "文章目录";

	function updateForm() {
		send.hidden = !!pending;
		send.disabled = !!pending || !input.value.trim();
		stop.hidden = !pending;
		log.setAttribute("aria-busy", String(!!pending));
	}

	function suggestions() {
		const reading = location.pathname.startsWith("/posts/");
		summary.hidden = !reading;
		latest.hidden = reading;
		follow.replaceChildren();
		if (pending || !previous) return;
		const suggest = (question: string) => {
			const button = document.createElement("button");
			button.type = "button";
			button.textContent = question;
			button.onclick = () => submit(question);
			follow.append(button);
		};
		const first = previous.sources[0];
		if (
			previous.kind === "quote" &&
			first?.heading &&
			first.excerpt.length > previous.answer.length
		) {
			suggest("展开这一节");
		}
		if (
			reading &&
			(previous.kind !== "summary" || first?.url !== location.pathname)
		) {
			suggest("总结这篇文章");
		} else if (
			first?.url.startsWith("/posts/") &&
			previous.kind !== "summary"
		) {
			suggest("第一篇讲什么？");
		}
		if (
			previous.sources.length > 1 &&
			previous.sources[1].url.startsWith("/posts/")
		) {
			suggest("第二篇讲什么？");
		} else if (!follow.childElementCount) suggest("推荐几篇文章");
	}

	function reset() {
		pending?.abort();
		pending = undefined;
		previous = undefined;
		log.replaceChildren();
		intro.hidden = false;
		input.value = "";
		suggestions();
		updateForm();
		scroller.scrollTop = 0;
	}

	function resizeForKeyboard() {
		const viewport = window.visualViewport;
		if (!chat?.open || !viewport || viewport.scale !== 1) return;
		chat.style.setProperty("--visible-height", `${viewport.height}px`);
		const covered = Math.max(
			0,
			innerHeight - viewport.height - viewport.offsetTop,
		);
		chat.style.setProperty("--keyboard", `${covered}px`);
	}

	trigger.onclick = () => {
		suggestions();
		chat.showModal();
		resizeForKeyboard();
		if (matchMedia("(pointer: fine)").matches) input.focus();
	};
	window.visualViewport?.addEventListener("resize", resizeForKeyboard);
	window.visualViewport?.addEventListener("scroll", resizeForKeyboard);
	element(chat, "#close-chat").onclick = () => chat.close();
	element(chat, "#reset-chat").onclick = reset;
	chat.addEventListener("click", (event) => {
		const link = event.target instanceof Element && event.target.closest("a");
		if (link) {
			if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
				return;
			if (link.hash && link.pathname !== location.pathname)
				citation = new URL(link.href);
			chat.close();
			return;
		}
		if (event.target !== chat) return;
		const rect = chat.getBoundingClientRect();
		if (
			event.clientX < rect.left ||
			event.clientX > rect.right ||
			event.clientY < rect.top ||
			event.clientY > rect.bottom
		)
			chat.close();
	});
	document.addEventListener("swup:contentReplaced", () => {
		pending?.abort();
		chat.close();
	});
	document.addEventListener("swup:visit:end", () => {
		const destination = citation;
		citation = undefined;
		if (destination) requestAnimationFrame(() => alignCitation(destination));
	});

	function message(type: string, text: string) {
		const node = document.createElement("div");
		node.className = type;
		node.textContent = text;
		log.append(node);
		scroller.scrollTop = scroller.scrollHeight;
		return node;
	}

	function render(reply: HTMLElement, data: BlogAnswer) {
		const labels: Record<string, string> = {
			quote: "站内摘录",
			summary: "文章摘要",
			detail: "原文详情",
			empty: "未找到答案",
			missing: "未收录",
			mention: "相关段落",
		};
		status.textContent = data.mode === "catalog" ? "文章目录" : "站内问答";
		const title = document.createElement("div");
		title.className = "reply-title";
		const label = document.createElement("strong");
		label.textContent =
			data.mode === "ai" ? "AI 回答" : labels[data.kind] || "站内推荐";
		const copy = document.createElement("button");
		copy.type = "button";
		copy.textContent = "复制";
		copy.setAttribute("aria-label", "复制回答和引用");
		copy.onclick = async () => {
			const refs = data.sources.map(
				(ref, i) =>
					"[" +
					(i + 1) +
					"] " +
					ref.title +
					" " +
					new URL(ref.url, location.origin).href,
			);
			try {
				await navigator.clipboard.writeText([data.answer, ...refs].join("\n"));
				copy.textContent = "已复制";
			} catch {
				copy.textContent = "请手动复制";
			}
			window.setTimeout(() => {
				copy.textContent = "复制";
			}, 1800);
		};
		title.append(label, copy);
		reply.className = "reply";
		reply.replaceChildren(title);
		if (data.mode === "fallback" || (api && data.mode === "catalog")) {
			const note = document.createElement("div");
			note.className = "mode-note";
			note.textContent =
				data.mode === "fallback"
					? "模型不可用，已改用站内检索。"
					: "全文服务暂时不可用，已切换到文章目录。";
			reply.append(note);
		}
		reply.append(data.answer);
		data.sources.forEach((source, index) => {
			const link = document.createElement("a");
			link.href = source.url;
			const number = document.createElement("span");
			number.textContent = String(index + 1);
			const details = document.createElement("span");
			details.textContent = source.heading || source.title;
			if (source.heading) {
				const article = document.createElement("small");
				article.textContent = source.title;
				details.append(article);
			}
			link.append(number, details);
			reply.append(link);
		});
	}

	async function submit(
		question: string,
		retry?: { request: BlogQuestion; reply: HTMLElement },
	) {
		if (pending || !question) return;
		const request = retry?.request ?? {
			question,
			path: location.pathname,
			context: previous?.sources.map((source) => source.url) ?? [],
		};
		const controller = new AbortController();
		pending = controller;
		const timeout = window.setTimeout(() => controller.abort("timeout"), 25000);
		intro.hidden = true;
		suggestions();
		if (!retry) {
			// A retry can only replace the latest turn, never a newer answer's context.
			log.querySelector(".loading button")?.remove();
			if (input.value.trim() === question) input.value = "";
			if (log.childElementCount >= 48) {
				log.firstElementChild?.remove();
				log.firstElementChild?.remove();
			}
			message("question", question);
		}
		const reply = retry?.reply ?? message("loading", "");
		reply.textContent = "正在查找博客内容…";
		updateForm();
		scroller.scrollTop = scroller.scrollHeight;
		try {
			const result = await askBlog(api, request, controller.signal, (text) => {
				if (pending !== controller) return;
				const atBottom =
					scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <
					32;
				reply.textContent = text;
				if (atBottom) scroller.scrollTop = scroller.scrollHeight;
			});
			if (pending !== controller) return;
			previous = result;
			render(reply, result);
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
			const again = document.createElement("button");
			again.type = "button";
			again.textContent = "重试";
			again.onclick = () => submit(question, { request, reply });
			reply.append(again);
		} finally {
			clearTimeout(timeout);
			if (pending === controller) {
				pending = undefined;
				updateForm();
				suggestions();
				scroller.scrollTop +=
					reply.getBoundingClientRect().top -
					scroller.getBoundingClientRect().top -
					16;
			}
		}
	}

	intro.querySelectorAll("button").forEach((button) => {
		button.onclick = () => submit(button.textContent?.trim() ?? "");
	});
	stop.onclick = () => pending?.abort();
	input.oninput = updateForm;
	input.onkeydown = (event) => {
		if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
			event.preventDefault();
			form.requestSubmit();
		}
	};
	form.onsubmit = (event) => {
		event.preventDefault();
		submit(input.value.trim());
	};
}
