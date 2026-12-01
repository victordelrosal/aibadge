#!/usr/bin/env python3
"""nci-register.py: is this learner an NCI student, whatever email they signed up with?

Victor, 1 Dec 2026: NCI students sometimes register with Gmail, so an address that does not end in
ncirl.ie is not proof someone is external. Before treating anyone as external (price, payment words),
check them against the local NCI class registers.

Usage: python3 nci-register.py "<email>" "<full name>" [more "<email>" "<name>" pairs]
Prints one line per learner: NCI (with the register files that match) or NOT FOUND.
Reads local files only; contains no student data itself.
"""
import os, sys, zipfile, time

NCI = os.path.expanduser("~/Dropbox/Dropbox24/NCI-Main_Misc")
NAME_HINTS = ("roster", "class_list", "class-list", "class list", "student_list", "student list", "students")
EXTS = (".csv", ".json", ".xlsx", ".md")
MAX_DEPTH = 6
RECENT_DAYS = 400  # this academic year and last


def registers():
    cutoff = time.time() - RECENT_DAYS * 86400
    base_depth = NCI.rstrip("/").count("/")
    for root, dirs, files in os.walk(NCI):
        dirs[:] = [d for d in dirs if d not in ("node_modules", ".git")]
        if root.count("/") - base_depth >= MAX_DEPTH:
            dirs[:] = []
        for f in files:
            low = f.lower()
            if low.endswith(EXTS) and any(h in low for h in NAME_HINTS):
                p = os.path.join(root, f)
                try:
                    if os.path.getmtime(p) >= cutoff:
                        yield p
                except OSError:
                    pass


def text_of(p):
    try:
        if p.endswith(".xlsx"):
            z = zipfile.ZipFile(p)
            return " ".join(z.read(n).decode("utf8", "ignore") for n in z.namelist()
                            if n.startswith(("xl/sharedStrings", "xl/worksheets")))
        with open(p, errors="ignore") as fh:
            return fh.read()
    except Exception:
        return ""


def main(args):
    if not args or len(args) % 2:
        sys.exit(__doc__)
    people = [(args[i].strip().lower(), args[i + 1].strip()) for i in range(0, len(args), 2)]
    if any(e.endswith("ncirl.ie") for e, _ in people):
        pass  # still checked below, so the cohort file is reported
    texts = {p: text_of(p).lower() for p in registers()}
    for email, name in people:
        local = email.split("@")[0]
        parts = [w.lower() for w in name.split() if len(w) > 2]
        hits = []
        for p, t in texts.items():
            by_email = email in t or (len(local) > 5 and local in t)
            by_name = len(parts) >= 2 and all(w in t for w in parts)
            if by_email or by_name:
                hits.append(("email" if by_email else "name") + ": " + p.replace(NCI, "nci"))
        if email.endswith("ncirl.ie") or hits:
            print(f"NCI      {email}  " + ("; ".join(hits[:3]) if hits else "(ncirl.ie address)"))
        else:
            print(f"NOT FOUND {email}  (no register match; ask before treating as external)")


if __name__ == "__main__":
    main(sys.argv[1:])
