@echo off
cd /d "%~dp0"
if not exist .venv\Scripts\python.exe (
 py -3.12 -m venv .venv || goto fail
)
.venv\Scripts\python.exe -m pip install -r requirements.txt || goto fail
echo Opening ChurnIQ Studio on http://127.0.0.1:8502
.venv\Scripts\python.exe server.py
:fail
pause
