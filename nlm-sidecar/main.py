import asyncio

from fastapi import BackgroundTasks, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

from jobs import (
    create_notebook_job,
    create_report_job,
    get_notebook_job,
    get_report_job,
)
from nlm_runner import (
    add_source_async,
    check_auth_async,
    create_notebook_async,
    create_report_async,
)
from notebooklm_tools.core.errors import ClientAuthenticationError, RPCError

app = FastAPI(title="NLM Sidecar", version="1.0.0")

# Allow requests from the Next.js app (Vercel domain set via env var)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict to NEXT_APP_URL in production if desired
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class DatasetTextItem(BaseModel):
    id: str
    title: str
    text: str


class CreateNotebookRequest(BaseModel):
    dataset_ids: list[str]
    dataset_texts: list[DatasetTextItem]
    notebook_title: str


def _error_response(error: str, message: str) -> dict:
    return {"error": error, "message": message}


@app.get("/health")
async def health():
    authenticated = await check_auth_async()
    return {"status": "ok", "nlm_authenticated": authenticated}


@app.post("/notebooks", status_code=202)
async def create_notebook(req: CreateNotebookRequest, background_tasks: BackgroundTasks):
    job = create_notebook_job()
    background_tasks.add_task(_run_notebook_creation, job.job_id, req)
    return {"job_id": job.job_id}


@app.get("/notebooks/{job_id}/status")
async def get_notebook_status(job_id: str):
    job = get_notebook_job(job_id)
    if not job:
        raise HTTPException(
            status_code=404,
            detail=_error_response(
                "not_found",
                f"Job {job_id} not found (server may have restarted — please retry)",
            ),
        )
    return {
        "job_id": job.job_id,
        "status": job.status,
        "notebook_id": job.notebook_id,
        "notebook_title": job.notebook_title,
        "notebook_url": job.notebook_url,
        "source_count": job.source_count,
        "error": job.error,
    }


@app.post("/notebooks/{notebook_id}/report", status_code=202)
async def create_report(notebook_id: str, background_tasks: BackgroundTasks):
    job = create_report_job(notebook_id)
    background_tasks.add_task(_run_report_creation, job.job_id, notebook_id)
    return {"job_id": job.job_id}


@app.get("/notebooks/{notebook_id}/report/status")
async def get_report_status(notebook_id: str, job_id: str):
    """job_id passed as query param: GET /notebooks/:id/report/status?job_id=xxx"""
    job = get_report_job(job_id)
    if not job:
        raise HTTPException(
            status_code=404,
            detail=_error_response("not_found", f"Report job {job_id} not found"),
        )
    return {
        "job_id": job.job_id,
        "notebook_id": job.notebook_id,
        "status": job.status,
        "error": job.error,
    }


@app.get("/notebooks/{notebook_id}/report/download")
async def download_report(notebook_id: str, job_id: str):
    """job_id passed as query param: GET /notebooks/:id/report/download?job_id=xxx"""
    job = get_report_job(job_id)
    if not job:
        raise HTTPException(
            status_code=404,
            detail=_error_response("not_found", "Report job not found"),
        )
    if job.status != "complete":
        raise HTTPException(
            status_code=202,
            detail=_error_response("not_ready", "Report not yet complete"),
        )
    return {"markdown": job.report_markdown}


async def _run_notebook_creation(job_id: str, req: CreateNotebookRequest):
    """Background task — all exceptions must be caught and written to job store."""
    job = get_notebook_job(job_id)
    if not job:
        return
    try:
        job.status = "running"
        notebook_id, notebook_url = await create_notebook_async(req.notebook_title)
        job.notebook_id = notebook_id
        job.notebook_title = req.notebook_title
        job.notebook_url = notebook_url
        for item in req.dataset_texts:
            await add_source_async(notebook_id, text=item.text, title=item.title)
            job.source_count += 1
        job.status = "complete"
    except ClientAuthenticationError:
        job.status = "error"
        job.error = "NotebookLM session expired — contact admin to re-authenticate"
    except Exception as e:
        job.status = "error"
        job.error = str(e)


async def _run_report_creation(job_id: str, notebook_id: str):
    """Background task — all exceptions must be caught and written to job store."""
    job = get_report_job(job_id)
    if not job:
        return
    try:
        job.status = "running"
        markdown = await create_report_async(notebook_id)
        job.report_markdown = markdown
        job.status = "complete"
    except ClientAuthenticationError:
        job.status = "error"
        job.error = "NotebookLM session expired — contact admin to re-authenticate"
    except TimeoutError:
        job.status = "error"
        job.error = "Report generation timed out after 120 seconds — please retry"
    except Exception as e:
        job.status = "error"
        job.error = str(e)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
