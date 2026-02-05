import { GoogleGenAI, Type } from "@google/genai";
import { RiskAnalysisResult } from "../types/index.js";

export const analyzeProjectRisk = async (
  projectDescription: string,
  region: string
): Promise<RiskAnalysisResult> => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY 环境变量未设置");
  }

  // Initialize the AI client
  const ai = new GoogleGenAI({ apiKey });
  
  // Use gemini-3-pro-preview for complex reasoning tasks like deep risk analysis and compliance auditing
  const modelId = "gemini-3-pro-preview";
  
  const prompt = `
    你是一名专注于美洲市场（美国、加拿大、墨西哥、巴西、智利等）的跨境业务资深风控与合规专家。
    请针对以下项目在 "${region}" 地区的业务进行深度风险分析。
    
    项目描述: "${projectDescription}"

    请识别以下极具美洲市场特色的潜在风险：
    1. 政策与合规 (USMCA 协定、Section 301 关税、反补贴调查、巴西 ICMS/ISS 税收歧义、ANVISA/FCC/UL 认证准入)
    2. 物流与供应链 (CBP 美国海关查验、长滩/圣保罗港口拥堵、墨西哥跨境陆运安全、最后一公里合规)
    3. 财务与外汇 (美联储利率波动对 USD 的影响、BRL/MXN 汇率风险、反洗钱合规、本地支付渠道准入)
    4. 地缘政治与劳工 (美洲当地工会风险、USMCA 劳工条款审计、地缘冲突对供应链的次生影响)

    请提供结构化的风险评估，所有返回的文本内容必须使用简体中文。
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallRiskScore: { type: Type.INTEGER, description: "0 到 100, 100 代表极高风险" },
            riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High", "Critical"] },
            summary: { type: Type.STRING, description: "风险概况的执行摘要（中文）" },
            categories: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "类别名称（中文）" },
                  score: { type: Type.INTEGER, description: "0-100 类别特定风险分数" },
                  details: { type: Type.STRING, description: "识别的具体风险详情（中文）" },
                  mitigation: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: "降低风险的可行措施（中文）"
                  }
                },
                required: ["name", "score", "details", "mitigation"]
              }
            }
          },
          required: ["overallRiskScore", "riskLevel", "summary", "categories"]
        }
      }
    });

    // Access the .text property directly as it is a getter, not a method
    const jsonStr = response.text?.trim() || "{}";
    return JSON.parse(jsonStr) as RiskAnalysisResult;
  } catch (error) {
    console.error("Risk Analysis Error:", error);
    throw error;
  }
};

