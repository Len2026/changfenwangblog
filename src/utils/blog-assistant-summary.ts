import {
	element,
	headingText,
	outline,
	publicBody,
} from "./blog-assistant-window";

interface Card {
	title: string;
	label: string;
	summary: string;
	points: string[];
}

export function bindSummaries(api: string): void {
	let current: AbortController | undefined;
	async function update() {
		current?.abort();
		const box = document.querySelector<HTMLDetailsElement>(
			"#post-container .assistant-summary",
		);
		if (!box || !publicBody()) return;
		const text = element(box, "p");
		const label = element(box, "[data-summary-label]");
		const points = element(box, "[data-summary-points]");
		const path = location.pathname;
		if (!text.textContent?.trim()) {
			const lead = publicBody()
				?.querySelector("p:not([hidden])")
				?.textContent?.trim();
			if (lead) {
				text.textContent = lead.slice(0, 200);
				label.textContent = "原文摘录";
				box.hidden = false;
			}
		}
		current = new AbortController();
		const url = import.meta.env.DEV
			? api && `${api}/summaries`
			: "/api/assistant-summaries.json";
		if (!url) return;
		try {
			const response = await fetch(url, {
				signal: AbortSignal.any([current.signal, AbortSignal.timeout(4000)]),
				credentials: "omit",
				referrerPolicy: "no-referrer",
				cache: "no-cache",
			});
			if (!response.ok) return;
			const data: Record<string, Card> = await response.json();
			const card = data[path];
			if (
				!box.isConnected ||
				!card?.summary?.trim() ||
				!["作者摘要", "原文摘录"].includes(card.label)
			)
				return;
			label.textContent = card.label;
			text.textContent = card.summary;
			box.hidden = false;
			const headings = outline();
			const links = card.points.slice(0, 4).flatMap((name) => {
				const h = headings.find((h) => headingText(h) === name);
				if (!h) return [];
				const a = document.createElement("a");
				a.href = `#${encodeURIComponent(h.id)}`;
				a.textContent = name;
				return [a];
			});
			if (links.length) points.replaceChildren(...links);
		} catch {
			// Author-provided frontmatter and heading links remain usable offline.
		}
	}
	document.addEventListener("swup:contentReplaced", update);
	void update();
}
