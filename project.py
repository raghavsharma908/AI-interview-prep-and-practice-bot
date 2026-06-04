import http.server
import socketserver
import webbrowser
import threading
import time

PORT = 8000

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        # Silence default terminal logs to keep output readable
        pass

def launch_server():
    """Starts the HTTP server on the designated PORT."""
    # Allow port reuse to avoid 'Address already in use' errors on quick restarts
    socketserver.TCPServer.allow_reuse_address = True
    try:
        with socketserver.TCPServer(("", PORT), CustomHTTPRequestHandler) as httpd:
            print(f"[Elevate Engine] Server successfully hosted locally at: http://localhost:{PORT}")
            httpd.serve_forever()
    except Exception as e:
        print(f"[Elevate Engine] Failed to start server: {e}")

if __name__ == "__main__":
    print("[Elevate Engine] Initializing Web Prep environment...")
    
    # Run the HTTP server in a daemon thread so it shuts down when the script exits
    server_thread = threading.Thread(target=launch_server, daemon=True)
    server_thread.start()
    
    # Wait briefly for the server socket to bind
    time.sleep(0.5)
    
    # Launch default web browser
    target_url = f"http://localhost:{PORT}/index.html"
    print(f"[Elevate Engine] Launching default web browser targeting {target_url} ...")
    webbrowser.open(target_url)
    
    print("[Elevate Engine] Prep environment is active. Press Ctrl+C to terminate the local server.")
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n[Elevate Engine] Terminating server thread. Goodbye!")
