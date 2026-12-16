import { action, node } from "./blog-assistant-view";
import { element } from "./blog-assistant-window";

interface Candidate {
	title: string;
	heading: string;
	text: string;
	kind: string;
	url: string;
	parents: string[];
	keyword: number | null;
	vector: number | null;
	initial: number;
	score: number;
	selected: boolean;
	duplicate: boolean;
}
interface Inspection {
	trace: {
		requested: string;
		mode: string;
		fallback: boolean;
		tokens: string[];
		candidates: Candidate[];
	};
	kind: string;
	sources: { title: string; heading: string }[];
	prompt: { role: string; content: string }[];
	preview: string;
}

const modes: Record<string, string> = {
	keyword: "关键词",
	vector: "模拟向量",
	hybrid: "混合检索",
	direct: "直接匹配",
};
function display(data: Inspection, elapsed: number) {
	const result = node("section", "debug-report");
	const { trace } = data;
	result.append(
		node("strong", "", `${modes[trace.requested]} · ${elapsed} ms`),
	);
	if (trace.fallback)
		result.append(
			node("p", "mode-note", "向量检索不可用，本次已回退到关键词。"),
		);
	result.append(
		node(
			"p",
			"",
			`${modes[trace.mode]} · ${data.kind} · ${data.sources.length} 条来源`,
		),
	);
	if (trace.tokens.length)
		result.append(node("p", "debug-terms", trace.tokens.join(" / ")));
	if (trace.mode === "direct") {
		for (const source of data.sources)
			result.append(node("p", "", source.heading || source.title));
	}
	for (const [index, entry] of trace.candidates.entries()) {
		const detail = node("details");
		if (entry.selected) detail.className = "selected-candidate";
		const name = entry.heading || entry.title;
		const flag = entry.selected ? "选中" : entry.duplicate ? "去重" : "候选";
		detail.append(
			node(
				"summary",
				"",
				`${index + 1} · ${flag} · ${name} · ${entry.score.toFixed(4)}`,
			),
		);
		detail.append(
			node("p", "", [entry.title, ...entry.parents, entry.kind].join(" › ")),
		);
		detail.append(
			node(
				"p",
				"",
				`关键词 ${entry.keyword?.toFixed(4) ?? "—"} · 向量 ${entry.vector?.toFixed(4) ?? "—"}`,
			),
		);
		detail.append(
			node(
				"p",
				"",
				`排序前 ${entry.initial.toFixed(4)} → ${entry.score.toFixed(4)}`,
			),
			node("pre", "", entry.text),
		);
		result.append(detail);
	}
	if (data.prompt.length) {
		const prompt = node("details");
		prompt.append(node("summary", "", "查看提示词和上下文"));
		for (const msg of data.prompt) {
			prompt.append(
				node(
					"pre",
					"",
					msg.role === "user"
						? JSON.stringify(JSON.parse(msg.content), null, 2)
						: msg.content,
				),
			);
		}
		result.append(prompt);
		const preview = node("details");
		preview.append(
			node("summary", "", "模拟输出"),
			node("pre", "", data.preview),
		);
		result.append(preview);
	}
	return result;
}

export function installInspector(
	chat: HTMLDialogElement,
	api: string,
	defaultMode: string,
): void {
	if (!import.meta.env.DEV || chat.querySelector(".debug-toggle")) return;
	const log = element(chat, ".chat-scroll");
	const composer = element(chat, "form");
	const panel = node("div", "debug-panel");
	const form = node("form");
	const output = node("div", "debug-results");
	let request: AbortController | undefined;
	function toggle(show: boolean) {
		panel.hidden = !show;
		log.hidden = show;
		composer.hidden = show;
		control.setAttribute("aria-pressed", String(show));
		control.textContent = show ? "返回" : "调试";
		if (show) input.focus({ preventScroll: true });
		else request?.abort();
	}
	const control = action("调试", () => toggle(Boolean(panel.hidden)));
	control.className = "debug-toggle";
	control.setAttribute("aria-label", "检索调试");
	element(chat, "#reset-chat").before(control);
	panel.append(
		node("strong", "", "本机检索实验"),
		node(
			"p",
			"mode-note",
			"仅限开发环境。模拟向量按词项哈希计算，模拟输出不受温度影响。",
		),
		form,
		output,
	);
	composer.after(panel);
	function field(
		label: string,
		type: string,
		value = "",
		min = 0,
		max = 0,
		step = 1,
	) {
		const wrap = node("label", "", label);
		const input = node("input");
		input.type = type;
		input.value = value;
		if (type === "number") {
			input.min = String(min);
			input.max = String(max);
			input.step = String(step);
			input.required = true;
		}
		wrap.append(input);
		form.append(wrap);
		return input;
	}
	const input = field("测试问题", "text", "LangGraph 是做什么的？");
	input.required = true;
	input.maxLength = 400;
	input.parentElement?.classList.add("wide");
	const mode = node("select");
	const wrap = node("label", "", "检索方式");
	for (const key of ["keyword", "vector", "hybrid"]) {
		const option = node("option", "", modes[key]);
		option.value = key;
		mode.append(option);
	}
	mode.value = defaultMode;
	wrap.append(mode);
	form.append(wrap);
	const top = field("Top K", "number", "3", 1, 8);
	const weight = field("向量权重", "number", "0.4", 0, 1, 0.05);
	const rerank = field("启用重排", "checkbox");
	rerank.checked = true;
	const temperature = field("温度", "number", "0.2", 0, 2, 0.05);
	const limit = field("最大输出 tokens", "number", "600", 64, 2048);
	const filters = node("details", "wide");
	filters.append(node("summary", "", "按分类、标签、系列和日期筛选"));
	const fields = ["category", "tag", "series", "after", "before"].map(
		(key, i) => {
			const el = field(
				["分类", "标签", "系列", "起始日期", "结束日期"][i],
				i >= 3 ? "date" : "text",
			);
			el.maxLength = 80;
			if (el.parentElement) filters.append(el.parentElement);
			return { key, el };
		},
	);
	form.append(filters);
	const run = node("button", "", "运行检索");
	run.type = "submit";
	const compare = node("button", "", "对比三种模式");
	compare.type = "submit";

	form.append(run, compare);
	form.onsubmit = async (event) => {
		event.preventDefault();
		if (!input.value.trim()) return;
		request?.abort();
		const active = new AbortController();
		request = active;
		const payload = {
			question: input.value.trim(),
			path: location.pathname,
			options: {
				mode: mode.value,
				top_k: top.valueAsNumber,
				vector_weight: weight.valueAsNumber,
				rerank: rerank.checked,
			},
			generation: {
				temperature: temperature.valueAsNumber,
				max_tokens: limit.valueAsNumber,
			},
			filters: Object.fromEntries(
				fields
					.filter((f) => f.el.value.trim())
					.map((f) => [f.key, f.el.value.trim()]),
			),
		};
		const queue =
			event.submitter === compare
				? ["keyword", "vector", "hybrid"]
				: [mode.value];
		run.disabled = compare.disabled = true;
		output.replaceChildren(node("p", "", "正在检索…"));
		try {
			for (const key of queue) {
				const start = performance.now();
				const response = await fetch(`${api}/debug/retrieve`, {
					method: "POST",
					credentials: "omit",
					referrerPolicy: "no-referrer",
					signal: AbortSignal.any([active.signal, AbortSignal.timeout(20000)]),
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						...payload,
						options: { ...payload.options, mode: key },
					}),
				});
				if (!response.ok)
					throw new Error(
						response.status === 429
							? "调试次数较多，请稍后重试。"
							: response.status === 422
								? "请检查筛选条件和参数范围。"
								: "本机调试接口不可用。",
					);
				const result: Inspection = await response.json();
				if (active.signal.aborted) return;
				output.querySelector(":scope > p")?.remove();
				output.append(display(result, Math.round(performance.now() - start)));
				if (key === queue[0]) output.scrollIntoView({ block: "nearest" });
			}
		} catch (error) {
			if (!active.signal.aborted)
				output.textContent =
					error instanceof Error ? error.message : "检索失败";
		} finally {
			if (request === active) run.disabled = compare.disabled = false;
		}
	};
	toggle(false);
	chat.addEventListener("close", () => toggle(false));
}
