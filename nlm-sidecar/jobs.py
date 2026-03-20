import uuid
from dataclasses import dataclass, field
from datetime import datetime
from typing import Literal, Optional

JobStatus = Literal["pending", "running", "complete", "error"]


@dataclass
class NotebookJob:
    job_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    status: JobStatus = "pending"
    notebook_id: Optional[str] = None
    notebook_title: Optional[str] = None
    notebook_url: Optional[str] = None
    source_count: int = 0
    error: Optional[str] = None
    created_at: datetime = field(default_factory=datetime.utcnow)


@dataclass
class ReportJob:
    job_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    notebook_id: str = ""
    status: JobStatus = "pending"
    report_markdown: Optional[str] = None
    error: Optional[str] = None


_notebook_jobs: dict[str, NotebookJob] = {}
_report_jobs: dict[str, ReportJob] = {}


def create_notebook_job() -> NotebookJob:
    job = NotebookJob()
    _notebook_jobs[job.job_id] = job
    return job


def get_notebook_job(job_id: str) -> Optional[NotebookJob]:
    return _notebook_jobs.get(job_id)


def create_report_job(notebook_id: str) -> ReportJob:
    job = ReportJob(notebook_id=notebook_id)
    _report_jobs[job.job_id] = job
    return job


def get_report_job(job_id: str) -> Optional[ReportJob]:
    return _report_jobs.get(job_id)
