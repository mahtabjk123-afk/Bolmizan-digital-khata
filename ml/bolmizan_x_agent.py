import asyncio
from typing import Literal
from pydantic import BaseModel, Field
from pydantic_ai import Agent

class SovereignAction(BaseModel):
    target: Literal["B2B_TREASURY", "HUMANOID_ROBOT_SIM"]
    action_code: str = Field(description="Deterministic action for MCP or MuJoCo/Isaac Lab")
    fraud_safe: bool
    confidence: float

bolmizan_x = Agent(
    "openai:gpt-4o-mini",
    output_type=SovereignAction,
    system_prompt="Convert edge voice transcripts or B2B requests into verified JSON commands for Autonomous Treasury or MuJoCo/Isaac Lab Robotics."
)

async def main():
    res = await bolmizan_x.run("Edge Voice: Robot unit 1 pick crate A4 offline and verify integrity.")
    print(res.output.model_dump_json(indent=2))

if __name__ == "__main__":
    asyncio.run(main())
