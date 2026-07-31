$ErrorActionPreference = "Stop"

# Build from Windows with Python installed. The finished single-file application
# is written to dist\\ExamGuard.exe.
python -m pip install --upgrade pyinstaller psutil requests
python -m PyInstaller --noconfirm --clean --onefile --windowed --name ExamGuard --hidden-import=requests --hidden-import=client_secrets main.py

Write-Host "Build complete: dist\\ExamGuard.exe"
