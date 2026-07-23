$ErrorActionPreference = "Stop"

# Build from Windows with Python installed. The finished single-file application
# is written to dist\\ExamGuard.exe.
python -m pip install --upgrade pyinstaller psutil requests
python -m PyInstaller --noconfirm --clean --onefile --windowed --name ExamGuard --hidden-import=requests --hidden-import=client_secrets main.py

Write-Host "Build complete: dist\\ExamGuard.exe"

#!/bin/bash
# Build from macOS with Python 3 installed (python.org build recommended,
# so tkinter is bundled). The finished .app is written to dist/ExamGuard.app
set -e

python3 -m pip install --upgrade pyinstaller psutil requests

python3 -m PyInstaller --noconfirm --clean --onefile --windowed \
  --name ExamGuard \
  --hidden-import=requests \
  --hidden-import=client_secrets \
  main.py

echo "Build complete: dist/ExamGuard.app (and dist/ExamGuard binary)"

#!/bin/bash
# Build from Linux with Python 3 + tkinter installed.
# Debian/Ubuntu: sudo apt install python3-tk python3-dev
# Fedora:        sudo dnf install python3-tkinter
# The finished single-file binary is written to dist/ExamGuard
set -e

python3 -m pip install --upgrade pyinstaller psutil requests

python3 -m PyInstaller --noconfirm --clean --onefile \
  --name ExamGuard \
  --hidden-import=requests \
  --hidden-import=client_secrets \
  main.py

echo "Build complete: dist/ExamGuard"
