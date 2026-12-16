"""Stage or serve only the files needed by the static candidature planner."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copyfile
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parent
SITE_FILES = (
    "index.html", "boot.js", "app.js", "planner.js", "data.json", "data-embed.js",
    "assets/banners/applied-computing.jpg",
    "assets/banners/electrical-electronic-engineering.jpg",
    "assets/banners/infrastructure-systems-engineering.jpg",
    "assets/banners/master-of-health-sciences.jpg",
)


def stage(destination):
    destination.mkdir(parents=True, exist_ok=True)
    if any(destination.iterdir()):
        raise ValueError("Site destination must be empty.")
    for name in SITE_FILES:
        target = destination / name
        target.parent.mkdir(parents=True, exist_ok=True)
        copyfile(ROOT / name, target)


class PlannerHandler(SimpleHTTPRequestHandler):
    def list_directory(self, path):
        self.send_error(404)
        return None

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--stage", type=Path, help="copy site files into an empty directory")
    mode.add_argument("--port", type=int, default=8080, help="serve locally on this port")
    args = parser.parse_args()
    if args.stage is not None:
        try:
            stage(args.stage)
        except (OSError, ValueError) as error:
            parser.exit(1, f"{error}\n")
        return
    with TemporaryDirectory(prefix="csm-planner-") as directory:
        stage(Path(directory))
        handler = partial(PlannerHandler, directory=directory)
        with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
            print(f"CSM Planner at http://127.0.0.1:{server.server_port}/", flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass


if __name__ == "__main__":
    main()
