export type AccountTier = "FREE" | "BASIC" | "PREMIUM";

export interface TierConfig {
  monthlyCredits: number; // total credits available per billing period
  maxSessionCredits: number; // max credits per single session
  sttModel: string;
  llmModel: string;
  ttsModel: string;
  ttsVoice: string;
}

export const TIER_CONFIGS: Record<AccountTier, TierConfig> = {
  FREE: {
    monthlyCredits: 2,
    maxSessionCredits: 2,
    sttModel: "openai.STT()",
    llmModel: "gpt-4.1-mini",
    ttsModel: "openai.TTS()",
    ttsVoice: "echo",
  },
  BASIC: {
    monthlyCredits: 40,
    maxSessionCredits: 4,
    sttModel: "openai.STT()",
    llmModel: "gpt-4.1-mini",
    ttsModel: "openai.TTS()",
    ttsVoice: "echo",
  },
  PREMIUM: {
    monthlyCredits: Number.MAX_SAFE_INTEGER,
    maxSessionCredits: 4,
    sttModel: "openai.STT()",
    llmModel: "gpt-4.1-mini",
    ttsModel: "openai.TTS()",
    ttsVoice: "echo",
  },
};
