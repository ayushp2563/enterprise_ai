from fastapi.testclient import TestClient
from unittest.mock import Mock

from app.main import app
from app.security.auth import get_current_user
from app.services.rag_engine import get_rag_engine

client = TestClient(app)

MOCK_USER = {
    "id": 1,
    "company_id": 1,
    "email": "test@example.com",
    "full_name": "Test User",
    "role": "employee",
    "is_active": True,
}


class TestAPIEndpoints:
    """Tests for API endpoints."""

    def test_root_endpoint(self):
        """Test root endpoint."""
        response = client.get("/")
        assert response.status_code == 200
        assert "Enterprise AI Assistant" in response.json()["message"]

    def test_health_endpoint(self):
        """Test health check endpoint."""
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"

    def test_query_without_auth(self):
        """Protected query endpoint rejects unauthenticated requests."""
        response = client.post(
            "/api/query/",
            json={"question": "Test question"},
        )
        assert response.status_code == 403

    def test_query_with_auth(self):
        """Test query endpoint with a mocked authenticated user and RAG engine."""
        mock_engine = Mock()
        mock_engine.query.return_value = {
            "answer": "Test answer",
            "sources": [],
            "query_time": 0.5,
            "model_used": "llama-3.3-70b-versatile",
            "confidence_score": 0.9,
            "should_escalate": False,
            "escalation_reason": None,
            "hr_contact": None,
        }

        app.dependency_overrides[get_current_user] = lambda: MOCK_USER
        app.dependency_overrides[get_rag_engine] = lambda: mock_engine
        try:
            response = client.post(
                "/api/query/",
                json={"question": "Test question"},
                headers={"Authorization": "Bearer test-token"},
            )
            assert response.status_code == 200
            assert response.json()["answer"] == "Test answer"
        finally:
            app.dependency_overrides.clear()

    def test_documents_list_without_auth(self):
        """Test documents list without authentication."""
        response = client.get("/api/documents/")
        assert response.status_code == 403