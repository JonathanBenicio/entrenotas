import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from app import app
from identify import fingerprint
import os

class Lookup(unittest.TestCase):
    def test_search(self):
        with TestClient(app) as client, patch('identify.lookup',return_value={'recordings':[{'title':'Teste','artist-credit':[{'name':'Autor'}]}]}):
            self.assertEqual(client.post('/api/search',json={'query':'teste'}).json(),[{'artist':'Autor','title':'Teste'}])

    def test_recording(self):
        with TestClient(app) as client, patch.dict(os.environ,ACOUSTID_KEY='teste'), patch('identify.fingerprint',return_value='fingerprint'), patch('identify.lookup',return_value={'status':'ok','results':[]}) as send:
            self.assertEqual(client.post('/api/identify?duration=45',content=b'audio').json(),[])
            self.assertNotIn(b'audio',send.call_args.args[1].values())
            self.assertEqual(send.call_args.args[1]['fingerprint'],'fingerprint')

    @unittest.skipUnless(os.getenv('MP'),'Defina MP com o caminho de um áudio local')
    def test_fingerprint(self):
        with open(os.environ["MP"],'rb') as f:
            self.assertGreater(len(fingerprint(f.read())),100)
