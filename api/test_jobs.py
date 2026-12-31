import asyncio
import unittest

from app import Histogram, submit, cancel, slots, jobs, tasks, lookup


class TestJobs(unittest.IsolatedAsyncioTestCase):
    async def test_complete(self):
        item = await submit(Histogram(kind="note-histogram", notes=[60, 72, 64]))
        await tasks[item["id"]]
        result = await lookup(item["id"])
        self.assertEqual(result["result"][0], 2)
        self.assertEqual(result["progress"], 100)
        self.assertEqual(result["status"], "done")

    async def test_cancel(self):
        async with slots, slots:
            job = await submit(Histogram(kind="note-histogram", notes=[42]))
            await asyncio.sleep(0)
            key = job["id"]
            task = tasks[key]
            await cancel(key)
            await asyncio.gather(task, return_exceptions=True)
            self.assertNotIn(key, tasks)
            self.assertEqual(jobs[key]["status"], "cancelled")
