"""Local preview with a larger accept queue for image-heavy mobile screens."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class Server(ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    handler = partial(SimpleHTTPRequestHandler, directory=str(root))
    server = Server(('127.0.0.1', 4174), handler)
    print('http://127.0.0.1:4174/replica.html', flush=True)
    server.serve_forever()
