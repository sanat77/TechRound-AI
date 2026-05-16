"""Tier-based model configuration. Mirrors packages/shared/src/tier.ts."""

TIER_CONFIGS = {
    "FREE": {
        "stt_model": None,  # default openai.STT()
        "llm_model": "gpt-4.1-mini",
        "tts_voice": "echo",
        "tts_speed": 1.0,
    },
    "BASIC": {
        "stt_model": None,
        "llm_model": "gpt-4.1-mini",
        "tts_voice": "echo",
        "tts_speed": 1.0,
    },
    "PREMIUM": {
        "stt_model": None,
        "llm_model": "gpt-4.1-mini",
        "tts_voice": "echo",
        "tts_speed": 1.0,
    },
}

DEFAULT_TIER = "FREE"
