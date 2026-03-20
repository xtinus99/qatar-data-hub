import asyncio
import time
from concurrent.futures import ThreadPoolExecutor
from typing import Optional

from notebooklm_tools.core.client import NotebookLMClient
from notebooklm_tools.core.errors import (
    ArtifactNotReadyError,
    ClientAuthenticationError,
    RPCError,
)

_executor = ThreadPoolExecutor(max_workers=4)


def _get_client() -> NotebookLMClient:
    """Instantiate authenticated client. Raises ClientAuthenticationError if expired."""
    return NotebookLMClient()


async def create_notebook_async(title: str) -> tuple[str, str]:
    """Returns (notebook_id, notebook_url)."""
    loop = asyncio.get_event_loop()

    def _run():
        client = _get_client()
        notebook = client.create_notebook(title)
        nid = notebook.id
        url = f"https://notebooklm.google.com/notebook/{nid}"
        return nid, url

    return await loop.run_in_executor(_executor, _run)


async def add_source_async(notebook_id: str, text: str, title: str) -> None:
    """Add a text source to the notebook."""
    loop = asyncio.get_event_loop()

    def _run():
        client = _get_client()
        client.add_text_source(notebook_id, text=text, title=title)

    await loop.run_in_executor(_executor, _run)


async def create_report_async(notebook_id: str) -> str:
    """
    Trigger report creation and poll until ready. Returns markdown string.
    Raises TimeoutError if report not ready within 120 seconds.
    Raises ClientAuthenticationError if auth expired.
    """
    loop = asyncio.get_event_loop()

    def _run() -> str:
        client = _get_client()
        client.create_report(notebook_id, format_code="Briefing Doc", confirm=True)
        # Poll for completion — max 40 x 3s = 120s
        for _ in range(40):
            time.sleep(3)
            try:
                artifacts = client.poll_studio_status(notebook_id)
                for artifact in artifacts:
                    # Handle both object-style and dict-style artifact access
                    if hasattr(artifact, "type_code"):
                        type_code = artifact.type_code
                        status_code = str(artifact.status_code) if hasattr(artifact, "status_code") else ""
                    else:
                        type_code = artifact.get("type_code")
                        status_code = str(artifact.get("status_code", ""))
                    # Check for report type and complete status
                    if (
                        type_code == client.STUDIO_TYPE_REPORT
                        and status_code.endswith("COMPLETE")
                    ):
                        return client.download_report(notebook_id)
            except ArtifactNotReadyError:
                continue  # Expected — keep polling
        raise TimeoutError("Report generation timed out after 120s")

    return await loop.run_in_executor(_executor, _run)


async def check_auth_async() -> bool:
    """Check auth without network call. Returns True if auth appears valid."""
    loop = asyncio.get_event_loop()

    def _run() -> bool:
        try:
            from notebooklm_tools.core.auth import load_cached_tokens

            tokens = load_cached_tokens()
            if tokens is None:
                return False
            return not tokens.is_expired()
        except Exception:
            return False

    return await loop.run_in_executor(_executor, _run)
