export interface MessageData {
    id: string;
    senderName: string;
    recipientName: string;
    message: string;
    videoUrl?: string; // Can be a Veo generated URL or a user link
    theme: 'classic' | 'romance' | 'nature';
    interactionType: 'standard' | 'confession'; // New: Determines the UI on receiver end
    response?: {
        answer?: 'yes' | 'no';
        message?: string;
        timestamp: number;
    };
    createdAt: number;
}

export interface WizardState {
    step: number;
    senderName: string;
    recipientName: string;
    tone: string;
    customPrompt: string;
    generatedMessage: string;
    selectedVideoUrl: string;
    isGeneratingText: boolean;
    isGeneratingVideo: boolean;
}

// Extending window for the AI Studio Key selection
declare global {
    interface AIStudio {
        hasSelectedApiKey: () => Promise<boolean>;
        openSelectKey: () => Promise<void>;
    }

    interface Window {
        aistudio?: AIStudio;
    }
}