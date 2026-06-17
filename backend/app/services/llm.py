import json
import logging
from typing import Type, TypeVar, Optional
from pydantic import BaseModel
from app.config import settings

logger = logging.getLogger(__name__)

T = TypeVar("T", bound=BaseModel)

class LLMService:
    def __init__(self):
        self._init_clients()
        
    def _init_clients(self):
        self.openai_client = None
        self.anthropic_client = None
        self.gemini_available = False
        
        # Initialize OpenAI if key is available
        if settings.OPENAI_API_KEY:
            try:
                import openai
                self.openai_client = openai.AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
                logger.info("OpenAI client initialized.")
            except ImportError:
                logger.warning("openai package not installed.")
                
        # Initialize Anthropic if key is available
        if settings.ANTHROPIC_API_KEY:
            try:
                import anthropic
                self.anthropic_client = anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
                logger.info("Anthropic client initialized.")
            except ImportError:
                logger.warning("anthropic package not installed.")

        # Initialize Gemini if key is available
        if settings.GEMINI_API_KEY:
            try:
                import google.generativeai as genai
                genai.configure(api_key=settings.GEMINI_API_KEY)
                self.gemini_available = True
                logger.info("Gemini SDK configured.")
            except ImportError:
                logger.warning("google-generativeai package not installed.")
                
    async def generate_text(self, prompt: str, system_instruction: Optional[str] = None) -> str:
        """
        Generates general text from the first available LLM provider.
        """
        # Try Gemini first
        if self.gemini_available:
            try:
                import google.generativeai as genai
                model = genai.GenerativeModel(
                    model_name="gemini-1.5-flash",
                    system_instruction=system_instruction
                )
                response = await model.generate_content_async(prompt)
                return response.text
            except Exception as e:
                logger.error(f"Gemini generation failed: {e}. Trying next provider...")

        # Try OpenAI next
        if self.openai_client:
            try:
                messages = []
                if system_instruction:
                    messages.append({"role": "system", "content": system_instruction})
                messages.append({"role": "user", "content": prompt})
                
                response = await self.openai_client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=messages,
                    temperature=0.2
                )
                return response.choices[0].message.content or ""
            except Exception as e:
                logger.error(f"OpenAI generation failed: {e}. Trying next provider...")

        # Try Anthropic next
        if self.anthropic_client:
            try:
                system = system_instruction or ""
                response = await self.anthropic_client.messages.create(
                    model="claude-3-5-sonnet-20241022",
                    max_tokens=4000,
                    system=system,
                    messages=[{"role": "user", "content": prompt}]
                )
                # Parse text block
                return "".join([block.text for block in response.content if hasattr(block, 'text')])
            except Exception as e:
                logger.error(f"Anthropic generation failed: {e}.")

        # Ultimate fallback: raise exception or mock/simulate if running local tests
        raise RuntimeError("No LLM clients available or configured. Set OPENAI_API_KEY, GEMINI_API_KEY, or ANTHROPIC_API_KEY.")

    async def generate_json(self, prompt: str, response_model: Type[T], system_instruction: Optional[str] = None) -> T:
        """
        Generates structured JSON output conforming to a Pydantic model.
        """
        # Try OpenAI Structured Outputs first as it is very reliable
        if self.openai_client:
            try:
                messages = []
                if system_instruction:
                    messages.append({"role": "system", "content": system_instruction})
                messages.append({"role": "user", "content": prompt})
                
                response = await self.openai_client.beta.chat.completions.parse(
                    model="gpt-4o-mini",
                    messages=messages,
                    response_format=response_model,
                    temperature=0.1
                )
                parsed = response.choices[0].message.parsed
                if parsed:
                    return parsed
            except Exception as e:
                logger.error(f"OpenAI structured output failed: {e}. Trying next provider...")

        # Try Gemini Structured Output next
        if self.gemini_available:
            try:
                import google.generativeai as genai
                from google.generativeai.types import GenerateContentConfig
                
                model = genai.GenerativeModel(
                    model_name="gemini-1.5-flash",
                    system_instruction=system_instruction
                )
                # Call with schema config
                response = await model.generate_content_async(
                    prompt,
                    config=genai.GenerationConfig(
                        response_mime_type="application/json",
                        response_schema=response_model
                    )
                )
                data = json.loads(response.text)
                return response_model.model_validate(data)
            except Exception as e:
                logger.error(f"Gemini structured output failed: {e}. Trying next provider...")

        # Fallback using prompt instruction and direct JSON parsing
        enhanced_prompt = (
            f"{prompt}\n\n"
            f"You MUST return ONLY a JSON object matching this schema:\n"
            f"{json.dumps(response_model.model_json_schema())}\n"
            f"Do not include markdown code block markers (like ```json) in your response, return raw JSON string."
        )
        
        raw_text = await self.generate_text(enhanced_prompt, system_instruction)
        # Clean text if the LLM still wrapped it in markdown
        cleaned = raw_text.strip()
        if cleaned.startswith("```"):
            lines = cleaned.split("\n")
            if lines[0].startswith("```"):
                lines = lines[1:]
            if lines[-1] == "```":
                lines = lines[:-1]
            cleaned = "\n".join(lines).strip()
            
        try:
            parsed_json = json.loads(cleaned)
            return response_model.model_validate(parsed_json)
        except Exception as e:
            logger.error(f"JSON validation failed: {e}. Raw response: {cleaned}")
            raise e

llm_service = LLMService()
