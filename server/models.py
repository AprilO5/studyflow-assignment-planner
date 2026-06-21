from datetime import date, datetime

from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import UniqueConstraint
from sqlalchemy.orm import validates
from werkzeug.security import check_password_hash, generate_password_hash

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(160), nullable=False, unique=True)
    password_hash = db.Column(db.String(255), nullable=False)
    courses = db.relationship(
        "Course", back_populates="user", cascade="all, delete-orphan"
    )

    @validates("name", "email")
    def validate_required_text(self, key, value):
        if not value or not value.strip():
            raise ValueError(f"{key.capitalize()} is required.")
        return value.strip()

    def set_password(self, password):
        if not password or len(password) < 6:
            raise ValueError("Password must be at least 6 characters.")
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {"id": self.id, "name": self.name, "email": self.email}


class Course(db.Model):
    __tablename__ = "courses"
    __table_args__ = (UniqueConstraint("user_id", "name", name="uq_user_course_name"),)

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    code = db.Column(db.String(20), nullable=False)
    color = db.Column(db.String(20), nullable=False, default="#6f7bf7")
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    user = db.relationship("User", back_populates="courses")
    assignments = db.relationship(
        "Assignment", back_populates="course", cascade="all, delete-orphan"
    )

    @validates("name", "code")
    def validate_required_text(self, key, value):
        if not value or not value.strip():
            raise ValueError(f"{key.capitalize()} is required.")
        return value.strip()

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "code": self.code,
            "color": self.color,
            "user_id": self.user_id,
            "assignment_count": len(self.assignments),
        }


class Assignment(db.Model):
    __tablename__ = "assignments"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(160), nullable=False)
    description = db.Column(db.Text, nullable=False, default="")
    due_date = db.Column(db.Date, nullable=False)
    priority = db.Column(db.String(20), nullable=False, default="Medium")
    status = db.Column(db.String(20), nullable=False, default="Not Started")
    estimated_hours = db.Column(db.Float, nullable=False, default=1)
    course_id = db.Column(db.Integer, db.ForeignKey("courses.id"), nullable=False)
    course = db.relationship("Course", back_populates="assignments")
    study_sessions = db.relationship(
        "StudySession", back_populates="assignment", cascade="all, delete-orphan"
    )

    @validates("title")
    def validate_title(self, key, value):
        if not value or not value.strip():
            raise ValueError("Assignment title is required.")
        return value.strip()

    @validates("priority")
    def validate_priority(self, key, value):
        if value not in {"Low", "Medium", "High"}:
            raise ValueError("Priority must be Low, Medium, or High.")
        return value

    @validates("status")
    def validate_status(self, key, value):
        if value not in {"Not Started", "In Progress", "Completed"}:
            raise ValueError("Status is invalid.")
        return value

    @validates("estimated_hours")
    def validate_estimated_hours(self, key, value):
        if value is None or float(value) <= 0:
            raise ValueError("Estimated hours must be greater than zero.")
        return float(value)

    def to_dict(self):
        days_until_due = (self.due_date - date.today()).days
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "due_date": self.due_date.isoformat(),
            "priority": self.priority,
            "status": self.status,
            "estimated_hours": self.estimated_hours,
            "course_id": self.course_id,
            "course": self.course.to_dict(),
            "study_session_count": len(self.study_sessions),
            "days_until_due": days_until_due,
        }


class StudySession(db.Model):
    __tablename__ = "study_sessions"

    id = db.Column(db.Integer, primary_key=True)
    scheduled_for = db.Column(db.DateTime, nullable=False)
    duration_minutes = db.Column(db.Integer, nullable=False)
    notes = db.Column(db.String(300), nullable=False, default="")
    completed = db.Column(db.Boolean, nullable=False, default=False)
    assignment_id = db.Column(
        db.Integer, db.ForeignKey("assignments.id"), nullable=False
    )
    assignment = db.relationship("Assignment", back_populates="study_sessions")

    @validates("duration_minutes")
    def validate_duration(self, key, value):
        if value is None or int(value) <= 0:
            raise ValueError("Session duration must be greater than zero.")
        return int(value)

    def to_dict(self):
        return {
            "id": self.id,
            "scheduled_for": self.scheduled_for.isoformat(),
            "duration_minutes": self.duration_minutes,
            "notes": self.notes,
            "completed": self.completed,
            "assignment_id": self.assignment_id,
            "assignment_title": self.assignment.title,
            "course_name": self.assignment.course.name,
            "course_color": self.assignment.course.color,
        }
