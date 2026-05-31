import type { ContentSourceAdapter } from "@/lib/sources/types";
import type { RadarNote } from "@/lib/types";

const titleSeeds = [
  "普通人用AI做副业，第一周我是这样启动的",
  "别再收藏AI工具清单了，真正赚钱的是这个流程",
  "一个人公司如何用AI省掉3个岗位",
  "我用AI做小红书选题，7天跑出第一条爆款",
  "个人IP起号别硬憋人设，先做这个内容飞轮",
  "创业早期最该自动化的5件事"
];

export const mockSourceAdapter: ContentSourceAdapter = {
  name: "mock",
  async fetchRecentHotNotes({ keyword, since, limit }) {
    const now = Date.now();

    return Array.from({ length: limit }, (_, index): RadarNote => {
      const ageHours = 8 + index * 5;
      const publishedAt = new Date(Math.max(since.getTime(), now - ageHours * 60 * 60 * 1000));
      const base = 1800 - index * 53 + keyword.length * 37;

      return {
        sourceNoteId: `mock-${keyword}-${index}`,
        keyword,
        title: `${titleSeeds[index % titleSeeds.length]}｜${keyword}`,
        authorName: ["AI增长叔", "一人公司实验室", "副业拆解员", "工具效率派"][index % 4],
        content:
          `这是一条围绕「${keyword}」的样例热门笔记，用来验证雷达系统的分析链路。` +
          "内容结构包含痛点、反常识观点、具体操作步骤、结果截图和评论区引导。",
        noteUrl: null,
        coverUrl: null,
        likeCount: Math.max(80, base + index * 17),
        commentCount: Math.max(15, Math.round(base / 18) + index * 3),
        collectCount: Math.max(30, Math.round(base / 7) - index * 4),
        publishedAt: publishedAt.toISOString()
      };
    });
  }
};
