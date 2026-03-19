import http.server
import socketserver
import json
import urllib.request
import os
import time

# --- CONFIGURACIÓN DE SEGURIDAD ---
# Máximo de peticiones por minuto por IP
RATE_LIMIT_STRICT = 5 
# Diccionario para rastrear peticiones: {ip: [timestamps]}
request_history = {}

def is_rate_limited(ip):
    now = time.time()
    if ip not in request_history:
        request_history[ip] = []
    
    # Limpiar timestamps antiguos (más de 60 segundos)
    request_history[ip] = [t for t in request_history[ip] if now - t < 60]
    
    if len(request_history[ip]) >= RATE_LIMIT_STRICT:
        return True
    
    request_history[ip].append(now)
    return False

# Puerto inyectado por Cloud Run, por defecto 8000
PORT = int(os.environ.get("PORT", 8000))

# LEER CLAVE DE LAS VARIABLES DE ENTORNO EN GITHUB/GCP
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")

if not GEMINI_API_KEY:
    print("ADVERTENCIA: No se ha configurado la variable de entorno GEMINI_API_KEY. Las peticiones a la IA fallarán.")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PUBLIC_DIR = os.path.join(BASE_DIR, "public")

class ProxyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    # Ocultar la versión del servidor por seguridad
    server_version = "MPF-Server"
    sys_version = ""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=PUBLIC_DIR, **kwargs)

    def end_headers(self):
        # Cabeceras de Seguridad Globales (Hardening)
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'DENY') # Prevenir Clickjacking
        self.send_header('X-XSS-Protection', '1; mode=block')
        self.send_header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
        super().end_headers()

    def do_POST(self):
        if self.path == '/api/chat':
            # Obtener IP del cliente (considerando proxies de Cloud Run si fuera necesario)
            client_ip = self.client_address[0]
            
            if is_rate_limited(client_ip):
                self.send_response(429)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Demasiadas peticiones. Intenta de nuevo en un minuto."}).encode('utf-8'))
                return

            content_length_str = self.headers.get('Content-Length')
            if not content_length_str:
                self.send_error(411, "Length Required")
                return
                
            content_length = int(content_length_str)
            # Vulnerabilidad DoS Prevenida: Limitar a 1 MB el tamaño máximo del payload
            if content_length > 1024 * 1024: 
                self.send_error(413, "Payload Too Large")
                return
                
            post_data = self.rfile.read(content_length)
            
            try:
                # Leer el payload enviado desde el Frontend
                client_payload = json.loads(post_data.decode('utf-8'))
                
                # Construir la URL de Google con la API_KEY secreta del Backend
                url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_API_KEY}"
                
                # Crear la petición hacia Google
                req = urllib.request.Request(url, data=json.dumps(client_payload).encode('utf-8'), headers={'Content-Type': 'application/json'})
                
                # Realizar la consulta a Gemini y leer respuesta
                with urllib.request.urlopen(req) as response:
                    google_response = response.read()
                    
                # Devolver la respuesta al Frontend
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(google_response)
                
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                error_response = json.dumps({"error": str(e)})
                self.wfile.write(error_response.encode('utf-8'))
                
        else:
            self.send_error(404, "Not Found")

if __name__ == "__main__":
    with socketserver.TCPServer(("", PORT), ProxyHTTPRequestHandler) as httpd:
        print(f"Servidor backend activo sirviendo en el puerto {PORT}")
        print("Asegúrate de colocar tu API_KEY en server.py")
        httpd.serve_forever()
