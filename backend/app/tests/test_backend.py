import asyncio
import sys
import os

# Add parent directory to sys.path so we can import app modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.database import engine, SessionLocal, Base
from app.services.agent import agent_orchestrator
from app.services.scraper import scraper_service

async def test_context_dev_connection():
    print("Testing Context.dev Markdown Scraping API connection...")
    test_url = "https://example.com"
    try:
        markdown = await scraper_service.scrape_markdown(test_url)
        if markdown and "Example Domain" in markdown:
            print("SUCCESS: Context.dev successfully returned Markdown for https://example.com!")
            print(f"Sample length: {len(markdown)} characters.")
            return True
        else:
            print(f"WARNING: Scrape returned unexpected result: {markdown[:200] if markdown else 'None'}")
            return False
    except Exception as e:
        print(f"FAILED: Context.dev scraping API encountered an exception: {e}")
        return False

async def test_agent_orchestrator_stream():
    print("\nTesting AgentOrchestrator SSE flow...")
    # Setup SQLite tables
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    test_query = "How many AirPods were sold this year?"
    received_steps = []
    
    try:
        # Run orchestrator
        async for event in agent_orchestrator.run_research(test_query, db):
            # Parse event data:
            if event.startswith("data: "):
                import json
                data = json.loads(event[6:].strip())
                step = data.get("step")
                received_steps.append(step)
                print(f"Received SSE Stream Step: {step}")
                
        expected_steps = ["init", "status", "plan", "queries", "search_results", "scraping", "evidence", "synthesis", "complete"]
        
        # Verify step progression
        all_passed = True
        for step in expected_steps:
            if step in received_steps:
                print(f"✓ Checked step: {step}")
            else:
                print(f"✗ Missing step: {step}")
                all_passed = False
                
        if all_passed:
            print("\nSUCCESS: All SSE workflow stream steps emitted successfully!")
            return True
        else:
            print("\nFAILED: Some steps were missing from SSE flow.")
            return False
    except Exception as e:
        print(f"FAILED: Agent orchestrator threw exception: {e}")
        return False
    finally:
        db.close()

async def main():
    # Make sure we have mock/env keys set for testing if not set
    if not os.environ.get("GEMINI_API_KEY") and not os.environ.get("OPENAI_API_KEY") and not os.environ.get("ANTHROPIC_API_KEY"):
        # Temporarily use a mock configuration or alert
        print("ALERT: No LLM API key set in environment. Standardizing fallback testing.")
        
    context_ok = await test_context_dev_connection()
    agent_ok = await test_agent_orchestrator_stream()
    
    if context_ok and agent_ok:
        print("\nAll integration tests passed successfully!")
        sys.exit(0)
    else:
        print("\nSome tests failed. Check configurations.")
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(main())
