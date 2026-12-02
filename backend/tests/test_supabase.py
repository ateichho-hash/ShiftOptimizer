import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.main import app


class SupabaseConfigurationTests(unittest.TestCase):
    def test_api_starts_without_supabase_credentials(self) -> None:
        with patch.dict(os.environ, {}, clear=True):
            with TestClient(app) as client:
                response = client.get("/api/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["supabase"], "not_configured")

    def test_api_rejects_partial_supabase_credentials(self) -> None:
        with patch.dict(
            os.environ,
            {"SUPABASE_URL": "https://example.supabase.co"},
            clear=True,
        ):
            with self.assertRaisesRegex(
                RuntimeError, "Both SUPABASE_URL and SUPABASE_KEY"
            ):
                with TestClient(app):
                    pass

    def test_api_initializes_supabase_with_both_credentials(self) -> None:
        with patch.dict(
            os.environ,
            {
                "SUPABASE_URL": "https://example.supabase.co",
                "SUPABASE_KEY": "test-server-key",
            },
            clear=True,
        ):
            with TestClient(app) as client:
                response = client.get("/api/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["supabase"], "configured")


if __name__ == "__main__":
    unittest.main()
