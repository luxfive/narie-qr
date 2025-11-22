import { GoogleGenAI } from "@google/genai";

// Helper to ensure API Key selection for Veo
export const ensureApiKeySelected = async (): Promise<boolean> => {
    if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
            try {
                await window.aistudio.openSelectKey();
                return await window.aistudio.hasSelectedApiKey();
            } catch (e) {
                console.error("API Key selection failed or cancelled", e);
                return false;
            }
        }
        return true;
    }
    return true; // Fallback for envs where window.aistudio might not exist (dev), relying on process.env
};

export const generateGreeting = async (
    sender: string,
    recipient: string,
    tone: string,
    extraContext: string
): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
        Viết một lời chúc ngắn, chân thành và cảm động (khoảng 50-80 từ) bằng tiếng Việt.
        Người gửi: ${sender}.
        Người nhận: ${recipient}.
        Giọng văn: ${tone} (ví dụ: lãng mạn, hài hước, trang trọng, ấm áp).
        Bối cảnh thêm: ${extraContext}.
        Sản phẩm liên quan: Nến thơm Narie (gợi ý cảm giác thư giãn, ánh sáng, hương thơm).
        Chỉ trả về nội dung lời chúc, không thêm dấu ngoặc kép hay tiêu đề.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text?.trim() || "Chúc bạn một ngày tuyệt vời tràn ngập hương thơm và ánh sáng.";
    } catch (error) {
        console.error("Error generating greeting:", error);
        return "Chúc bạn luôn hạnh phúc và bình an bên ánh nến ấm áp của Narie.";
    }
};

export const generateMoodVideo = async (prompt: string): Promise<string | null> => {
    // Veo requires user-selected API key
    const keySelected = await ensureApiKeySelected();
    if (!keySelected) {
        throw new Error("Vui lòng chọn API Key để tiếp tục tạo video.");
    }

    // Must instantiate new client after key selection potentially happened
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const fullPrompt = `Cinematic, slow motion, high quality 1080p, aesthetic background video. ${prompt}. Soft lighting, cozy atmosphere, scented candles theme. No text.`;

    try {
        let operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: fullPrompt,
            config: {
                numberOfVideos: 1,
                resolution: '1080p',
                aspectRatio: '9:16' // Portrait for mobile viewing
            }
        });

        // Polling for completion
        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
            operation = await ai.operations.getVideosOperation({ operation: operation });
        }

        const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (videoUri) {
            // Append API key to the download URL as required by the documentation
            return `${videoUri}&key=${process.env.API_KEY}`;
        }
        return null;
    } catch (error) {
        console.error("Error generating video:", error);
        throw error;
    }
};