import { lexer, type MarkedToken, type Token } from "marked";
import type { Citation } from "./blog-assistant-client";

// Model output is untrusted. Only create allowlisted DOM nodes and never follow
// model-provided Markdown links, images or HTML. The server owns citation URLs.
function appendText(root: HTMLElement, text: string, refs: Citation[]) {
	const pattern = /\[(\d{1,2})\]|\$\$([^$]{1,1000})\$\$|\$([^\n$]{1,500})\$/g;
	let offset = 0;
	for (const found of text.matchAll(pattern)) {
		root.append(text.slice(offset, found.index));
		const source = refs[Number(found[1]) - 1];
		if (source) {
			const link = document.createElement("a");
			link.className = "inline-citation";
			link.href = source.url;
			link.title = [source.title, source.heading].filter(Boolean).join(" · ");
			link.setAttribute("aria-label", `引用 ${found[1]}，${link.title}`);
			link.textContent = found[0];
			root.append(link);
		} else if (found[2] || found[3]) {
			const math = document.createElement("span");
			math.textContent = found[0];
			math.className = "assistant-math";
			root.append(math);
			void Promise.all([import("katex"), import("katex/dist/katex.min.css")])
				.then(([katex]) => {
					katex.default.render(found[2] || found[3], math, {
						trust: false,
						strict: "error",
						throwOnError: true,
						displayMode: Boolean(found[2]),
						maxExpand: 100,
						maxSize: 10,
					});
				})
				.catch(() => {
					math.textContent = found[0];
				});
		} else root.append(found[0]);
		offset = found.index + found[0].length;
	}
	root.append(text.slice(offset));
}

function codeBlock(text: string, language: string) {
	const box = document.createElement("div");
	box.className = "answer-code";
	const top = document.createElement("div");
	top.textContent = language.match(/^[\w+#.-]{1,24}/)?.[0] ?? "代码";
	const copy = document.createElement("button");
	copy.type = "button";
	copy.textContent = "复制代码";
	copy.onclick = async () => {
		try {
			await navigator.clipboard.writeText(text);
			copy.textContent = "已复制";
		} catch {
			copy.textContent = "请手动复制";
		}
		setTimeout(() => {
			copy.textContent = "复制代码";
		}, 1400);
	};
	top.append(copy);
	const pre = document.createElement("pre");
	const code = document.createElement("code");
	// Lightweight syntax colors without a runtime grammar loader.
	const pattern =
		/(\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b(?:return|class|def|fn|func|for|if|else|elif|function|let|var|const|type|async|await|while|import|export|from|in|True|False|None|true|false|null|new|try|except|catch|throw)\b|\b\d+(?:\.\d+)?\b)/g;
	text.split(pattern).forEach((part, index) => {
		if (index % 2 === 0) {
			code.append(part);
			return;
		}
		const span = document.createElement("span");
		span.textContent = part;
		span.className = /^(#|\/\/)/.test(part)
			? "syn-comment"
			: /^["'\d]/.test(part)
				? "syn-value"
				: "syn-key";
		code.append(span);
	});
	pre.append(code);
	box.append(top, pre);
	return box;
}

function tokensInto(
	root: HTMLElement,
	tokens: Token[],
	refs: Citation[],
	depth = 0,
) {
	if (depth > 18) throw new Error("Excessive Markdown nesting");
	function children(element: HTMLElement, children: Token[]) {
		tokensInto(element, children, refs, depth + 1);
		root.append(element);
	}
	for (const token of tokens as MarkedToken[]) {
		switch (token.type) {
			case "space":
			case "def":
				break;
			case "heading":
				children(
					document.createElement(token.depth < 3 ? "h3" : "h4"),
					token.tokens,
				);
				break;
			case "paragraph":
				children(document.createElement("p"), token.tokens);
				break;
			case "strong":
			case "em":
			case "del":
			case "blockquote":
				children(document.createElement(token.type), token.tokens);
				break;
			case "list":
				children(
					document.createElement(token.ordered ? "ol" : "ul"),
					token.items,
				);
				break;
			case "list_item":
				children(document.createElement("li"), token.tokens);
				break;
			case "hr":
			case "br":
				root.append(document.createElement(token.type));
				break;
			case "table": {
				const scroll = document.createElement("div");
				scroll.className = "answer-table";
				const table = document.createElement("table");
				for (const [i, row] of [token.header, ...token.rows].entries()) {
					const tr = document.createElement("tr");
					for (const cell of row) {
						const el = document.createElement(i ? "td" : "th");
						tokensInto(el, cell.tokens, refs, depth + 1);
						tr.append(el);
					}
					table.append(tr);
				}
				scroll.append(table);
				root.append(scroll);
				break;
			}
			case "code":
				root.append(codeBlock(token.text, token.lang ?? ""));
				break;
			case "codespan": {
				const el = document.createElement("code");
				el.textContent = token.text;
				root.append(el);
				break;
			}
			case "text":
				if (token.tokens) tokensInto(root, token.tokens, refs, depth + 1);
				else appendText(root, token.text, refs);
				break;
			case "link":
			case "image":
			case "escape":
				root.append(token.text);
				break;
			default:
				root.append(token.raw);
		}
	}
}

export function renderMarkdown(
	root: HTMLElement,
	text: string,
	refs: Citation[],
): void {
	const safe = document.createElement("div");
	tokensInto(safe, lexer(text, { gfm: true, breaks: true }), refs);
	root.classList.add("rich-answer");
	root.replaceChildren(...safe.childNodes);
}
