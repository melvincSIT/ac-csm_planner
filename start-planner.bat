@echo off
cd /d "%~dp0"
set PORT=%1
if "%PORT%"=="" set PORT=8080
python serve_planner.py --port "%PORT%"
