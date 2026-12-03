# Serves the site and accepts test reports (POST /report) from the simulator's Safari.
import http.server, sys, os, json
OUT = os.environ.get("OUT", "ci-out")
os.makedirs(OUT, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        n = int(self.headers.get("Content-Length", "0")); data = self.rfile.read(n)
        name = os.path.basename(self.path.split("?")[0].strip("/")) or "report"
        fn = name if name.endswith(".pdf") else name + ".json"
        tmp = os.path.join(OUT, fn + ".tmp%d" % id(self))
        open(tmp, "wb").write(data); os.replace(tmp, os.path.join(OUT, fn))
        self.send_response(200); self.end_headers(); self.wfile.write(b"ok")
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(("", int(sys.argv[1])), H).serve_forever()
