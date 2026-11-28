@echo off
cd /d "%~dp0"
echo Vektor Kurumsal Web Sitesi baslatiliyor: http://localhost:8092
start "" "http://localhost:8092/index.html"
python -m http.server 8092
