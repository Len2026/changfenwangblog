---

title: 认识一下 LangChain 一家：LangChain、LangGraph、LangSmith 是什么关系
published: 2026-12-11
description: 这篇先做个家族介绍：它是一个人业余时间做出来的项目，创始人 Harrison Chase 与 Ankush Gola；LangChain 管组件、LangGraph 管流程、LangSmith 管观测；顺带说清它们的社区在哪里、还活不活跃。
image: "./cover.webp"
tags: [LangChain, LangGraph, LangSmith, Agent, 学习笔记]
category: 大模型应用开发
slug: meet-the-langchain-family
series: 大模型学习笔记
seriesOrder: 1
draft: false

---

# 认识一下 LangChain 一家：LangChain、LangGraph、LangSmith 是什么关系

## 一、它是一个人业余时间做出来的

先讲来历，这段历史挺有意思。

2022 年底，一个叫 **Harrison Chase** 的工程师把 LangChain 当成个人业余项目做了出来——就是一个 Python 包，从他自己的 GitHub 账号发出去，没有公司、没有宏大计划。他的想法也很朴素：那段时间他参加了不少生成式 AI 的线下聚会，发现大家做大模型应用时，总在重复造同样的轮子——接模型、拼提示词、连外部数据和工具——那不如把这些共用的部分抽出来，做成可以组合的组件。

然后 ChatGPT 发布了，开发者一下子涌进来，这个业余项目就爆了。

2023 年初，Chase 拉上他在 Robust Intelligence 的前同事 **Ankush Gola**，正式创立了 LangChain 公司，Chase 任 CEO。所以记住两个名字就行：

| 人物 | 角色 |
| --- | --- |
| Harrison Chase | LangChain 的创造者、联合创始人兼 CEO |
| Ankush Gola | 联合创始人 |

而 LangGraph 没有单独的创始人——它和 LangChain、LangSmith 一样，都是这家公司的产品。下面就一个一个说。

## 二、家族成员：各管一段

### 1. LangChain：管组件

LangChain 本体是一个组件框架。它提供的是一堆可以拼装的标准件：

- 各种大模型的统一调用接口（换模型不用重写业务代码）
- 提示词模板、输出解析（把模型返回整理成程序能用的结构）
- 文档加载、文本切片、向量检索等 RAG 常用组件
- 工具（Tool）的定义方式，让模型能调用外部函数
- 用这些组件把一次调用串起来的「链」，以及在链之上组装的 Agent

一句话：**LangChain 解决的是「零件」问题**——做大模型应用要用的零件，它尽量都给你备齐，并且接口统一。

### 2. LangGraph：管流程

用着用着大家发现一个问题：真实业务里的 Agent 不是一条直线走到底的。它要循环、要分支、要记住中间状态、某一步失败了要重试、人还要能在中间插一脚确认——链式结构管不住这种流程。

于是这家公司推出了 LangGraph。它的做法是把流程画成一张**状态图**：

- 每个处理步骤是一个**节点**（Node），就是一个普通函数
- 节点之间用**边**（Edge）连接，决定下一步去哪，也可以按条件分岔
- 所有节点共享一份**状态**（State），每过一个节点就更新一次
- 图可以循环，可以中断等待人工确认，也能把状态存下来断点续跑

一句话：**LangGraph 解决的是「流程」问题**——步骤之间的走向、状态和可靠性归它管。比如一个知识库导入流程就可以画成一张这样的状态图：PDF 进来，经过解析、切片、向量化，一步步走到入库。

顺带一提，LangChain 和 LangGraph 在 2025 年 10 月一起发布了 1.0，算是这套生态正式「成年」的标志。

### 3. LangSmith：管观测

应用跑起来之后还有第三个问题：模型到底答了什么、哪一步慢了、哪一步出错了、改一版提示词效果是变好还是变坏？靠 print 和日志很难看清。

LangSmith 就是这家公司的商业平台，专门做这件事：链路追踪（每一步调用都看得见）、评估（拿测试集批量跑分）和部署相关的能力。它是闭源收费的，和前两个开源框架不同。

### 4. 附带一提：Deep Agents

这是他们较新的一个包，定位是在 LangGraph 之上再封一层「开箱即用的 Agent 骨架」，把任务规划、子 Agent、文件系统这类常见需求预先搭好。这里只做登记。

## 三、LangChain 和 LangGraph，到底怎么分工

这是新手最容易混的地方，总结成一张表：

| 问题 | 归谁 |
| --- | --- |
| 怎么调模型、怎么拼提示词、怎么解析输出 | LangChain |
| 怎么接检索、怎么定义工具 | LangChain |
| 步骤之间怎么走、能不能循环和分岔 | LangGraph |
| 中间状态存哪、失败了怎么重试 | LangGraph |
| 人工确认插在哪一步 | LangGraph |
| 上线后怎么看每一步跑了什么 | LangSmith |

有个判断口诀：**问题是「零件和接口」，找 LangChain；问题是「状态和走向」，找 LangGraph。**

## 四、社区在哪里，还活跃吗

真遇到框架层面的坑，能找到人的地方有这几个：

- **官方 Discord**（discord.gg/langchain）：LangChain 和 LangGraph 共用一个社区，没有单独的 LangGraph 服务器，答疑和讨论都在这里，活跃度很高
- **官方论坛 LangChain Forum**：分官方动态、开源框架求助、LangSmith 求助、课程讨论几个区，适合需要留痕的长问题
- **GitHub**（langchain-ai 组织）：两个框架的仓库都在持续发版，确定是 bug 的问题走 issue，不要只在聊天里喊
- **LangChain Academy**：官方的免费课程，学 LangGraph 的系统入口之一
- 官方博客、X 和 YouTube：跟版本更新和新特性用的

国内目前没有官方中文社区，主要靠掘金、CSDN、B站的教程和各种微信群，质量参差。中文资料搜不到或者说法互相打架时，直接去 Discord 和论坛用英文关键词搜，命中率明显更高。

## 参考

- LangChain 官方 About 页：https://www.langchain.com/about
- LangChain 官方文档：https://docs.langchain.com
- LangChain 官方 Discord：https://discord.gg/langchain
- LangChain GitHub 组织：https://github.com/langchain-ai

——户目怀南，2026 年 12 月 1 日