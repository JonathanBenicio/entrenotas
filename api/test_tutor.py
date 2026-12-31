import json
import os
import unittest
from io import BytesIO
from unittest.mock import patch
from fastapi import HTTPException
import tutor


class TestTeacher(unittest.IsolatedAsyncioTestCase):
    async def test_default_and_missing_secret(self):
        with patch.dict(os.environ, {"AI_PROVIDER": "openrouter", "OPENROUTER_API_KEY": ""}):
            self.assertEqual(tutor.configured(), "rules")
            with self.assertRaises(HTTPException):
                await tutor.tutor(tutor.Lesson(provider="openrouter", context="teste"))

    @patch("tutor.build_opener")
    async def test_optional_providers(self, build):
        key = "ficticia"
        for name in ["openrouter", "ollama"]:
            with patch.dict(os.environ, {"AI_PROVIDER": name, "OPENROUTER_API_KEY": key}):
                payload = tutor.Lesson(provider=name, context="Duas notas comuns")
                response = {"message":{"content":"Duas notas comuns"}}
                if name == "openrouter":
                    response = {"choices":[response]}
                build.return_value.open.return_value = BytesIO(json.dumps(response).encode())
                tutor.last = 0
                self.assertEqual((await tutor.tutor(payload))["answer"], payload.context)
                req = build.return_value.open.call_args.args[0]
                self.assertNotIn(key.encode(), req.data)
                self.assertEqual(req.get_header("Authorization"), "Bearer "+key if name == "openrouter" else None)
                if name == "openrouter":
                    self.assertEqual(json.loads(req.data)["model"], "openrouter/free")
                else:
                    self.assertEqual(req.full_url, "http://llm:11434/api/chat")
                build.return_value.open.side_effect = TimeoutError()
                tutor.last = 0
                with self.assertRaises(HTTPException) as error:
                    await tutor.tutor(payload)
                self.assertEqual(error.exception.status_code, 502)
                build.return_value.open.side_effect = None
