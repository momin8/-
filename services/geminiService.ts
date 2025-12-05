import { GoogleGenAI } from "@google/genai";
import { RemovalMode } from "../types";

// Helper to strip base64 header
const stripBase64Header = (base64String: string) => {
  return base64String.replace(/^data:image\/\w+;base64,/, "");
};

// Helper to get mime type
const getMimeType = (base64String: string) => {
  const match = base64String.match(/^data:(image\/\w+);base64,/);
  return match ? match[1] : "image/jpeg";
};

export const removeWatermark = async (
  imageBase64: string,
  mode: RemovalMode,
  customInstruction?: string
): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing in environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Determine the prompt based on the mode
  let promptText = "";
  
  if (mode === RemovalMode.AUTO) {
    promptText = "Edit this image to remove all watermarks, logos, timestamps, and text overlays. Reconstruct the background seamlessly. Return the edited image.";
  } else {
    promptText = `Edit this image. Instruction: ${customInstruction}. Return the edited image.`;
  }

  try {
    const mimeType = getMimeType(imageBase64);
    const rawBase64 = stripBase64Header(imageBase64);

    // Correct order: Image first, then text prompt for editing tasks often works better or is required by some endpoints
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: rawBase64,
            },
          },
          {
            text: promptText,
          },
        ],
      },
    });

    let textResponse = "";

    // Parse response for image
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          // Construct valid base64 string for <img> tag
          return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
        if (part.text) {
          textResponse += part.text;
        }
      }
    }

    // If we are here, no image was found.
    // Throw the text response if available to help user understand why (e.g. refusal)
    if (textResponse) {
      console.warn("AI returned text instead of image:", textResponse);
      throw new Error(`AI 未能生成图片。回应: ${textResponse}`);
    }

    throw new Error("AI 未返回任何数据。可能是图片格式不被支持或触发了安全拦截。");
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    // Format error for display
    let errMsg = error.message || "处理失败";
    if (errMsg.includes("SAFETY") || errMsg.includes("blocked")) {
        errMsg = "图片内容触发了安全策略，无法处理。";
    }
    throw new Error(errMsg);
  }
};