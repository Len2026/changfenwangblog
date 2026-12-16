import type { FriendLink, FriendsPageConfig } from "../types/friendsConfig";

// 可以在src/content/spec/friends.md中编写友链页面下方的自定义内容

// 友链页面配置
export const friendsPageConfig: FriendsPageConfig = {
    // 页面标题，如果留空则使用 i18n 中的翻译
    title: "",

    // 页面描述文本，如果留空则使用 i18n 中的翻译
    description: "",

    // 是否显示底部自定义内容（friends.mdx 中的内容）
    showCustomContent: true,

    // 是否显示评论区，需要先在commentConfig.ts启用评论系统
    showComment: true,

    // 是否开启随机排序配置，如果开启，就会忽略权重，构建时进行一次随机排序
    randomizeSort: false,
};

// 友链配置
export const friendsConfig: FriendLink[] = [
    {
        title: "夏夜流萤",
        imgurl:
            "https://weavatar.com/avatar/d252655d40d6874417a720bad0a6c5f77f8f6a1fd2f882f8f338402dc37e4190?s=640",
        desc: "飞萤之火自无梦的长夜亮起，绽放在终竟的明天。",
        siteurl: "https://blog.cuteleaf.cn",
        tags: ["Blog"],
        weight: 100, // 权重，数字越大排序越靠前
        enabled: true, // 是否启用
    },
    {
        title: "Firefly Docs",
        imgurl: "https://docs-firefly.cuteleaf.cn/logo.png",
        desc: "Firefly主题模板文档",
        siteurl: "https://docs-firefly.cuteleaf.cn",
        tags: ["Docs"],
        weight: 99,
        enabled: true,
    },
    {
        title: "Astro",
        imgurl: "https://avatars.githubusercontent.com/u/44914786?v=4&s=640",
        desc: "The web framework for content-driven websites. ⭐️ Star to support our work!",
        siteurl: "https://github.com/withastro/astro",
        tags: ["Framework"],
        weight: 98,
        enabled: true,
    },
    {
        title: "萌博客",
        imgurl: "https://moe.blog/content/templates/moetheme/images/tx.webp",
        desc: "萌萌的萌博客，欢迎访问！",
        siteurl: "https://moe.blog",
        tags: ["Blog"],
        weight: 1,
        enabled: true,
    },
    {
        title: "furinafans",
        imgurl: "https://furinafans.com/_astro/avatar.CmRtaOLc_Z4qUwo.webp",
        desc: "你记得花，花就开，你记得我，我就在",
        siteurl: "https://furinafans.com",
        tags: ["Blog"],
        weight: 2,
        enabled: true,
    },
    {
        title: "JustPureH2O",
        imgurl: "https://justpureh2o.cn/avatar.jpg",
        desc: "穷方圆平直之情，尽规矩准绳之用",
        siteurl: "https://justpureh2o.cn/",
        tags: ["Blog"],
        weight: 3,
        enabled: true,
    },
    {
        title: "左沐の手册",
        imgurl: "https://tu.mstzuomu.space/file/头像/1786942479049_azumahead.jpg",
        desc: "热爱是拯救无趣人生的唯一途径",
        siteurl: "https://azuma.mstzuomu.space",
        tags: ["Blog"],
        weight: 4,
        enabled: true,
    },
    {
        title: "萧小晓",
        imgurl: "https://blog.lxlovo.top/assets/img/avatar.jpg?v=1.6.0",
        desc: "一个爱写文的菜鸡。",
        siteurl: "https://blog.lxlovo.top",
        tags: ["Blog"],
        weight: 5,
        enabled: true,
    },
    {
        title: "ZhiJing’s Blog",
        imgurl: "https://iwexe.top/avatar.webp",
        desc: "Go with the flow.",
        siteurl: "https://iwexe.top",
        tags: ["Blog"],
        weight: 6,
        enabled: true,
    },
    {
        title: "Odd.G | 奇怪先生",
        imgurl: "https://www.3181314.xyz/icon.jpeg",
        desc: "Odd Gentleman的个人博客，记录思考、技术与生活碎片。",
        siteurl: "https://www.3181314.xyz",
        tags: ["Blog"],
        weight: 7,
        enabled: true,
    },
    {
        title: "池泛の小窝",
        imgurl: "https://chortle.asia/uploads/image/avater_1786082652615.jpg",
        desc: "山水有相逢，来日皆可期",
        siteurl: "https://chortle.asia",
        tags: ["Blog"],
        weight: 8,
        enabled: true,
    },
    {
        title: "Muyu の 小窝",
        imgurl: "https://muyuimg.cc.cd/file/blog/1788157305659_maomao.gif",
        desc: "永远相信美好的事情即将发生",
        siteurl: "https://muyudada.dpdns.org",
        tags: ["Blog"],
        weight: 9,
        enabled: true,
    },
    {
        title: "张萌萌",
        imgurl: "https://blog.nw177.cn/assets/avatar.webp",
        desc: "春风得意马蹄疾 一日看尽长安花",
        siteurl: "https://blog.nw177.cn",
        tags: ["Blog"],
        weight: 10,
        enabled: true,
    },
    {
        title: "氵工的博客",
        imgurl: "https://www.729dhs.site/img/avatar.webp",
        desc: "单片机开发、Linux、机器人与嵌入式项目的学习笔记与实践记录",
        siteurl: "https://www.729dhs.site",
        tags: ["Blog"],
        weight: 11,
        enabled: true,
    },
    {
        title: "DcElysion",
        imgurl: "https://blog.dcelysion.cn/avatar.jpg",
        desc: "唯有那份炫目，未曾忘却",
        siteurl: "https://blog.dcelysion.cn/",
        tags: ["Blog"],
        weight: 12,
        enabled: true,
    },
    {
        title: "Blyの小破站～",
        imgurl: "https://blyciallo.com/assets/avatar.jpg",
        desc: "曼波波波～",
        siteurl: "https://blyciallo.com",
        tags: ["Blog"],
        weight: 13,
        enabled: true,
    },
    {
        title: "年华",
        imgurl: "https://q1.qlogo.cn/g?b=qq&nk=1323860289&s=640",
        desc: "分享生活和技术。",
        siteurl: "https://blog.amamo.top",
        tags: ["Blog"],
        weight: 14,
        enabled: true,
    },
];

// 获取启用的友链并进行排序
export const getEnabledFriends = (): FriendLink[] => {
    const friends = friendsConfig.filter((friend) => friend.enabled);

    if (friendsPageConfig.randomizeSort) {
        return friends.sort(() => Math.random() - 0.5);
    }

    return friends.sort((a, b) => b.weight - a.weight);
};
