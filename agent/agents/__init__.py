from .leetcode import LeetcodeAgent

AGENT_REGISTRY: dict[str, type] = {
    "leetcode": LeetcodeAgent,
}

__all__ = ["AGENT_REGISTRY", "LeetcodeAgent"]
