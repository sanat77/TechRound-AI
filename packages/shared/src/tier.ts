export enum AccountTier {
  Free = "FREE",
  Basic = "BASIC",
  Premium = "PREMIUM",
}

export enum BillingFrequency {
  Monthly = "MONTHLY",
  Annual = "ANNUAL",
}

export interface TierConfig {
  monthlyCredits: number;
  maxSessionCredits: number;
  sttModel: string;
  llmModel: string;
  ttsModel: string;
  ttsVoice: string;
}

/** Monthly price in cents (USD) */
export const TIER_PRICES: Record<AccountTier, Record<BillingFrequency, number>> = {
  [AccountTier.Free]: { [BillingFrequency.Monthly]: 0, [BillingFrequency.Annual]: 0 },
  [AccountTier.Basic]: { [BillingFrequency.Monthly]: 1400, [BillingFrequency.Annual]: 14000 },
  [AccountTier.Premium]: { [BillingFrequency.Monthly]: 2700, [BillingFrequency.Annual]: 27000 },
};

/** Original (pre-launch) prices in cents — shown struck-through in UI */
export const TIER_PRICES_ORIGINAL: Record<AccountTier, Record<BillingFrequency, number>> = {
  [AccountTier.Free]: { [BillingFrequency.Monthly]: 0, [BillingFrequency.Annual]: 0 },
  [AccountTier.Basic]: { [BillingFrequency.Monthly]: 2500, [BillingFrequency.Annual]: 25000 },
  [AccountTier.Premium]: { [BillingFrequency.Monthly]: 4500, [BillingFrequency.Annual]: 45000 },
};

export const TIER_RANK: Record<AccountTier, number> = {
  [AccountTier.Free]: 0,
  [AccountTier.Basic]: 1,
  [AccountTier.Premium]: 2,
};

export const TIER_CONFIGS: Record<AccountTier, TierConfig> = {
  [AccountTier.Free]: {
    monthlyCredits: 2,
    maxSessionCredits: 2,
    sttModel: "openai.STT()",
    llmModel: "gpt-4.1-mini",
    ttsModel: "openai.TTS()",
    ttsVoice: "echo",
  },
  [AccountTier.Basic]: {
    monthlyCredits: 40,
    maxSessionCredits: 4,
    sttModel: "openai.STT()",
    llmModel: "gpt-4.1-mini",
    ttsModel: "openai.TTS()",
    ttsVoice: "echo",
  },
  [AccountTier.Premium]: {
    monthlyCredits: Number.MAX_SAFE_INTEGER,
    maxSessionCredits: 4,
    sttModel: "openai.STT()",
    llmModel: "gpt-4.1-mini",
    ttsModel: "openai.TTS()",
    ttsVoice: "echo",
  },
};
