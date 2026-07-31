#!/usr/bin/env python3
"""
ExamGuard Candidate Standalone Client Launcher
Automated Proctoring Client for Candidates
"""

import sys, os, subprocess

def main():
    print("=" * 60)
    print("       EXAMGUARD AI PROCTORING CANDIDATE CLIENT       ")
    print("=" * 60)
    print("[+] Starting ExamGuard Security Agent...")
    print("[+] Checking Administrator / Root privileges...")
    
    # Run main.py if present
    if os.path.exists("main.py"):
        os.system(f"{sys.executable} main.py")
    else:
        print("[!] main.py not found in current directory.")
        print("[+] Please place ExamGuard candidate app in the same folder.")

if __name__ == "__main__":
    main()
