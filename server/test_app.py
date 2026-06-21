from datetime import date

import pytest

from server.app import create_app
from server.models import Course, User, db


@pytest.fixture()
def client():
    app = create_app(
        {
            "TESTING": True,
            "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
        }
    )
    with app.app_context():
        user = User(name="Test User", email="test@example.com")
        user.set_password("password123")
        db.session.add(user)
        db.session.flush()
        course = Course(
            name="Testing", code="TEST-1", color="#123456", user_id=user.id
        )
        db.session.add(course)
        db.session.commit()
    client = app.test_client()
    client.post(
        "/api/login", json={"email": "test@example.com", "password": "password123"}
    )
    return client


def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200


def test_requires_login_for_courses():
    app = create_app(
        {
            "TESTING": True,
            "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
        }
    )
    response = app.test_client().get("/api/courses")
    assert response.status_code == 401


def test_course_crud(client):
    created = client.post(
        "/api/courses",
        json={"name": "Capstone", "code": "CAP-1", "color": "#7357f5"},
    )
    assert created.status_code == 201
    course_id = created.get_json()["id"]

    updated = client.patch(
        f"/api/courses/{course_id}", json={"name": "Capstone Studio"}
    )
    assert updated.get_json()["name"] == "Capstone Studio"

    deleted = client.delete(f"/api/courses/{course_id}")
    assert deleted.status_code == 204


def test_assignment_crud(client):
    created = client.post(
        "/api/assignments",
        json={
            "title": "Test the planner",
            "description": "Cover the primary workflow.",
            "due_date": date.today().isoformat(),
            "priority": "High",
            "status": "Not Started",
            "estimated_hours": 2,
            "course_id": 1,
        },
    )
    assert created.status_code == 201
    assignment_id = created.get_json()["id"]

    updated = client.patch(
        f"/api/assignments/{assignment_id}", json={"status": "Completed"}
    )
    assert updated.get_json()["status"] == "Completed"

    deleted = client.delete(f"/api/assignments/{assignment_id}")
    assert deleted.status_code == 204
