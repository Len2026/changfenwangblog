import {
	type ReadingPost,
	type SelectionTask,
	selectionTasks,
} from "./blog-assistant-client";

export function element<T extends HTMLElement = HTMLElement>(
	root: ParentNode,
	selector: string,
): T {
	const node = root.querySelector<T>(selector);
	if (!node) throw new Error(`Missing assistant element ${selector}`);
	return node;
}

export function publicBody(): HTMLElement | null {
	return document.querySelector(
		"main #post-container[data-assistant-public=true] .custom-md[data-pagefind-body]",
	);
}

export function outline(): HTMLElement[] {
	return Array.from(
		publicBody()?.querySelectorAll<HTMLElement>(
			"h2[id],h3[id],h4[id],h5[id],h6[id]",
		) ?? [],
	).filter((h) => !h.closest("[hidden],[data-pagefind-ignore]"));
}

export function headingText(h: HTMLElement): string {
	const clone = h.cloneNode(true) as HTMLElement;
	for (const item of clone.querySelectorAll(".anchor,button,[aria-hidden]"))
		item.remove();
	return clone.textContent?.trim() ?? "";
}

export function currentSection(): HTMLElement | undefined {
	return outline()
		.filter(
			(h) => h.getBoundingClientRect().top <= Math.max(130, innerHeight * 0.35),
		)
		.at(-1);
}

function alignCitation(destination: URL) {
	if (
		location.pathname !== destination.pathname ||
		location.hash !== destination.hash
	)
		return;
	let id: string;
	try {
		id = decodeURIComponent(destination.hash.slice(1));
	} catch {
		return;
	}
	const heading = document.getElementById(id);
	if (!heading?.closest("main .custom-md")) return;
	// Layout coordinates stay stable while Swup animates the banner.
	let top = 0;
	for (
		let node: Element | null = heading;
		node instanceof HTMLElement;
		node = node.offsetParent
	)
		top += node.offsetTop;
	window.scrollTo({ top: Math.max(0, top - 80), behavior: "instant" });
	heading.classList.add("assistant-target");
	setTimeout(() => heading.classList.remove("assistant-target"), 2000);
}

export interface Highlight {
	text: string;
	context: string;
	heading?: HTMLElement;
}

export function bindSelection(
	onPick: (
		picked: Highlight,
		operation: "ask" | "search" | SelectionTask,
	) => void,
	getTools: () => Promise<{ actions: string[]; mock: boolean }>,
): () => void {
	const bar = element(document, "#assistant-selection");
	const tools = element(bar, ".selection-tools");
	let picked: Highlight | undefined;
	let timer = 0;
	function hide() {
		clearTimeout(timer);
		picked = undefined;
		bar.hidden = true;
		tools.hidden = true;
		tools.replaceChildren();
	}
	function update() {
		hide();
		const selection = getSelection();
		const body = publicBody();
		if (
			!selection?.rangeCount ||
			selection.isCollapsed ||
			!body ||
			document.querySelector("dialog[open]")
		)
			return;
		const range = selection.getRangeAt(0);
		if (!body.contains(range.commonAncestorContainer)) return;
		const text = selection.toString().replace(/\s+/g, " ").trim();
		if (text.length < 2 || text.length > 240) return;
		const start =
			range.startContainer instanceof Element
				? range.startContainer
				: range.startContainer.parentElement;
		if (
			!start ||
			start.closest(
				"button,textarea,input,[contenteditable],[hidden],[data-pagefind-ignore]",
			)
		)
			return;
		const rect = range.getBoundingClientRect();
		if (!rect.width || rect.bottom < 0 || rect.top > innerHeight) return;
		const heading = outline()
			.filter(
				(h) =>
					h.contains(start) ||
					!!(
						h.compareDocumentPosition(start) & Node.DOCUMENT_POSITION_FOLLOWING
					),
			)
			.at(-1);
		const code = !!start.closest("pre");
		const fragment =
			start.closest("pre,p,li,blockquote,td,h2,h3,h4,h5,h6") ?? start;
		const context = fragment.textContent?.trim() || text;
		const item = { text, context: context.slice(0, 1000), heading };
		picked = item;
		bar.hidden = false;
		function place() {
			const left = Math.min(
				innerWidth - bar.offsetWidth - 8,
				Math.max(8, rect.left + (rect.width - bar.offsetWidth) / 2),
			);
			const above = rect.top - bar.offsetHeight - 10;
			bar.style.left = `${left}px`;
			bar.style.top = `${Math.max(
				6,
				above > 8
					? above
					: Math.min(innerHeight - bar.offsetHeight - 6, rect.bottom + 10),
			)}px`;
		}
		place();
		void getTools().then(({ actions, mock }) => {
			if (picked !== item || bar.hidden) return;
			const available: SelectionTask[] = code
				? ["code", "comments", "function"]
				: ["explain", "summary", "translate", "example", "keywords"];
			for (const task of available) {
				if (!actions.includes(task)) continue;
				const button = document.createElement("button");
				button.type = "button";
				button.dataset.pick = task;
				button.textContent =
					mock && task === "translate" ? "术语对照" : selectionTasks[task];
				tools.append(button);
			}
			if (!tools.childElementCount) return;
			if (mock) {
				const label = document.createElement("span");
				label.textContent = "模拟";
				tools.prepend(label);
			}
			tools.hidden = false;
			place();
		});
	}
	document.addEventListener("selectionchange", () => {
		if (bar.contains(document.activeElement)) return;
		clearTimeout(timer);
		timer = window.setTimeout(update, 120);
	});
	window.addEventListener("scroll", hide, { passive: true });
	window.addEventListener("resize", hide);
	document.addEventListener("pointerdown", (e) => {
		if (e.target instanceof Node && !bar.contains(e.target)) hide();
	});
	bar.onmousedown = (e) => e.preventDefault();
	bar.onclick = async (event) => {
		const button =
			event.target instanceof Element ? event.target.closest("button") : null;
		if (!button || !picked) return;
		const item = picked;
		if (button.dataset.pick === "copy") {
			try {
				await navigator.clipboard.writeText(item.text);
				button.textContent = "已复制";
			} catch {
				button.textContent = "请手动复制";
			}
			setTimeout(() => {
				button.textContent = "复制";
				hide();
			}, 1100);
			return;
		}
		hide();
		getSelection()?.removeAllRanges();
		const op = button.dataset.pick ?? "";
		if (op === "ask" || op === "search") onPick(item, op);
		else if (Object.hasOwn(selectionTasks, op))
			onPick(item, op as SelectionTask);
	};
	return hide;
}

export function bindWindow(
	chat: HTMLDialogElement,
	open: () => void,
	leave: () => void,
): () => void {
	const header = element(chat, "header");
	const handle = element(chat, ".resize-handle");
	const expand = element(chat, "#expand-chat");
	const mobile = matchMedia(
		"(max-width:767px), (max-width:1023px) and (max-height:680px)",
	);
	let citation: URL | undefined;
	function resize() {
		const view = window.visualViewport;
		if (!chat.open || !view || view.scale !== 1) return;
		chat.style.setProperty("--visible-height", `${view.height}px`);
		chat.style.setProperty(
			"--keyboard",
			`${Math.max(0, innerHeight - view.height - view.offsetTop)}px`,
		);
	}
	function clearPosition() {
		for (const prop of ["--top", "--left", "--width", "--height", "--swipe"])
			chat.style.removeProperty(prop);
		resize();
	}
	window.addEventListener("resize", clearPosition);
	window.visualViewport?.addEventListener("resize", resize);
	window.visualViewport?.addEventListener("scroll", resize);
	expand.onclick = () => {
		const full = chat.classList.toggle("expanded");
		expand.setAttribute("aria-pressed", String(full));
		expand.setAttribute("aria-label", full ? "还原窗口" : "最大化窗口");
		expand.title = full ? "还原窗口" : "最大化窗口";
	};
	element(chat, "#close-chat").onclick = () => chat.close();
	document.addEventListener("keydown", (e) => {
		if (
			e.altKey &&
			!e.ctrlKey &&
			!e.metaKey &&
			e.code === "Slash" &&
			!e.repeat &&
			!e.isComposing
		) {
			if (
				!chat.open &&
				(document.querySelector("dialog[open]") ||
					(e.target instanceof Element &&
						e.target.closest("input,textarea,[contenteditable]")))
			)
				return;
			e.preventDefault();
			if (chat.open) chat.close();
			else open();
		}
	});
	chat.addEventListener("click", (e) => {
		const link = e.target instanceof Element ? e.target.closest("a") : null;
		if (link) {
			if (
				e.ctrlKey ||
				e.metaKey ||
				e.altKey ||
				e.shiftKey ||
				link.target === "_blank"
			)
				return;
			const dest = new URL(link.href);
			chat.close();
			if (dest.hash && dest.origin === location.origin) {
				if (dest.pathname === location.pathname) {
					e.preventDefault();
					e.stopPropagation();
					if (location.hash !== dest.hash)
						history.pushState(history.state, "", dest.href);
					requestAnimationFrame(() => alignCitation(dest));
				} else citation = dest;
			}
			return;
		}
		if (e.target !== chat) return;
		const rect = chat.getBoundingClientRect();
		if (
			e.clientX < rect.left ||
			e.clientX > rect.right ||
			e.clientY < rect.top ||
			e.clientY > rect.bottom
		)
			chat.close();
	});
	document.addEventListener("swup:contentReplaced", () => {
		leave();
		chat.close();
	});
	document.addEventListener("swup:visit:end", () => {
		const dest = citation;
		citation = undefined;
		if (dest) requestAnimationFrame(() => alignCitation(dest));
	});
	for (const control of [header, handle]) {
		control.onpointerdown = (down) => {
			if (
				!down.isPrimary ||
				down.button !== 0 ||
				(down.target instanceof Element && down.target.closest("button"))
			)
				return;
			const sheet = mobile.matches;
			if (!sheet && chat.classList.contains("expanded")) return;
			const box = chat.getBoundingClientRect();
			let swipe = 0;
			control.setPointerCapture(down.pointerId);
			control.onpointermove = (e) => {
				const dx = e.clientX - down.clientX;
				const dy = e.clientY - down.clientY;
				if (sheet) {
					swipe = Math.max(0, dy);
					chat.style.setProperty("--swipe", `${swipe}px`);
					return;
				}
				const sizing = control === handle;
				const x = Math.max(
					6,
					Math.min(
						box.left + dx,
						sizing ? box.right - 340 : innerWidth - box.width - 6,
					),
				);
				const y = Math.max(
					6,
					Math.min(
						box.top + dy,
						sizing ? box.bottom - 380 : innerHeight - box.height - 6,
					),
				);
				chat.style.setProperty("--left", `${x}px`);
				chat.style.setProperty("--top", `${y}px`);
				if (sizing) {
					chat.style.setProperty("--width", `${box.right - x}px`);
					chat.style.setProperty("--height", `${box.bottom - y}px`);
				}
			};
			control.onlostpointercapture = (e) => {
				control.onpointermove = null;
				chat.style.removeProperty("--swipe");
				if (swipe > 90 && e.type === "lostpointercapture") chat.close();
			};
			control.onpointercancel = () => {
				swipe = 0;
			};
		};
	}
	return resize;
}

export function articleLink(post: ReadingPost, heading: HTMLElement): string {
	return `${post.url}#${encodeURIComponent(heading.id)}`;
}
