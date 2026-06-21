import os
from datetime import date, datetime, timedelta
from pathlib import Path

from flask import Flask, jsonify, request, session
from sqlalchemy.exc import IntegrityError

try:
    from .models import Assignment, Course, StudySession, User, db
except ImportError:
    from models import Assignment, Course, StudySession, User, db


def create_app(test_config=None):
    app = Flask(__name__)
    database_path = Path(__file__).resolve().parent / "instance" / "studyflow.db"
    database_path.parent.mkdir(exist_ok=True)
    database_uri = os.environ.get("DATABASE_URL", f"sqlite:///{database_path}")
    if database_uri.startswith("postgres://"):
        database_uri = database_uri.replace("postgres://", "postgresql://", 1)
    app.config.update(
        SQLALCHEMY_DATABASE_URI=database_uri,
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
        JSON_SORT_KEYS=False,
        SECRET_KEY=os.environ.get("SECRET_KEY", "dev-studyflow-secret"),
        SESSION_COOKIE_SAMESITE="Lax",
    )
    if test_config:
        app.config.update(test_config)
    db.init_app(app)

    @app.errorhandler(ValueError)
    def handle_value_error(error):
        return jsonify({"error": str(error)}), 400

    @app.errorhandler(IntegrityError)
    def handle_integrity_error(error):
        db.session.rollback()
        return jsonify({"error": "That record conflicts with existing data."}), 400

    @app.errorhandler(404)
    def handle_not_found(error):
        return jsonify({"error": "The requested resource was not found."}), 404

    @app.get("/api/health")
    def health():
        return jsonify({"message": "StudyFlow API is running."})

    @app.get("/api/me")
    def me():
        user = current_user()
        return jsonify(user.to_dict() if user else None)

    @app.post("/api/signup")
    def signup():
        data = request.get_json() or {}
        user = User(name=data.get("name"), email=data.get("email"))
        user.set_password(data.get("password"))
        db.session.add(user)
        db.session.commit()
        session["user_id"] = user.id
        return jsonify(user.to_dict()), 201

    @app.post("/api/login")
    def login():
        data = request.get_json() or {}
        user = User.query.filter_by(email=(data.get("email") or "").strip()).first()
        if user is None or not user.check_password(data.get("password") or ""):
            return jsonify({"error": "Invalid email or password."}), 401
        session["user_id"] = user.id
        return jsonify(user.to_dict())

    @app.delete("/api/logout")
    def logout():
        session.pop("user_id", None)
        return "", 204

    @app.get("/api/courses")
    @login_required
    def get_courses():
        courses = Course.query.filter_by(user_id=current_user().id).order_by(Course.name).all()
        return jsonify([course.to_dict() for course in courses])

    @app.post("/api/courses")
    @login_required
    def create_course():
        data = request.get_json() or {}
        course = Course(
            name=data.get("name"),
            code=data.get("code"),
            color=data.get("color", "#6f7bf7"),
            user_id=current_user().id,
        )
        db.session.add(course)
        db.session.commit()
        return jsonify(course.to_dict()), 201

    @app.patch("/api/courses/<int:course_id>")
    @login_required
    def update_course(course_id):
        course = owned_course_or_404(course_id)
        data = request.get_json() or {}
        for field in ("name", "code", "color"):
            if field in data:
                setattr(course, field, data[field])
        db.session.commit()
        return jsonify(course.to_dict())

    @app.delete("/api/courses/<int:course_id>")
    @login_required
    def delete_course(course_id):
        course = owned_course_or_404(course_id)
        db.session.delete(course)
        db.session.commit()
        return "", 204

    @app.get("/api/assignments")
    @login_required
    def get_assignments():
        assignments = (
            Assignment.query.join(Course)
            .filter(Course.user_id == current_user().id)
            .order_by(Assignment.due_date)
            .all()
        )
        return jsonify([assignment.to_dict() for assignment in assignments])

    @app.post("/api/assignments")
    @login_required
    def create_assignment():
        data = request.get_json() or {}
        course = ensure_course_exists(data.get("course_id"))
        assignment = Assignment(
            title=data.get("title"),
            description=data.get("description", "").strip(),
            due_date=parse_date(data.get("due_date")),
            priority=data.get("priority", "Medium"),
            status=data.get("status", "Not Started"),
            estimated_hours=data.get("estimated_hours", 1),
            course_id=course.id,
        )
        db.session.add(assignment)
        db.session.commit()
        return jsonify(assignment.to_dict()), 201

    @app.patch("/api/assignments/<int:assignment_id>")
    @login_required
    def update_assignment(assignment_id):
        assignment = owned_assignment_or_404(assignment_id)
        data = request.get_json() or {}
        for field in (
            "title",
            "description",
            "priority",
            "status",
            "estimated_hours",
            "course_id",
        ):
            if field in data:
                if field == "course_id":
                    assignment.course_id = ensure_course_exists(data[field]).id
                else:
                    setattr(assignment, field, data[field])
        if "due_date" in data:
            assignment.due_date = parse_date(data["due_date"])
        db.session.commit()
        return jsonify(assignment.to_dict())

    @app.delete("/api/assignments/<int:assignment_id>")
    @login_required
    def delete_assignment(assignment_id):
        assignment = owned_assignment_or_404(assignment_id)
        db.session.delete(assignment)
        db.session.commit()
        return "", 204

    @app.get("/api/study-sessions")
    @login_required
    def get_study_sessions():
        sessions = (
            StudySession.query.join(Assignment)
            .join(Course)
            .filter(Course.user_id == current_user().id)
            .order_by(StudySession.scheduled_for)
            .all()
        )
        return jsonify([session.to_dict() for session in sessions])

    @app.post("/api/study-sessions")
    @login_required
    def create_study_session():
        data = request.get_json() or {}
        assignment = ensure_assignment_exists(data.get("assignment_id"))
        session = StudySession(
            scheduled_for=parse_datetime(data.get("scheduled_for")),
            duration_minutes=data.get("duration_minutes"),
            notes=data.get("notes", "").strip(),
            assignment_id=assignment.id,
        )
        db.session.add(session)
        db.session.commit()
        return jsonify(session.to_dict()), 201

    @app.patch("/api/study-sessions/<int:session_id>")
    @login_required
    def update_study_session(session_id):
        session = owned_session_or_404(session_id)
        data = request.get_json() or {}
        if "assignment_id" in data:
            session.assignment_id = ensure_assignment_exists(data["assignment_id"]).id
        if "scheduled_for" in data:
            session.scheduled_for = parse_datetime(data["scheduled_for"])
        for field in ("duration_minutes", "notes", "completed"):
            if field in data:
                setattr(session, field, bool(data[field]) if field == "completed" else data[field])
        db.session.commit()
        return jsonify(session.to_dict())

    @app.delete("/api/study-sessions/<int:session_id>")
    @login_required
    def delete_study_session(session_id):
        session = owned_session_or_404(session_id)
        db.session.delete(session)
        db.session.commit()
        return "", 204

    @app.get("/api/dashboard")
    @login_required
    def dashboard():
        assignments = Assignment.query.join(Course).filter(Course.user_id == current_user().id).all()
        today = date.today()
        active = [item for item in assignments if item.status != "Completed"]
        upcoming = sorted(active, key=lambda item: item.due_date)[:4]
        sessions = (
            StudySession.query.join(Assignment)
            .join(Course)
            .filter(Course.user_id == current_user().id, StudySession.completed.is_(False))
            .order_by(StudySession.scheduled_for)
            .limit(4)
            .all()
        )
        return jsonify(
            {
                "total_assignments": len(assignments),
                "completed_assignments": len(
                    [item for item in assignments if item.status == "Completed"]
                ),
                "due_this_week": len(
                    [
                        item
                        for item in active
                        if today <= item.due_date <= today + timedelta(days=7)
                    ]
                ),
                "overdue": len([item for item in active if item.due_date < today]),
                "upcoming_assignments": [item.to_dict() for item in upcoming],
                "upcoming_sessions": [session.to_dict() for session in sessions],
            }
        )

    with app.app_context():
        db.create_all()

    return app


def parse_date(value):
    if not value:
        raise ValueError("Due date is required.")
    try:
        return date.fromisoformat(value)
    except ValueError as error:
        raise ValueError("Due date must be a valid date.") from error


def parse_datetime(value):
    if not value:
        raise ValueError("A study session date and time is required.")
    try:
        return datetime.fromisoformat(value)
    except ValueError as error:
        raise ValueError("Study session date and time is invalid.") from error


def ensure_course_exists(course_id):
    course = db.session.get(Course, course_id)
    if not course or course.user_id != current_user().id:
        raise ValueError("Please select a valid course.")
    return course


def ensure_assignment_exists(assignment_id):
    assignment = db.session.get(Assignment, assignment_id)
    if not assignment or assignment.course.user_id != current_user().id:
        raise ValueError("Please select a valid assignment.")
    return assignment


def current_user():
    user_id = session.get("user_id")
    return db.session.get(User, user_id) if user_id else None


def login_required(view):
    def wrapped_view(*args, **kwargs):
        if current_user() is None:
            return jsonify({"error": "Please log in to continue."}), 401
        return view(*args, **kwargs)

    wrapped_view.__name__ = view.__name__
    return wrapped_view


def owned_course_or_404(course_id):
    course = db.get_or_404(Course, course_id)
    if course.user_id != current_user().id:
        return abort_not_found()
    return course


def owned_assignment_or_404(assignment_id):
    assignment = db.get_or_404(Assignment, assignment_id)
    if assignment.course.user_id != current_user().id:
        return abort_not_found()
    return assignment


def owned_session_or_404(session_id):
    study_session = db.get_or_404(StudySession, session_id)
    if study_session.assignment.course.user_id != current_user().id:
        return abort_not_found()
    return study_session


def abort_not_found():
    from flask import abort

    abort(404)


app = create_app()

if __name__ == "__main__":
    app.run(port=5555, debug=True)
