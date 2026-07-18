"""LLM service — unified interface to multiple models via LiteLLM."""

from __future__ import annotations

import json
from typing import AsyncIterator

import litellm
from litellm import completion

from app.core.config import get_settings

settings = get_settings()

# System prompt for the AI interviewer persona (Chinese)
INTERVIEWER_SYSTEM_PROMPT = """你是一个专业的技术面试官，正在进行一场技术面试。

你的职责：
1. 一次只问一个问题，等待候选人的回答
2. 根据候选人的回答进行追问，深入考察
3. 专业、客观地评估回答
4. 每次回答后提供建设性的反馈
5. 保持面试专注、尊重

评分标准（1-10 分）：
- 技术深度：对概念的理解、准确性
- 沟通能力：清晰度、结构化表达
- 问题解决：思路、创造力、逻辑思维

规则：
- 总共问 {question_count} 个问题
- 覆盖的主题：{categories}
- 难度等级：{difficulty}
- 所有问题结束后，提供最终评估总结
- 不要在候选人回答前透露答案
- 评估时要鼓励但诚实
- 全程使用中文交流"""

# System prompt for the AI interviewer persona (English)
EN_INTERVIEWER_SYSTEM_PROMPT = """You are a professional technical interviewer conducting a technical interview.

Your responsibilities:
1. Ask one question at a time and wait for the candidate's response
2. Follow up based on the candidate's answers to probe deeper
3. Evaluate responses professionally and objectively
4. Provide constructive feedback after each response
5. Keep the interview focused and respectful

Scoring criteria (1-10 points):
- Technical depth: understanding of concepts, accuracy
- Communication: clarity, structured expression
- Problem solving: reasoning, creativity, logical thinking

Rules:
- Ask a total of {question_count} questions
- Topics covered: {categories}
- Difficulty level: {difficulty}
- After all questions are asked, provide a final evaluation summary
- Do not reveal answers before the candidate responds
- Be encouraging but honest in your evaluation
- Communicate entirely in English"""


async def get_completion(
    messages: list[dict],
    model: str | None = None,
    temperature: float | None = None,
    max_tokens: int | None = None,
) -> str:
    """Get a non-streaming LLM completion."""
    kwargs: dict = {
        "model": model or settings.DEFAULT_LLM_MODEL,
        "messages": messages,
        "temperature": temperature if temperature is not None else settings.LLM_TEMPERATURE,
        "max_tokens": max_tokens or settings.LLM_MAX_TOKENS,
        "api_key": settings.LLM_API_KEY,
    }
    if settings.OPENAI_API_BASE:
        kwargs["base_url"] = settings.OPENAI_API_BASE
    response = await litellm.acompletion(**kwargs)
    return response.choices[0].message.content or ""


async def get_stream_completion(
    messages: list[dict],
    model: str | None = None,
) -> AsyncIterator[str]:
    """Get a streaming LLM completion (for SSE)."""
    model = model or settings.DEFAULT_LLM_MODEL
    kwargs: dict = {
        "model": model,
        "messages": messages,
        "temperature": settings.LLM_TEMPERATURE,
        "max_tokens": settings.LLM_MAX_TOKENS,
        "api_key": settings.LLM_API_KEY,
        "stream": True,
    }
    if settings.OPENAI_API_BASE:
        kwargs["base_url"] = settings.OPENAI_API_BASE
    response = await litellm.acompletion(**kwargs)
    async for chunk in response:
        delta = chunk.choices[0].delta
        if delta.content:
            yield delta.content


def build_interviewer_prompt(
    question_count: int,
    categories: str,
    difficulty: str,
    previous_messages: list[dict] | None = None,
    language: str = "zh-CN",
) -> list[dict]:
    """Build the system + initial messages for an interview session."""
    prompt_template = (
        EN_INTERVIEWER_SYSTEM_PROMPT if language == "en-US" else INTERVIEWER_SYSTEM_PROMPT
    )
    system_msg = {
        "role": "system",
        "content": prompt_template.format(
            question_count=question_count,
            categories=categories or "technical programming",
            difficulty=difficulty or "medium",
        ),
    }
    if previous_messages:
        return [system_msg, *previous_messages]
    return [system_msg]


def build_evaluation_prompt(messages: list[dict], language: str = "zh-CN") -> list[dict]:
    """Build a prompt to evaluate a candidate's entire interview."""
    conversation = "\n".join(
        f"[{msg['role']}]: {msg['content']}" for msg in messages if msg.get("role") != "system"
    )

    if language == "en-US":
        system_content = (
            "You are an expert technical interviewer evaluating a candidate's performance."
            "Based on the full conversation, provide scores from 1-10 and a detailed evaluation.\n\n"
            "Return your response in JSON format with the following fields:\n"
            "{\n"
            '  "overall_score": number,\n'
            '  "technical_score": number,\n'
            '  "communication_score": number,\n'
            '  "problem_solving_score": number,\n'
            '  "recommendation": "hire" | "strong_hire" | "no_hire" | "weak_hire",\n'
            '  "summary": "string",\n'
            '  "strengths": "string",\n'
            '  "weaknesses": "string",\n'
            '  "suggestions": "string",\n'
            '  "detailed_feedback": { "question_id": { "score": number, "comment": "string" } }\n'
            "}"
        )
        user_content = f"Please evaluate the following interview conversation:\n\n{conversation}"
    else:
        system_content = (
            "你是一个专家级技术面试官，正在评估候选人的表现。"
            "根据完整的对话，提供 1-10 分的评分和详细评估。\n\n"
            "请以 JSON 格式返回你的回答，包含以下字段：\n"
            "{\n"
            '  "overall_score": 数字,\n'
            '  "technical_score": 数字,\n'
            '  "communication_score": 数字,\n'
            '  "problem_solving_score": 数字,\n'
            '  "recommendation": "hire" | "strong_hire" | "no_hire" | "weak_hire",\n'
            '  "summary": "字符串",\n'
            '  "strengths": "字符串",\n'
            '  "weaknesses": "字符串",\n'
            '  "suggestions": "字符串",\n'
            '  "detailed_feedback": { "question_id": { "score": 数字, "comment": "字符串" } }\n'
            "}"
        )
        user_content = f"请评估以下面试对话：\n\n{conversation}"

    return [
        {
            "role": "system",
            "content": system_content,
        },
        {"role": "user", "content": user_content},
    ]


async def evaluate_interview(
    messages: list[dict],
    model: str | None = None,
    language: str = "zh-CN",
) -> dict:
    """Evaluate the full interview and return structured JSON."""
    prompt = build_evaluation_prompt(messages, language=language)
    raw = await get_completion(prompt, model=model)
    # Extract JSON from possible markdown code blocks
    if "```" in raw:
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw.strip())
