/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const getTopicAnalysis = async (topic: string) => {
  const prompt = `
    你是一个专业的选题分析专家。请针对主题 "${topic}" 进行深度分析。
    请按以下 JSON 格式返回结果（不要包含 markdown 代码块标记）：
    {
      "summary": "简短摘要",
      "points": [
        {"title": "要点标题", "content": "详细内容"}
      ],
      "timeline": [
        {"date": "YYYY-MM-DD", "content": "事件内容"}
      ],
      "trend": [
        {"date": "MM-DD", "value1": 200, "value2": 50, "value3": 30}
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("Analysis failed:", error);
    return null;
  }
};
