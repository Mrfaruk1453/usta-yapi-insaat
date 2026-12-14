@echo off
chcp 65001 >nul
title Usta Yapi Web Sunucusu (reCAPTCHA Backend)
echo Sunucu baslatiliyor... Tarayicida http://localhost:3000 adresini acabilirsiniz.
start http://localhost:3000
node server.js
pause
