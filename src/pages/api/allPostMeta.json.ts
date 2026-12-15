import { assistantEnabled } from "@/config/assistantConfig";
import { getSortedPosts } from "@/utils/content-utils";
import { formatDateToYYYYMMDD } from "@/utils/date-utils";
import { getFileDirFromPath } from "@/utils/url-utils";

async function readingMeta(
	post: Awaited<ReturnType<typeof getSortedPosts>>[number],
) {
	if (!assistantEnabled || post.data.draft || post.data.password) return {};
	const src = post.data.image;
	let cover = "";
	if (src && !/^(?:[a-z]+:|\/\/)/i.test(src)) {
		const { loadLocalImage } = await import("@/utils/schema-image");
		cover = src.startsWith("/")
			? src
			: ((await loadLocalImage(src, getFileDirFromPath(post.filePath || "")))
					?.src ?? "");
	}
	return {
		cover,
		series: post.data.series,
		seriesOrder: post.data.seriesOrder,
	};
}

export async function GET(): Promise<Response> {
	const posts = await getSortedPosts();

	const allPostsData = (
		await Promise.all(
			posts.map(async (post) => ({
				...(await readingMeta(post)),
				id: post.id,
				title: post.data.title,
				description: post.data.description,
				published: post.data.published.getTime(),
				publishedDate: formatDateToYYYYMMDD(post.data.published),
				category: post.data.category || "",
				draft: post.data.draft,
				tags: post.data.password || post.data.draft ? [] : post.data.tags,
				password: !!post.data.password,
			})),
		)
	)
		// 日历按纯日期排序，忽略置顶
		.sort((a, b) => b.published - a.published);

	return new Response(JSON.stringify(allPostsData));
}
