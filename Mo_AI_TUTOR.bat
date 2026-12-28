@echo off
title AI TUTOR
set OLLAMA_ORIGINS=*
start "" /B ollama serve >nul 2>&1
cd /d "C:\AI TUTOR"
start "" http://localhost:5175
npm run dev -- --port 5175
