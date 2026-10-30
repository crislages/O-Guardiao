#!/usr/bin/env python3
"""
Servidor HTTP com suporte para guardar os dados dos jogos em JSON
Escola dos Guardiões — A Arca dos Três Guardiões
Suporta sincronização colaborativa entre computadores e página do professor
"""
import http.server
import socketserver
import json
import os
import datetime
import urllib.parse

PORT = 8080
DIRECTORY = os.path.dirname(os.path.abspath(__file__))
FILE_PATH = os.path.join(DIRECTORY, 'jogos_guardioes.json')

INITIAL_GAME_STATE = {
    "versao": "1.0",
    "projeto": "A Arca dos Três Guardiões da Escola",
    "data_atualizacao": "",
    "cena_atual": 0,
    "alunos_atribuidos": {
        "palavras": "",
        "numeros": "",
        "natureza": ""
    },
    "enigmas": {
        "words": [False, False, False],
        "numbers": [False, False, False],
        "nature": [False, False, False]
    },
    "discos": {
        "words": ["A", "A", "A", "A", "A", "A"],
        "numbers": [0, 0, 0, 0, 0],
        "nature": ["A", "A", "A", "A", "A", "A"]
    },
    "discos_destrancados": {
        "words": False,
        "numbers": False,
        "nature": False
    },
    "alavancas_cofre": [0, 0, 0, 0, 0, 0, 0, 0],
    "cofre_aberto": False,
    "respostas_enigmas": {
        "words": {
            "step1": {},
            "step2": {},
            "step3": {}
        },
        "numbers": {
            "step1": {},
            "step2": {},
            "step3": {}
        },
        "nature": {
            "step1": {},
            "step2": {},
            "step3": {}
        }
    }
}

def get_initial_state():
    state = json.loads(json.dumps(INITIAL_GAME_STATE))
    state["data_atualizacao"] = datetime.datetime.utcnow().isoformat() + "Z"
    return state

class GuardioesHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def do_GET(self):
        parsed_path = urllib.parse.urlparse(self.path).path
        if parsed_path == '/api/load-game':
            try:
                if not os.path.exists(FILE_PATH):
                    data = get_initial_state()
                    with open(FILE_PATH, 'w', encoding='utf-8') as f:
                        json.dump(data, f, ensure_ascii=False, indent=2)
                else:
                    with open(FILE_PATH, 'r', encoding='utf-8') as f:
                        data = json.load(f)

                payload = json.dumps(data, ensure_ascii=False).encode('utf-8')
                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(payload)
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                err_msg = json.dumps({"status": "error", "erro": str(e)})
                self.wfile.write(err_msg.encode('utf-8'))
        else:
            super().do_GET()

    def do_POST(self):
        parsed_path = urllib.parse.urlparse(self.path).path
        if parsed_path == '/api/save-game':
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            try:
                data = json.loads(post_data.decode('utf-8'))
                data["data_atualizacao"] = datetime.datetime.utcnow().isoformat() + "Z"
                with open(FILE_PATH, 'w', encoding='utf-8') as f:
                    json.dump(data, f, ensure_ascii=False, indent=2)
                
                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(b'{"status":"ok","mensagem":"Dados guardados com sucesso"}')
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                err_msg = json.dumps({"status":"error", "erro": str(e)})
                self.wfile.write(err_msg.encode('utf-8'))

        elif parsed_path == '/api/reset-game':
            try:
                data = get_initial_state()
                with open(FILE_PATH, 'w', encoding='utf-8') as f:
                    json.dump(data, f, ensure_ascii=False, indent=2)
                
                self.send_response(200)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(b'{"status":"ok","mensagem":"Jogo reiniciado e dados limpos com sucesso"}')
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                err_msg = json.dumps({"status":"error", "erro": str(e)})
                self.wfile.write(err_msg.encode('utf-8'))
        else:
            self.send_response(404)
            self.end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

if __name__ == '__main__':
    socketserver.TCPServer.allow_reuse_address = True
    try:
        with socketserver.TCPServer(("", PORT), GuardioesHandler) as httpd:
            print(f"Servidor dos Guardiões ativo em http://localhost:{PORT}")
            httpd.serve_forever()
    except Exception as e:
        print(f"Erro no servidor: {e}")
