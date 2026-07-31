#!/usr/bin/env python3
# ============================================================
#  AI & Cheating Blocker — Universal (Linux / macOS / Windows)
#  Blocks websites AND kills desktop AI/cheating apps live.
#
#  Usage:
#    Linux/macOS : sudo python3 ai_block.py block
#                  sudo python3 ai_block.py unblock
#                  sudo python3 ai_block.py monitor   ← kills desktop apps live
#    Windows     : Run CMD/PowerShell as Administrator
#                  python ai_block.py block
#                  python ai_block.py unblock
#                  python ai_block.py monitor         ← kills desktop apps live
# ============================================================

import sys, os, subprocess, datetime, platform, time, signal, socket
from concurrent.futures import ThreadPoolExecutor

# ─────────────────────────────────────────────
#  AUTO-INSTALL psutil if missing
# ─────────────────────────────────────────────
try:
    import psutil
except ImportError:
    print("[!] Installing required module: psutil ...")
    os.system(f"{sys.executable} -m pip install psutil")
    import psutil

OS = platform.system()   # "Linux" | "Darwin" | "Windows"

# ─────────────────────────────────────────────
#  DOMAINS TO BLOCK (websites)
# ─────────────────────────────────────────────
DOMAINS = [
    # OpenAI / ChatGPT
    "chat.openai.com","chatgpt.com","openai.com","api.openai.com",
    # Anthropic / Claude
    "claude.ai","anthropic.com",
    # Google AI
    "gemini.google.com","bard.google.com","aistudio.google.com",
    # Microsoft Copilot
    "copilot.microsoft.com","bing.com","sydney.bing.com",
    # Meta AI
    "meta.ai","ai.meta.com",
    # Perplexity
    "perplexity.ai","www.perplexity.ai",
    # Grok / xAI
    "grok.x.ai","x.ai","grok.com","www.grok.com",
    # DeepSeek
    "chat.deepseek.com","deepseek.com",
    # Mistral
    "chat.mistral.ai","mistral.ai",
    # Cohere
    "coral.cohere.com","cohere.com",
    # HuggingFace
    "huggingface.co","huggingchat.co",
    # Poe / You
    "poe.com","you.com",
    # Pi AI
    "pi.ai","heypi.com",
    # Character.AI
    "character.ai","beta.character.ai",
    # Replika
    "replika.com","replika.ai",
    # Writing AI
    "jasper.ai","copy.ai","writesonic.com","rytr.me",
    # Paraphrasing / Grammar
    "quillbot.com","grammarly.com","app.grammarly.com","wordtune.com",
    # Image AI
    "runwayml.com","midjourney.com","stability.ai","dreamstudio.ai",
    # Coding AI
    "copilot.github.com","cursor.sh","codeium.com","tabnine.com","phind.com",
    # Interview cheating (web)
    "lockedinai.com","www.lockedinai.com","app.lockedinai.com",
    "interviewai.me","www.interviewai.me","app.interviewai.me",
    "interviewai.io","www.interviewai.io","app.interviewai.io",
    "prateek.ai","www.prateek.ai","app.prateek.ai",
    "beyz.ai","www.beyz.ai","app.beyz.ai","release.beyz.ai",
    "finalroundai.com","www.finalroundai.com","app.finalroundai.com",
    "d12araoe7z5xxk.cloudfront.net",
    "interviewcoder.co","www.interviewcoder.co","app.interviewcoder.co",
    "parakeetai.com","www.parakeetai.com","app.parakeetai.com",
    "parakeet-ai.com","www.parakeet-ai.com","app.parakeet-ai.com",
    "cluely.ai","www.cluely.ai","app.cluely.ai",
    "janitorai.com","www.janitorai.com",
    "crushon.ai","www.crushon.ai",
    "chai-research.com","chai.ml",
    "tavernai.com","www.tavernai.com",
    # Homework / essay cheating
    "chegg.com","www.chegg.com",
    "coursehero.com","www.coursehero.com",
    "studocu.com","www.studocu.com",
    "bartleby.com","www.bartleby.com",
    "homeworkify.eu","brainly.com","mathway.com",
    "wolframalpha.com","photomath.net","socratic.org","numerade.com",
    "edubirdie.com","paperhelp.org","grademiners.com","studybay.com",
]

# ─────────────────────────────────────────────
#  DESKTOP AI/CHEATING APPS TO KILL
# ─────────────────────────────────────────────
KILL_PROCESS_PATTERNS = [
    # ── Interview cheating ──────────────────
    "lockedinai", "locked-in", "lockedin", "interviewcoder", "interview-coder",
    "finalroundai", "finalround", "final-round", "prateek", "beyzai", "beyz",
    "parakeet", "parakeetai", "parakeet-ai", "cluely", "cluelyai", "ghostwriter",
    "ghost-writer", "intervue", "interviewai", "aiinterview", "screenshotai",
    "codeshadow", "codeghost", "aiscribe", "copilot-interview", "hirevue-bypass",
    "examhelper", "answergpt", "gptanswer",

    # ── Screen overlay / hidden windows ─────
    "screenoverlay", "overlayapp", "hiddenbrowser", "stealthbrowser",
    "invisiblebrowser", "silentbrowser", "aiprompt", "promptassist",

    # ── Local AI servers ────────────────────
    "ollama", "lmstudio", "jan", "oobabooga", "textgenwebui", "koboldai",

    # ── General AI desktop apps ─────────────
    "perplexity", "chatgpt", "copilot",
]

EXACT_NAMES = {
    "Windows": [
        "LockedInAI.exe", "lockedinai.exe", "InterviewCoder.exe", "interviewcoder.exe",
        "FinalRoundAI.exe", "finalroundai.exe", "Prateek.exe", "prateek.exe",
        "BeyzAI.exe", "beyzai.exe", "Parakeet.exe", "parakeet.exe", "ParakeetAI.exe",
        "Cluely.exe", "cluely.exe", "GhostWriter.exe", "Ollama.exe", "ollama.exe",
        "LMStudio.exe", "lmstudio.exe", "jan.exe", "ChatGPT.exe",
    ],
    "Darwin": [
        "LockedIn AI", "InterviewCoder", "Final Round AI", "Parakeet", "Parakeet AI",
        "Cluely", "Ollama", "LM Studio", "Jan", "ChatGPT",
    ],
    "Linux": [
        "lockedinai", "interviewcoder", "finalroundai", "parakeet", "cluely",
        "ollama", "lmstudio", "jan",
    ],
}

BLOCK_IPS = [
    "66.33.60.0/24","76.76.21.0/24","216.150.1.0/24","216.150.16.0/24",
    "13.248.169.0/24","76.223.54.0/24","54.230.141.0/24","199.36.158.0/24",
    "104.26.2.0/24","104.26.3.0/24","172.67.213.0/24","104.21.53.0/24",
    "172.67.219.0/24","104.21.24.0/24","172.67.222.0/24","104.21.54.0/24",
]

HOSTS_PATH = r"C:\Windows\System32\drivers\etc\hosts" if OS == "Windows" else "/etc/hosts"
MARK_START = "# ===== AI_BLOCKER_START ====="
MARK_END   = "# ===== AI_BLOCKER_END ====="

# ─────────────────────────────────────────────
#  HELPERS
# ─────────────────────────────────────────────
def run(cmd, shell=False):
    return subprocess.run(cmd, capture_output=True, text=True, shell=shell)

def ts():
    return datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

def log(msg):
    print(f"[{ts()}] {msg}", flush=True)

def flush_dns():
    print("  Flushing DNS cache...")
    if OS == "Linux":
        for svc in ["systemd-resolved","nscd","dnsmasq"]:
            if run(["systemctl","restart",svc]).returncode == 0:
                print(f"  DNS flushed via {svc}."); break
    elif OS == "Darwin":
        run(["dscacheutil","-flushcache"])
        run(["killall","-HUP","mDNSResponder"])
        print("  DNS flushed (macOS).")
    elif OS == "Windows":
        run("ipconfig /flushdns", shell=True)
        print("  DNS flushed (Windows).")

# FAST Native Python Socket DNS Resolver (No subprocess calls)
def resolve_domain_fast(domain):
    v4_ips, v6_ips = set(), set()
    try:
        infos = socket.getaddrinfo(domain, None)
        for res in infos:
            family, _, _, _, sockaddr = res
            ip = sockaddr[0]
            if family == socket.AF_INET:
                v4_ips.add(ip)
            elif family == socket.AF_INET6:
                v6_ips.add(ip)
    except Exception:
        pass
    return domain, v4_ips, v6_ips

# ─────────────────────────────────────────────
#  HOSTS FILE
# ─────────────────────────────────────────────
def update_hosts_block():
    print(f"\n[HOSTS] Updating {HOSTS_PATH} ...")
    with open(HOSTS_PATH,"r") as f: content = f.read()
    if MARK_START not in content:
        lines = [f"\n{MARK_START}", f"# Added {ts()}"]
        for d in DOMAINS:
            lines.append(f"0.0.0.0  {d}")
            lines.append(f"::1  {d}")
        lines.append(MARK_END)
        with open(HOSTS_PATH,"a") as f: f.write("\n".join(lines)+"\n")
        print(f"  {len(DOMAINS)} domains added (IPv4 + IPv6).")
    else:
        print("  Hosts file already updated.")

def remove_hosts_block():
    print(f"\n[HOSTS] Cleaning {HOSTS_PATH} ...")
    with open(HOSTS_PATH,"r") as f: content = f.read()
    if MARK_START in content and MARK_END in content:
        s = content.find(MARK_START)
        e = content.find(MARK_END)+len(MARK_END)
        new = content[:s].rstrip()+"\n"+content[e:].lstrip()
        with open(HOSTS_PATH,"w") as f: f.write(new)
        print("  Hosts file cleaned.")
    else:
        print("  Nothing to remove.")

# ─────────────────────────────────────────────
#  FIREWALL
# ─────────────────────────────────────────────
LINUX_COMMENT_FW  = "AI_BLOCKER"
LINUX_COMMENT_IP  = "AI_IP_BLOCKER"
LINUX_COMMENT_DOH = "AI_DOH_BLOCKER"

DOH_RESOLVER_IPS = [
    "1.1.1.1", "1.0.0.1", "8.8.8.8", "8.8.4.4",
    "9.9.9.9", "149.112.112.112", "208.67.222.222", "208.67.220.220",
    "94.140.14.14", "94.140.15.15"
]

def _domain_to_dns_wire_hex(domain):
    parts = domain.split('.')
    hex_list = []
    for p in parts:
        hex_list.append(f"{len(p):02x}")
        hex_list.append(p.encode().hex())
    return "".join(hex_list)

def linux_block_firewall():
    print(f"\n[FIREWALL/Linux] Blocking domains via iptables...")
    r = run(["iptables","-L","OUTPUT","-n"])
    r6 = run(["ip6tables","-L","OUTPUT","-n"])
    has_ip6tables = r6.returncode == 0

    if LINUX_COMMENT_FW not in r.stdout:
        blocked = 0
        with ThreadPoolExecutor(max_workers=32) as pool:
            results = list(pool.map(resolve_domain_fast, DOMAINS))

        for domain, ips, ips6 in results:
            for ip in ips:
                run(["iptables","-A","OUTPUT","-d",ip,"-m","comment","--comment",LINUX_COMMENT_FW,"-j","DROP"])
                run(["iptables","-A","INPUT", "-s",ip,"-m","comment","--comment",LINUX_COMMENT_FW,"-j","DROP"])
            for ip6 in ips6:
                run(["ip6tables","-A","OUTPUT","-d",ip6,"-m","comment","--comment",LINUX_COMMENT_FW,"-j","DROP"])
                run(["ip6tables","-A","INPUT", "-s",ip6,"-m","comment","--comment",LINUX_COMMENT_FW,"-j","DROP"])
            if ips or ips6: blocked += 1

        for domain in DOMAINS:
            hex_pattern = _domain_to_dns_wire_hex(domain)
            run(["iptables","-A","OUTPUT","-p","udp","--dport","53",
                 "-m","string","--hex-string",hex_pattern,"--algo","bm",
                 "-m","comment","--comment",LINUX_COMMENT_FW,"-j","DROP"])
        print(f"  {blocked} domains blocked" + (" (IPv4+IPv6)." if has_ip6tables else " (IPv4 only)."))
    else:
        print("  Domain rules already active.")

    r = run(["iptables","-L","OUTPUT","-n"])
    if LINUX_COMMENT_IP not in r.stdout:
        for ip in BLOCK_IPS:
            run(["iptables","-A","OUTPUT","-d",ip,"-m","comment","--comment",LINUX_COMMENT_IP,"-j","DROP"])
            run(["iptables","-A","INPUT", "-s",ip,"-m","comment","--comment",LINUX_COMMENT_IP,"-j","DROP"])

    r = run(["iptables","-L","OUTPUT","-n"])
    if LINUX_COMMENT_DOH not in r.stdout:
        for ip in DOH_RESOLVER_IPS:
            for port in ("53","853"):
                run(["iptables","-A","OUTPUT","-d",ip,"-p","udp","--dport",port,"-m","comment","--comment",LINUX_COMMENT_DOH,"-j","DROP"])
                run(["iptables","-A","OUTPUT","-d",ip,"-p","tcp","--dport",port,"-m","comment","--comment",LINUX_COMMENT_DOH,"-j","DROP"])
            run(["iptables","-A","OUTPUT","-d",ip,"-p","tcp","--dport","443","-m","comment","--comment",LINUX_COMMENT_DOH,"-j","DROP"])
        print(f"  {len(DOH_RESOLVER_IPS)} DoH/DoT resolvers blocked.")

    os.makedirs("/etc/iptables",exist_ok=True)
    rules = run(["iptables-save"])
    with open("/etc/iptables/rules.v4","w") as f: f.write(rules.stdout)
    print("  Rules saved persistently.")

def linux_unblock_firewall():
    for comment in [LINUX_COMMENT_FW, LINUX_COMMENT_IP, LINUX_COMMENT_DOH]:
        removed = 0
        for chain in ["OUTPUT","INPUT"]:
            while True:
                r = run(["iptables","-L",chain,"-n","--line-numbers"])
                found = False
                for line in r.stdout.splitlines():
                    if comment in line:
                        run(["iptables","-D",chain,line.split()[0]])
                        removed += 1; found = True; break
                if not found: break
            while True:
                r6 = run(["ip6tables","-L",chain,"-n","--line-numbers"])
                if r6.returncode != 0: break
                found6 = False
                for line in r6.stdout.splitlines():
                    if comment in line:
                        run(["ip6tables","-D",chain,line.split()[0]])
                        removed += 1; found6 = True; break
                if not found6: break
        print(f"  Removed {removed} rules [{comment}].")
    rules = run(["iptables-save"])
    with open("/etc/iptables/rules.v4","w") as f: f.write(rules.stdout)

def macos_block_firewall():
    print(f"\n[FIREWALL/macOS] Setting up pf anchor...")
    all_ips = set(BLOCK_IPS)
    with ThreadPoolExecutor(max_workers=32) as pool:
        results = list(pool.map(resolve_domain_fast, DOMAINS))
    for _, ips, _ in results: all_ips.update(ips)
    
    lines = ["# AI Blocker pf rules\n"]
    for ip in all_ips:
        lines.append(f'block drop out quick to {ip}\n')
        lines.append(f'block drop in  quick from {ip}\n')
    PF_ANCHOR_FILE = "/etc/pf.anchors/ai_blocker"
    PF_CONF = "/etc/pf.conf"
    os.makedirs("/etc/pf.anchors",exist_ok=True)
    with open(PF_ANCHOR_FILE,"w") as f: f.writelines(lines)
    with open(PF_CONF,"r") as f: pf = f.read()
    if 'anchor "ai_blocker"' not in pf:  pf += '\nanchor "ai_blocker"\n'
    if 'load anchor "ai_blocker" from "/etc/pf.anchors/ai_blocker"' not in pf: 
        pf += 'load anchor "ai_blocker" from "/etc/pf.anchors/ai_blocker"\n'
    with open(PF_CONF,"w") as f: f.write(pf)
    run(["pfctl","-e"]); run(["pfctl","-f",PF_CONF])
    print("  pf firewall enabled.")

def macos_unblock_firewall():
    PF_ANCHOR_FILE = "/etc/pf.anchors/ai_blocker"
    PF_CONF = "/etc/pf.conf"
    if os.path.exists(PF_ANCHOR_FILE): os.remove(PF_ANCHOR_FILE)
    with open(PF_CONF,"r") as f: lines = f.readlines()
    with open(PF_CONF,"w") as f:
        f.writelines([l for l in lines if 'ai_blocker' not in l])
    run(["pfctl","-f",PF_CONF])
    print("  pf firewall cleaned.")

def windows_block_firewall():
    print(f"\n[FIREWALL/Windows] Adding firewall rules...")
    all_ips = set(BLOCK_IPS)
    with ThreadPoolExecutor(max_workers=32) as pool:
        results = list(pool.map(resolve_domain_fast, DOMAINS))
    for _, ips, _ in results: all_ips.update(ips)
    
    for i,ip in enumerate(all_ips):
        run(f'netsh advfirewall firewall add rule name="AI_BLOCKER_{i}" dir=out action=block remoteip={ip}', shell=True)
        run(f'netsh advfirewall firewall add rule name="AI_BLOCKER_{i}_in" dir=in action=block remoteip={ip}', shell=True)
    print(f"  {len(all_ips)} IPs blocked.")

def windows_unblock_firewall():
    r = run('netsh advfirewall firewall show rule name=all', shell=True)
    removed = 0
    for line in r.stdout.splitlines():
        if line.startswith("Rule Name:"):
            rule = line.replace("Rule Name:","").strip()
            if rule.startswith("AI_BLOCKER_"):
                run(f'netsh advfirewall firewall delete rule name="{rule}"', shell=True)
                removed += 1
    print(f"  Removed {removed} firewall rules.")

# ─────────────────────────────────────────────
#  DESKTOP APP KILLER — real-time monitor
# ─────────────────────────────────────────────
killed_pids = set()

def is_ai_app(proc):
    try:
        name = proc.name().lower()
    except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
        return False

    # Exact match first (Fast)
    for exact in EXACT_NAMES.get(OS, []):
        if exact.lower() == name:
            return True

    # Substring match on process name (Fast)
    for pattern in KILL_PROCESS_PATTERNS:
        if pattern.lower() in name:
            return True

    # Substring match on cmdline/exe (Only if name check didn't match)
    try:
        cmdline = " ".join(proc.cmdline() or []).lower()
        exe = (proc.exe() or "").lower()
        for pattern in KILL_PROCESS_PATTERNS:
            p = pattern.lower()
            if len(p) <= 3:
                # Require exact basename or process name match for short patterns (e.g. "jan")
                exe_name = os.path.basename(exe)
                if p == name or p == exe_name or f"/{p}" in exe_name or f"\\{p}" in exe_name:
                    return True
            else:
                if p in cmdline or p in exe:
                    return True
    except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
        pass

    return False

def kill_ai_apps(verbose=True):
    count = 0
    for proc in psutil.process_iter(['pid','name']):
        if proc.pid in killed_pids:
            continue
        if is_ai_app(proc):
            try:
                name = proc.name()
                pid  = proc.pid
                proc.kill()
                killed_pids.add(pid)
                log(f"[KILLED] {name}  (PID {pid})")
                count += 1
            except (psutil.NoSuchProcess, psutil.AccessDenied):
                pass
    return count

def monitor_loop(interval=2):
    log(f"[MONITOR] Real-time desktop app killer started (scan every {interval}s)")
    log("[MONITOR] Press Ctrl+C to stop.\n")
    try:
        while True:
            kill_ai_apps(verbose=True)
            time.sleep(interval)
    except KeyboardInterrupt:
        print()
        log("[MONITOR] Stopped.")

# ─────────────────────────────────────────────
#  PRIVILEGE CHECK & GNOME SHORTCUTS
# ─────────────────────────────────────────────
def check_privileges():
    if OS == "Windows":
        import ctypes
        return bool(ctypes.windll.shell32.IsUserAnAdmin())
    else:
        return os.geteuid() == 0

GNOME_SCREENSHOT_KEYS = [
    ("org.gnome.shell.keybindings", "show-screenshot-ui"),
    ("org.gnome.shell.keybindings", "screenshot"),
    ("org.gnome.shell.keybindings", "screenshot-window"),
    ("org.gnome.shell.keybindings", "screenshot-clip"),
    ("org.gnome.shell.keybindings", "screenshot-window-clip"),
    ("org.gnome.settings-daemon.plugins.media-keys", "screenshot"),
    ("org.gnome.settings-daemon.plugins.media-keys", "screenshot-clip"),
    ("org.gnome.settings-daemon.plugins.media-keys", "window-screenshot"),
    ("org.gnome.settings-daemon.plugins.media-keys", "window-screenshot-clip"),
    ("org.gnome.settings-daemon.plugins.media-keys", "area-screenshot"),
    ("org.gnome.settings-daemon.plugins.media-keys", "area-screenshot-clip"),
]

def _desktop_user_env():
    user = os.environ.get("SUDO_USER") or os.environ.get("USER")
    if not user or user == "root":
        return None
    r = run(["id","-u",user])
    if r.returncode != 0: return None
    uid = r.stdout.strip()
    return user, uid

def _run_as_user(gsettings_args):
    info = _desktop_user_env()
    if not info: return False
    user, uid = info
    env_prefix = [
        "sudo","-u",user,
        f"DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/{uid}/bus",
        f"XDG_RUNTIME_DIR=/run/user/{uid}",
    ]
    r = run(env_prefix + ["gsettings"] + gsettings_args)
    return r.returncode == 0

def linux_disable_screenshot_shortcuts():
    print("\n[SCREENSHOT] Disabling GNOME screenshot keybindings...")
    ok = 0
    for schema, key in GNOME_SCREENSHOT_KEYS:
        if _run_as_user(["set", schema, key, "[]"]): ok += 1
    print(f"  {ok}/{len(GNOME_SCREENSHOT_KEYS)} shortcuts disabled.")

def linux_restore_screenshot_shortcuts():
    print("\n[SCREENSHOT] Restoring GNOME screenshot keybindings...")
    ok = 0
    for schema, key in GNOME_SCREENSHOT_KEYS:
        if _run_as_user(["reset", schema, key]): ok += 1
    print(f"  {ok}/{len(GNOME_SCREENSHOT_KEYS)} shortcuts restored.")

# ─────────────────────────────────────────────
#  BLOCK & UNBLOCK (OPTIMIZED EXECUTION ORDER)
# ─────────────────────────────────────────────
def block(log_fn=print):
    log_fn("=" * 60)
    log_fn(f"  AI & CHEATING BLOCKER — BLOCKING [{OS}]")
    log_fn("=" * 60)

    # 1. Kill running desktop AI apps
    log_fn("[DESKTOP] Killing running AI/cheating apps...")
    count = kill_ai_apps()
    log_fn(f"  {count} app(s) killed.")

    # 2. Block via Firewall FIRST (while DNS resolution still works natively)
    if OS == "Linux":      linux_block_firewall()
    elif OS == "Darwin":   macos_block_firewall()
    elif OS == "Windows":  windows_block_firewall()

    # 3. Update Hosts File AFTER resolving domain IPs
    update_hosts_block()
    flush_dns()

    # 4. Disable screenshot shortcuts on Linux
    if OS == "Linux":
        linux_disable_screenshot_shortcuts()

    log_fn("  WEBSITES BLOCKED + DESKTOP APPS KILLED.")

def unblock(log_fn=print):
    log_fn("=" * 60)
    log_fn(f"  AI & CHEATING BLOCKER — UNBLOCKING [{OS}]")
    log_fn("=" * 60)

    remove_hosts_block()
    flush_dns()

    if OS == "Linux":
        log_fn("[FIREWALL/Linux] Removing firewall rules...")
        linux_unblock_firewall()
        linux_restore_screenshot_shortcuts()
    elif OS == "Darwin":   macos_unblock_firewall()
    elif OS == "Windows":  windows_unblock_firewall()

    log_fn("  ALL DONE. Everything is unblocked.")

# ALIASES FOR MAIN.PY COMPATIBILITY
KILL_PATTERNS  = KILL_PROCESS_PATTERNS
kill_apps      = kill_ai_apps
MARKER_START   = MARK_START

if __name__ == '__main__':
    if not check_privileges():
        print("ERROR: Run with sudo (Linux/macOS) or as Administrator (Windows).")
        sys.exit(1)

    COMMANDS = ("block","unblock","monitor","kill")
    if len(sys.argv) < 2 or sys.argv[1] not in COMMANDS:
        print("Usage: python ai_block.py <block|unblock|monitor|kill>")
        sys.exit(1)

    cmd = sys.argv[1]
    if cmd == "block":     block()
    elif cmd == "unblock": unblock()
    elif cmd == "monitor": monitor_loop()
    elif cmd == "kill":    kill_ai_apps()