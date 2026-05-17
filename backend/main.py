import os
import logging
import httpx
from datetime import date, timedelta
from pathlib import Path
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import Optional
from database import SessionLocal, User, Course, Assignment, Grade, StudySession, get_db
from auth import hash_password, verify_password, create_access_token, get_current_user

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Study Planner API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "http://localhost:5173").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

class RegisterRequest(BaseModel):
    email: str
    username: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

class CourseRequest(BaseModel):
    code: str
    name: str
    credits: int = 3
    professor: str = ""
    schedule: list = []
    color: str = "#6c63ff"

class AssignmentRequest(BaseModel):
    course_id: int
    title: str
    description: str = ""
    due_date: Optional[str] = None
    status: str = "pending"
    marks_obtained: Optional[float] = None
    max_marks: Optional[float] = None
    weight: float = 100.0

class GradeRequest(BaseModel):
    course_id: int
    assessment_name: str
    marks: float
    max_marks: float
    weight: float = 100.0

class StudySessionRequest(BaseModel):
    course_id: Optional[int] = None
    date: str
    duration_minutes: int = 0
    notes: str = ""

# ── Auth ──

@app.post("/api/auth/register")
def register(body: RegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter((User.email == body.email) | (User.username == body.username)).first():
        raise HTTPException(400, "Email or username already exists")
    user = User(email=body.email, username=body.username, hashed_password=hash_password(body.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"token": create_access_token({"sub": str(user.id)}), "user": {"id": user.id, "email": user.email, "username": user.username}}

@app.post("/api/auth/login")
def login(body: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email).first()
    if not user or not verify_password(body.password, user.hashed_password):
        raise HTTPException(401, "Invalid credentials")
    return {"token": create_access_token({"sub": str(user.id)}), "user": {"id": user.id, "email": user.email, "username": user.username}}

@app.get("/api/auth/me")
def get_me(user: User = Depends(get_current_user)):
    if not user:
        raise HTTPException(401, "Not authenticated")
    return {"id": user.id, "email": user.email, "username": user.username}

class OAuthToken(BaseModel):
    token: str

@app.post("/api/auth/google")
async def google_login(body: OAuthToken, db: Session = Depends(get_db)):
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            r = await client.get(f"https://oauth2.googleapis.com/tokeninfo?id_token={body.token}")
            if r.status_code != 200:
                raise HTTPException(401, "Invalid Google token")
            info = r.json()
            email = info.get("email")
            name = info.get("name", email.split("@")[0])
            if not email:
                raise HTTPException(400, "Email not provided by Google")
            user = db.query(User).filter(User.email == email).first()
            if not user:
                user = User(email=email, username=name, hashed_password="")
                db.add(user)
                db.commit()
                db.refresh(user)
            return {"token": create_access_token({"sub": str(user.id)}), "user": {"id": user.id, "email": user.email, "username": user.username}}
    except httpx.RequestError:
        raise HTTPException(502, "Failed to verify Google token")

@app.post("/api/auth/microsoft")
async def microsoft_login(body: OAuthToken, db: Session = Depends(get_db)):
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            r = await client.get("https://graph.microsoft.com/v1.0/me", headers={"Authorization": f"Bearer {body.token}"})
            if r.status_code != 200:
                raise HTTPException(401, "Invalid Microsoft token")
            info = r.json()
            email = info.get("userPrincipalName") or info.get("mail")
            name = info.get("displayName", email.split("@")[0] if email else "User")
            if not email:
                raise HTTPException(400, "Email not provided by Microsoft")
            user = db.query(User).filter(User.email == email).first()
            if not user:
                user = User(email=email, username=name, hashed_password="")
                db.add(user)
                db.commit()
                db.refresh(user)
            return {"token": create_access_token({"sub": str(user.id)}), "user": {"id": user.id, "email": user.email, "username": user.username}}
    except httpx.RequestError:
        raise HTTPException(502, "Failed to verify Microsoft token")

# ── Courses ──

@app.get("/api/courses")
def list_courses(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user:
        raise HTTPException(401, "Not authenticated")
    return db.query(Course).filter(Course.user_id == user.id).all()

@app.post("/api/courses")
def create_course(body: CourseRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user:
        raise HTTPException(401, "Not authenticated")
    course = Course(user_id=user.id, **body.model_dump())
    db.add(course)
    db.commit()
    db.refresh(course)
    return course

@app.put("/api/courses/{course_id}")
def update_course(course_id: int, body: CourseRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    course = db.query(Course).filter(Course.id == course_id, Course.user_id == user.id).first()
    if not course:
        raise HTTPException(404, "Course not found")
    for k, v in body.model_dump().items():
        setattr(course, k, v)
    db.commit()
    return course

@app.delete("/api/courses/{course_id}")
def delete_course(course_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    course = db.query(Course).filter(Course.id == course_id, Course.user_id == user.id).first()
    if not course:
        raise HTTPException(404, "Course not found")
    db.query(Assignment).filter(Assignment.course_id == course_id).delete()
    db.query(Grade).filter(Grade.course_id == course_id).delete()
    db.query(StudySession).filter(StudySession.course_id == course_id).delete()
    db.delete(course)
    db.commit()
    return {"ok": True}

# ── Assignments ──

@app.get("/api/assignments")
def list_assignments(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user:
        raise HTTPException(401, "Not authenticated")
    return db.query(Assignment).filter(Assignment.user_id == user.id).order_by(Assignment.due_date.asc().nullslast()).all()

@app.post("/api/assignments")
def create_assignment(body: AssignmentRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user:
        raise HTTPException(401, "Not authenticated")
    course = db.query(Course).filter(Course.id == body.course_id, Course.user_id == user.id).first()
    if not course:
        raise HTTPException(404, "Course not found")
    data = body.model_dump()
    if data.get("due_date"):
        try:
            data["due_date"] = date.fromisoformat(data["due_date"])
        except ValueError:
            raise HTTPException(400, "Invalid date format")
    assignment = Assignment(user_id=user.id, **data)
    db.add(assignment)
    db.commit()
    db.refresh(assignment)
    return assignment

@app.put("/api/assignments/{assignment_id}")
def update_assignment(assignment_id: int, body: AssignmentRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    assignment = db.query(Assignment).filter(Assignment.id == assignment_id, Assignment.user_id == user.id).first()
    if not assignment:
        raise HTTPException(404, "Assignment not found")
    data = body.model_dump()
    if data.get("due_date"):
        try:
            data["due_date"] = date.fromisoformat(data["due_date"])
        except ValueError:
            raise HTTPException(400, "Invalid date format")
    else:
        data["due_date"] = None
    for k, v in data.items():
        setattr(assignment, k, v)
    db.commit()
    return assignment

@app.delete("/api/assignments/{assignment_id}")
def delete_assignment(assignment_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    assignment = db.query(Assignment).filter(Assignment.id == assignment_id, Assignment.user_id == user.id).first()
    if not assignment:
        raise HTTPException(404, "Assignment not found")
    db.delete(assignment)
    db.commit()
    return {"ok": True}

# ── Grades ──

@app.get("/api/grades")
def list_grades(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user:
        raise HTTPException(401, "Not authenticated")
    return db.query(Grade).filter(Grade.user_id == user.id).all()

@app.post("/api/grades")
def create_grade(body: GradeRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user:
        raise HTTPException(401, "Not authenticated")
    course = db.query(Course).filter(Course.id == body.course_id, Course.user_id == user.id).first()
    if not course:
        raise HTTPException(404, "Course not found")
    grade = Grade(user_id=user.id, **body.model_dump())
    db.add(grade)
    db.commit()
    db.refresh(grade)
    return grade

@app.delete("/api/grades/{grade_id}")
def delete_grade(grade_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    grade = db.query(Grade).filter(Grade.id == grade_id, Grade.user_id == user.id).first()
    if not grade:
        raise HTTPException(404, "Grade not found")
    db.delete(grade)
    db.commit()
    return {"ok": True}

# ── Study Sessions ──

@app.get("/api/sessions")
def list_sessions(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user:
        raise HTTPException(401, "Not authenticated")
    return db.query(StudySession).filter(StudySession.user_id == user.id).order_by(StudySession.date.desc()).all()

@app.post("/api/sessions")
def create_session(body: StudySessionRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user:
        raise HTTPException(401, "Not authenticated")
    data = body.model_dump()
    try:
        data["date"] = date.fromisoformat(data["date"])
    except ValueError:
        raise HTTPException(400, "Invalid date format")
    session = StudySession(user_id=user.id, **data)
    db.add(session)
    db.commit()
    db.refresh(session)
    return session

@app.delete("/api/sessions/{session_id}")
def delete_session(session_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    session = db.query(StudySession).filter(StudySession.id == session_id, StudySession.user_id == user.id).first()
    if not session:
        raise HTTPException(404, "Session not found")
    db.delete(session)
    db.commit()
    return {"ok": True}

# ── Dashboard Stats ──

@app.get("/api/dashboard")
def dashboard(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user:
        raise HTTPException(401, "Not authenticated")
    courses = db.query(Course).filter(Course.user_id == user.id).count()
    assignments = db.query(Assignment).filter(Assignment.user_id == user.id).all()
    total = len(assignments)
    pending = sum(1 for a in assignments if a.status == "pending")
    graded = [a for a in assignments if a.marks_obtained is not None]
    avg_score = round(sum(a.marks_obtained / a.max_marks * 100 for a in graded if a.max_marks), 1) / len(graded) if graded else 0
    week_ago = date.today() - timedelta(days=7)
    recent_sessions = db.query(StudySession).filter(StudySession.user_id == user.id, StudySession.date >= week_ago).all()
    study_hours = round(sum(s.duration_minutes for s in recent_sessions) / 60, 1)
    upcoming = db.query(Assignment).filter(
        Assignment.user_id == user.id,
        Assignment.due_date >= date.today(),
        Assignment.status == "pending"
    ).order_by(Assignment.due_date.asc()).limit(5).all()
    today = date.today()
    study_hours_per_day = []
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        sessions_on_day = [s for s in recent_sessions if s.date == d]
        hours = round(sum(s.duration_minutes for s in sessions_on_day) / 60, 1)
        study_hours_per_day.append({"date": str(d), "hours": hours})
    return {
        "courses": courses,
        "total_assignments": total,
        "pending_assignments": pending,
        "avg_score": round(avg_score, 1),
        "study_hours_this_week": study_hours,
        "study_hours_per_day": study_hours_per_day,
        "upcoming_deadlines": [{"id": a.id, "title": a.title, "due": str(a.due_date) if a.due_date else None} for a in upcoming],
    }

# ── Serve Frontend ──

frontend_dist = Path(__file__).parent.parent / "dist"
if frontend_dist.exists():
    app.mount("/assets", StaticFiles(directory=str(frontend_dist / "assets")), name="assets")
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        if full_path.startswith("api/") or full_path.startswith("docs") or full_path.startswith("openapi"):
            raise HTTPException(404, "Not found")
        return FileResponse(frontend_dist / "index.html")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
