import OpenAI from "openai";
import { z } from "zod";
import { appConfig } from "@/lib/config";
import type { RadarAnalysis, RadarNote } from "@/lib/types";

const analysisSchema = z.object({
  summary: z.string(),
  viralPatterns: z.array(z.string()),
  titleFormulas: z.array(
    z.object({
      name: z.string(),
      formula: z.string(),
      examples: z.array(z.string()),
      whyItWorks: z.string()
    })
  ),
  shootingSuggestions: z.array(z.string()),
  talkingScript: z.string(),
  storyboard: z.array(
    z.object({
      scene: z.string(),
      visual: z.string(),
      narration: z.string(),
      durationSeconds: z.number()
    })
  ),
  risks: z.array(z.string())
});

export function createFallbackAnalysis(notes: RadarNote[]): RadarAnalysis {
  const topTitles = notes.slice(0, 5).map((note) => note.title).join("；");

  return {
    summary: `本轮共筛出 ${notes.length} 条高热内容。高频主题集中在可复制流程、普通人低门槛起步、AI工具变现路径和一人公司效率提升。代表标题：${topTitles}`,
    viralPatterns: [
      "把抽象机会改写成具体收益场景，例如从“AI工具”改成“用AI省下一个岗位”。",
      "标题里同时出现人群、结果和时间窗口，降低读者判断成本。",
      "正文结构倾向于先给反常识结论，再给步骤和证据。"
    ],
    titleFormulas: [
      {
        name: "人群 + 时间 + 结果",
        formula: "普通人/新手 + 用AI + 时间窗口 + 达成结果",
        examples: ["普通人用AI做副业，7天跑出第一单", "新手用AI做小红书，第一周怎么启动"],
        whyItWorks: "读者能快速判断自己是否适用，并对结果形成预期。"
      },
      {
        name: "反收藏清单",
        formula: "别再X了，真正有用的是Y",
        examples: ["别再收藏AI工具清单了，真正赚钱的是工作流"],
        whyItWorks: "制造轻微冲突，适合引出更具体的方法论。"
      }
    ],
    shootingSuggestions: [
      "开头3秒直接展示结果截图或流程图，不要先自我介绍。",
      "画面用电脑实操、白板拆解、收益/数据看板交替，增强可信度。",
      "结尾引导评论关键词，承接私域或下一条内容。"
    ],
    talkingScript:
      "开头3秒：\n" +
      "如果你还在收藏AI工具清单，先停一下。真正能赚钱的不是工具清单，而是你能不能把AI放进一个可交付的流程里。\n\n" +
      "痛点放大：\n" +
      "很多人学AI副业，第一步就走偏了。今天收藏一个绘图工具，明天试一个写作插件，后天又换一个自动剪辑软件。看起来很努力，但最后只得到一堆收藏夹，既没有作品，也没有客户，更没有收入。\n\n" +
      "反常识观点：\n" +
      "AI副业不是从工具开始，而是从需求开始。你先找到一个别人愿意付费解决的问题，再反过来选择AI工具。比如小红书博主缺选题，老板缺短视频脚本，课程老师缺课件，普通商家缺朋友圈文案。这些才是入口。\n\n" +
      "方法拆解：\n" +
      "普通人可以按三步走。第一步，选一个具体人群，不要写“所有人都能用AI”，而是写“知识博主怎么用AI一小时做出10个选题”。第二步，把交付物标准化，比如选题表、标题库、口播稿、分镜脚本。第三步，用AI批量生成初稿，再由你做判断、删改和包装。AI负责提效，你负责结果。\n\n" +
      "案例表达：\n" +
      "举个例子，如果你做“AI一人公司”内容，不要只讲某个工具多厉害。你可以直接展示：我今天用AI完成了选题、标题、脚本和分镜四件事，原本需要半天，现在30分钟完成。观众一看就知道，这不是概念，这是能复制的工作流。\n\n" +
      "结尾转化：\n" +
      "所以别再问哪个AI工具最赚钱。真正的问题是：你准备用AI帮谁解决什么问题。如果你想看我把这套流程拆成模板，评论区打“AI流程”，我下一条直接给你一个可以照着做的版本。",
    storyboard: [
      {
        scene: "开场钩子",
        visual: "屏幕展示热门笔记互动数据和关键词",
        narration: "最近AI副业内容为什么又爆了？核心不是工具，而是流程。",
        durationSeconds: 4
      },
      {
        scene: "问题放大",
        visual: "列出收藏工具清单但无法变现的常见误区",
        narration: "多数人卡在收藏和试用，缺少可复用的交付场景。",
        durationSeconds: 8
      },
      {
        scene: "方法拆解",
        visual: "三步流程图：需求、生产、反馈",
        narration: "把AI放进这三个环节，副业才会从灵感变成系统。",
        durationSeconds: 16
      }
    ],
    risks: ["样例数据仅用于验证系统，不代表真实平台趋势。", "真实数据接入需确认平台条款和授权边界。"]
  };
}

export async function analyzeHotNotes(notes: RadarNote[]): Promise<RadarAnalysis> {
  if (!appConfig.openaiApiKey) {
    return createFallbackAnalysis(notes);
  }

  try {
    const openai = new OpenAI({ apiKey: appConfig.openaiApiKey });
    const compactNotes = notes.slice(0, 30).map((note) => ({
      keyword: note.keyword,
      title: note.title,
      content: note.content.slice(0, 500),
      likeCount: note.likeCount,
      commentCount: note.commentCount,
      collectCount: note.collectCount,
      heatScore: note.heatScore
    }));

    const response = await openai.chat.completions.create({
      model: appConfig.openaiModel,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "你是资深小红书内容策略师和短视频编导。只输出严格 JSON，不要 Markdown。字段必须包含 summary, viralPatterns, titleFormulas, shootingSuggestions, talkingScript, storyboard, risks。"
        },
        {
          role: "user",
          content:
            "基于以下最近7天热门内容，提炼爆款规律、标题公式、拍摄建议、口播稿和短视频分镜。要求具体、可执行，避免空话。\n" +
            JSON.stringify(compactNotes, null, 2)
        }
      ]
    });

    const content = response.choices[0]?.message.content;
    if (!content) {
      return createFallbackAnalysis(notes);
    }

    return analysisSchema.parse(JSON.parse(content));
  } catch (error) {
    console.error("OpenAI analysis failed, using fallback analysis.", error);
    return createFallbackAnalysis(notes);
  }
}
