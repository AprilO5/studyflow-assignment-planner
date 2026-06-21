from datetime import date, datetime, time, timedelta

try:
    from .app import app
    from .models import Assignment, Course, StudySession, User, db
except ImportError:
    from app import app
    from models import Assignment, Course, StudySession, User, db


with app.app_context():
    db.drop_all()
    db.create_all()

    user = User(name="April Lindie", email="april@example.com")
    user.set_password("password123")
    db.session.add(user)
    db.session.flush()

    courses = [
        Course(name="Full-Stack Development", code="SE-202", color="#7357f5", user_id=user.id),
        Course(name="User Experience Design", code="UX-110", color="#eb6e8f", user_id=user.id),
        Course(name="Database Fundamentals", code="DB-140", color="#2ba69a", user_id=user.id),
    ]
    db.session.add_all(courses)
    db.session.flush()

    assignments = [
        Assignment(
            title="Productivity App Pitch",
            description="Finalize the business problem, technical plan, and timeline.",
            due_date=date.today(),
            priority="High",
            status="In Progress",
            estimated_hours=3,
            course_id=courses[0].id,
        ),
        Assignment(
            title="Relational Models Practice",
            description="Model one-to-many relationships and validations.",
            due_date=date.today() + timedelta(days=3),
            priority="High",
            status="Not Started",
            estimated_hours=4,
            course_id=courses[2].id,
        ),
        Assignment(
            title="Dashboard Wireframe",
            description="Create a clean mobile and desktop dashboard concept.",
            due_date=date.today() + timedelta(days=6),
            priority="Medium",
            status="In Progress",
            estimated_hours=2,
            course_id=courses[1].id,
        ),
        Assignment(
            title="React Components Reflection",
            description="Explain component reuse and state ownership.",
            due_date=date.today() - timedelta(days=2),
            priority="Low",
            status="Completed",
            estimated_hours=1.5,
            course_id=courses[0].id,
        ),
    ]
    db.session.add_all(assignments)
    db.session.flush()

    sessions = [
        StudySession(
            scheduled_for=datetime.combine(date.today(), time(18, 30)),
            duration_minutes=60,
            notes="Finish pitch draft and proofread.",
            assignment_id=assignments[0].id,
        ),
        StudySession(
            scheduled_for=datetime.combine(
                date.today() + timedelta(days=1), time(10, 0)
            ),
            duration_minutes=90,
            notes="Sketch models and relationships.",
            assignment_id=assignments[1].id,
        ),
    ]
    db.session.add_all(sessions)
    db.session.commit()
    print("Seeded StudyFlow data. Demo login: april@example.com / password123")
