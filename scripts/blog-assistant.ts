import { type ChildProcess, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";

// No installs or shell commands. A missing sibling must never block writing or publishing.
export function assistantIntegration(): AstroIntegration {
	const cwd = resolve(process.cwd(), "../blog-ai-assistant");
	const python = resolve(
		cwd,
		".venv",
		process.platform === "win32" ? "Scripts/python.exe" : "bin/python",
	);
	let child: ChildProcess | undefined;
	let timer: ReturnType<typeof setTimeout> | undefined;
	let customApi = false;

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
			"astro:server:setup": ({ server }) => {
				customApi = Boolean(server.config.env.PUBLIC_BLOG_AI_URL?.trim());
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
				server.httpServer?.once("close", stop);
			},
			"astro:server:start": ({ address, logger }) => {
				if (customApi || child) return;
				const args = [String(address.port)];
				if (address.address.includes(":")) args.push("--ipv6");
				child = start("dev_server.py", args, (s) => logger.warn(s));
			},
			"astro:server:done": stop,
			"astro:build:done": async ({ dir, logger }) => {
				const task = start("build_index.py", [fileURLToPath(dir)], (s) =>
					logger.warn(s),
				);
				if (task)
					await new Promise<void>((done) => task.once("close", () => done()));
			},
		},
	};
}
