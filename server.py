#!/usr/bin/env python3
"""Serve the offline console and relay its fixed SunnyConf API routes over the LAN."""
import argparse
import concurrent.futures
import http.client
import ipaddress
import json
from pathlib import Path
import re
import shutil
import socket
import subprocess
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
import webbrowser

DIST = Path(__file__).resolve().parent / "dist"
LAN = tuple(map(ipaddress.ip_network, (
    "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "169.254.0.0/16",
    "127.0.0.0/8", "fc00::/7", "::1/128",
)))
READ_LIMIT = 2 * 1024 * 1024
PATHS = {"/health": "GET", "/pair": "POST", "/status": "GET", "/schema": "GET", "/values": "GET"}
STATIC = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/style.css": ("style.css", "text/css; charset=utf-8"),
    "/app.js": ("app.js", "text/javascript; charset=utf-8"),
    "/translations.js": ("translations.js", "text/javascript; charset=utf-8"),
    "/icon.svg": ("icon.svg", "image/svg+xml"),
}


def device_address(raw):
    raw = raw.strip()
    if not raw or len(raw) > 255:
        raise ValueError("invalid_address")
    parts = urlsplit(raw if "://" in raw else "http://" + raw)
    host, port = parts.hostname, parts.port
    if port is None:
        port = 8765
    if (parts.scheme != "http" or not host or parts.username is not None or parts.password is not None
            or parts.path not in ("", "/") or parts.query or parts.fragment or not 1 <= port <= 65535):
        raise ValueError("invalid_address")
    if host in ("localhost", "localhost."):
        return "127.0.0.1", port
    try:
        addresses = [ipaddress.ip_address(host)]
    except ValueError:
        if not re.fullmatch(r"(?i)(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.)+local\.?", host):
            raise ValueError("invalid_address") from None
        addresses = [ipaddress.ip_address(entry[4][0]) for entry in
                     socket.getaddrinfo(host, port, type=socket.SOCK_STREAM)]
    permitted = [ip for ip in addresses if any(ip in network for network in LAN)]
    if not permitted:
        raise ValueError("invalid_address")
    # Connect to the validated address, avoiding a second name resolution.
    return str(min(permitted, key=lambda ip: ip.version)), port


def dns_sd(*args, timeout):
    process = subprocess.Popen(["dns-sd", *args], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    try:
        output, _ = process.communicate(timeout=timeout)
    except subprocess.TimeoutExpired:
        process.terminate()
        output, _ = process.communicate()
    return output.decode(errors="replace")


def discover():
    if not shutil.which("dns-sd"):
        return {"available": False, "devices": []}
    service = "_sunnyconf._tcp"
    entries = set()
    for line in dns_sd("-B", service, "local.", timeout=2.5).splitlines():
        entry = re.search(r"\b(Add|Rmv)\s+\d+\s+(-?\d+)\s+local\.\s+_sunnyconf\._tcp\.\s+(.+)$", line)
        if entry:
            action, interface, name = entry.groups()
            if action == "Add":
                entries.add((name, interface))
            else:
                entries.discard((name, interface))

    def resolve(name):
        for line in dns_sd("-L", name, service, "local.", timeout=1.8).splitlines():
            match = re.search(r"can be reached at ([\w.-]+):(\d+)\s", line)
            if match:
                host, port = match.groups()
                return {"name": name, "address": f"{host}:{port}"}
        return None

    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(resolve, sorted({name for name, _ in entries})[:12]))
    return {"available": True, "devices": [item for item in results if item]}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *_):
        # Pairing material and device addresses are not logged.
        pass

    def setup(self):
        super().setup()
        self.connection.settimeout(10)

    def reply(self, status, data, content_type="application/json; charset=utf-8"):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy",
                         "default-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def json(self, status, body):
        self.reply(status, json.dumps(body, ensure_ascii=False).encode())

    def handle_request(self):
        expected_host = f"127.0.0.1:{self.server.server_port}"
        origin = self.headers.get("Origin")
        if self.headers.get("Host") != expected_host or (origin and origin != "http://" + expected_host):
            return self.json(403, {"error": "origin"})
        if self.path in STATIC and self.command in ("GET", "HEAD"):
            path, mime = STATIC[self.path]
            return self.reply(200, (DIST / path).read_bytes(), mime)
        if not self.path.startswith("/api/"):
            return self.json(404, {"error": "not_found"})
        if self.headers.get("X-SunnyConf-Client") != "local-web" or self.headers.get("Sec-Fetch-Site") == "cross-site":
            return self.json(403, {"error": "origin"})
        if self.path == "/api/discover" and self.command == "GET":
            try:
                return self.json(200, discover())
            except OSError:
                return self.json(200, {"available": False, "devices": []})
        upstream = self.path[4:]
        method = PATHS.get(upstream)
        if re.fullmatch(r"/params/[A-Za-z0-9_]{1,120}", upstream):
            method = "PUT"
        if method is None:
            return self.json(404, {"error": "not_found"})
        if method != self.command:
            return self.json(405, {"error": "method"})
        connection = None
        try:
            address, port = device_address(self.headers.get("X-SunnyConf-Device", ""))
            if ipaddress.ip_address(address).is_loopback and port == self.server.server_port:
                raise ValueError("invalid_address")
            headers = {"Accept": "application/json"}
            if upstream not in ("/health", "/pair"):
                token = self.headers.get("Authorization", "")
                if not re.fullmatch(r"Bearer [A-Za-z0-9._~+/=-]{1,512}", token):
                    return self.json(401, {"error": "unauthorized"})
                headers["Authorization"] = token
            body = None
            if method != "GET":
                size = int(self.headers.get("Content-Length", 0))
                if not 0 < size <= 8192:
                    return self.json(400, {"error": "bad_request"})
                body = self.rfile.read(size)
                if not isinstance(json.loads(body), dict):
                    return self.json(400, {"error": "bad_request"})
                headers["Content-Type"] = "application/json"
            connection = http.client.HTTPConnection(address, port, timeout=5)
            connection.request(method, upstream, body=body, headers=headers)
            response = connection.getresponse()
            raw = response.read(READ_LIMIT + 1)
            if 300 <= response.status < 400 or len(raw) > READ_LIMIT:
                return self.json(502, {"error": "invalid_response"})
            data = json.loads(raw)
            if not isinstance(data, dict):
                return self.json(502, {"error": "invalid_response"})
            return self.json(response.status, data)
        except ValueError as error:
            key = "invalid_address" if str(error) == "invalid_address" else "invalid_response"
            return self.json(400 if key == "invalid_address" else 502, {"error": key})
        except (OSError, http.client.HTTPException):
            return self.json(502, {"error": "offline"})
        finally:
            if connection:
                connection.close()

    do_GET = do_HEAD = do_POST = do_PUT = handle_request


def main():
    parser = argparse.ArgumentParser(description="SunnyConf offline web console")
    parser.add_argument("--port", type=int, default=8676)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    try:
        with ThreadingHTTPServer(("127.0.0.1", args.port), Handler) as server:
            url = f"http://127.0.0.1:{server.server_port}"
            print(f"SunnyConf: {url}", flush=True)
            if not args.no_browser:
                threading.Thread(target=webbrowser.open, args=(url,), daemon=True).start()
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
    except OSError as error:
        parser.exit(1, f"Cannot start SunnyConf: {error}\n")


if __name__ == "__main__":
    main()
