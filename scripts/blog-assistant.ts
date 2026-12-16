import { type ChildProcess, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";

// No installs or shell commands. A missing sibling must never block writing or publishing.
export function assistantIntegration(summaries = false): AstroIntegration {
	const cwd = resolve(process.cwd(), "../blog-ai-assistant");
	const python = resolve(
		cwd,
		".venv",
		process.platform === "win32" ? "Scripts/python.exe" : "bin/python",
	);
	let child: ChildProcess | undefined;
	let timer: ReturnType<typeof setTimeout> | undefined;

	function stop() {
		clearTimeout(timer);
		child?.stdin?.end();
		child = undefined;
	}

	function start(script: string, args: string[], warn: (s: string) => void) {
		if (!existsSync(python) || !existsSync(resolve(cwd, script))) {
			warn("未找到同级助手或其虚拟环境，跳过本地全文服务。");
			return;
		}
		const task = spawn(python, ["-X", "utf8", script, ...args], {
			cwd,
			windowsHide: true,
			stdio: ["pipe", "inherit", "inherit"],
		});
		task.on("error", (err) => warn(err.message));
		task.stdin.on("error", () => {
			/* The development server exited first. */
		});
		task.on("close", (code) => {
			if (task === child) child = undefined;
			if (code) warn("助手进程异常退出，博客继续运行。");
		});
		return task;
	}

	return {
		name: "blog-assistant",
		hooks: {
			"astro:server:setup": ({ server, logger }) => {
				if (server.config.env.PUBLIC_BLOG_AI_URL?.trim()) return;
				// Vite can replace its HTTP server on a config edit without a fresh
				// astro:server:start. Bind the companion to the actual listening port.
				const http = server.httpServer;
				if (!http) return;
				const launch = () => {
					const address = http.address();
					if (!address || typeof address === "string" || child) return;
					const args = [String(address.port)];
					if (address.address.includes(":")) args.push("--ipv6");
					child = start("dev_server.py", args, (s) => logger.warn(s));
				};
				if (http.listening) launch();
				else http.once("listening", launch);
				server.watcher.on("all", (_event, path) => {
					if (
						!child ||
						!/\/src\/content\/(?:posts\/.+|spec\/about)\.mdx?$/i.test(
							path.replaceAll("\\", "/"),
						)
					)
						return;
					clearTimeout(timer);
					timer = setTimeout(() => child?.stdin?.write("refresh\n"), 1000);
				});
				http.once("close", stop);
			},
			"astro:server:done": stop,
			"astro:build:done": async ({ dir, logger }) => {
				const task = start(
					"build_index.py",
					[fileURLToPath(dir), ...(summaries ? ["--summaries"] : [])],
					(s) => logger.warn(s),
				);
				if (task)
					await new Promise<void>((done) => task.once("close", () => done()));
			},
		},
	};
}
