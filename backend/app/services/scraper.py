import httpx
import logging
from bs4 import BeautifulSoup
from typing import Dict, Any, Optional
from app.config import settings

logger = logging.getLogger(__name__)

class ScraperService:
    def __init__(self):
        self.api_key = settings.CONTEXT_DEV_API_KEY
        self.base_url = "https://api.context.dev/v1"

    async def scrape_markdown(self, url: str) -> str:
        """
        Scrapes a URL and returns clean markdown content.
        Uses Context.dev scraping API, falls back to raw HTTP + BeautifulSoup parsing if it fails.
        """
        if not url:
            return ""
            
        # 1. Try Context.dev Markdown Scraping API
        if self.api_key:
            try:
                markdown = await self._scrape_context_dev(url)
                if markdown:
                    logger.info(f"Successfully scraped markdown from {url} via Context.dev")
                    return markdown
            except Exception as e:
                logger.error(f"Context.dev scraping failed for {url}: {e}. Falling back to manual scraping.")

        # 2. Fallback: Manual scraping & text extraction
        try:
            return await self._scrape_manual(url)
        except Exception as e:
            logger.error(f"Manual scraping failed for {url}: {e}")
            return f"Failed to retrieve content from {url}."

    async def _scrape_context_dev(self, url: str) -> Optional[str]:
        headers = {
            "Authorization": f"Bearer {self.api_key}"
        }
        params = {
            "url": url,
            "includeLinks": "true",
            "includeImages": "false"
        }
        
        async with httpx.AsyncClient(timeout=15.0) as client:
            # Context.dev Markdown endpoint
            response = await client.get(
                f"{self.base_url}/web/scrape/markdown",
                headers=headers,
                params=params
            )
            
            # If standard endpoint returns 404, we try POST /web/scrape or GET /web/scrape/html
            if response.status_code == 404:
                import urllib.parse
                # Try fallback endpoint format
                response = await client.get(
                    f"{self.base_url}/web/scrape?url={urllib.parse.quote(url)}",
                    headers=headers
                )
                
            if response.status_code == 200:
                # The response could be direct markdown text or JSON with a markdown field
                try:
                    data = response.json()
                    if isinstance(data, dict):
                        return data.get("markdown") or data.get("content") or data.get("text")
                except ValueError:
                    # Not JSON, direct markdown text
                    return response.text
            else:
                logger.warning(f"Context.dev returned code {response.status_code}: {response.text}")
                
        return None

    async def _scrape_manual(self, url: str) -> str:
        headers = {
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        }
        async with httpx.AsyncClient(headers=headers, timeout=12.0, follow_redirects=True) as client:
            response = await client.get(url)
            response.raise_for_status()
            
            soup = BeautifulSoup(response.text, "html.parser")
            
            # Remove scripts, styles, head, footer, nav, ads
            for tag in soup(["script", "style", "nav", "footer", "header", "aside", "form"]):
                tag.decompose()
                
            # Extract clean text
            lines = (line.strip() for line in soup.get_text().splitlines())
            chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
            text = "\n".join(chunk for chunk in chunks if chunk)
            
            # Truncate if too long (to prevent token limit issues)
            max_chars = 25000
            if len(text) > max_chars:
                text = text[:max_chars] + "\n...[Content truncated due to length]..."
                
            return text

scraper_service = ScraperService()
