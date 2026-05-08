"""Registry of available voice agents.

The key is what the backend stores in LiveKit room metadata (`agent_type`);
the value is the Agent subclass to instantiate for that type.
"""

from .leetcode import LeetcodeAgent

AGENT_REGISTRY: dict[str, type] = {
    "leetcode": LeetcodeAgent,
}

__all__ = ["AGENT_REGISTRY", "LeetcodeAgent"]
