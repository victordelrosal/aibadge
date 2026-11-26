#!/usr/bin/env python3
"""AI Badge: Build pipeline. Reads every request and paid seat from the worker's KV and writes
reports/build-pipeline.html (gitignored: learner names never reach the public repo).

  python3 scripts/build_pipeline.py            # write the report and print a summary
  python3 scripts/build_pipeline.py --checkout on|off   # open or shut payments (KV config:buildcheckout)

Needs wrangler OAuth (~/.wrangler) and node 22 via nvm, as for worker deploys.
"""
import html, json, os, shlex, subprocess, sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORKER = ROOT / "worker"
OUT = ROOT / "reports" / "build-pipeline.html"


def wr(*args):
    env = dict(os.environ)
    env.pop("CLOUDFLARE_API_TOKEN", None)
    # every argument is quoted: KV keys carry emails typed by strangers on the public form
    cmd = "source ~/.nvm/nvm.sh >/dev/null && nvm use 22 >/dev/null && npx wrangler " + " ".join(shlex.quote(a) for a in args)
    r = subprocess.run(["bash", "-lc", cmd], cwd=WORKER, env=env, capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr[-800:])
    return r.stdout


def kv_list(prefix):
    out = wr("kv", "key", "list", "--binding", "SLOTS", "--remote", "--prefix", prefix)
    return [k["name"] for k in json.loads(out[out.index("["):])]


def kv_get(key):
    return json.loads(wr("kv", "key", "get", "--binding", "SLOTS", "--remote", key))


def main():
    if len(sys.argv) == 3 and sys.argv[1] == "--checkout" and sys.argv[2] in ("on", "off"):
        wr("kv", "key", "put", "--binding", "SLOTS", "--remote", "config:buildcheckout", sys.argv[2])
        print(f"checkout {sys.argv[2]} (reaches the edge within about a minute)")
        return
    reqs = [kv_get(k) for k in kv_list("buildreq:")]
    seats = [kv_get(k) for k in kv_list("buildseat:")]
    seat_by = {s["email"]: s for s in seats}
    reqs.sort(key=lambda r: r.get("firstAt", ""), reverse=True)
    live = [s for s in seats if s.get("livemode")]
    net = sum(s.get("amountCents", 0) for s in live) / 100
    outside = [r for r in reqs if not r.get("nci")]
    l1 = sum(1 for r in outside if r.get("l1") == "have")
    employer = sum(1 for r in outside if r.get("payer") == "employer")
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")

    def esc(v):
        return html.escape(str(v or ""))

    rows = "".join(
        f"<tr class='{'paid' if r['email'] in seat_by else ''}{' nci' if r.get('nci') else ''}'>"
        f"<td>{esc(r.get('firstAt','')[:10])}</td><td><b>{esc(r.get('name'))}</b><br><span>{esc(r.get('email'))}</span></td>"
        f"<td>{esc(r.get('role'))}</td><td class='task'>{esc(r.get('task'))}</td>"
        f"<td>{esc(r.get('l1'))}</td><td>{esc(r.get('payer'))}{' x'+str(r.get('seats')) if (r.get('seats') or 1)>1 else ''}<br><span>{esc(r.get('intent','course'))} · {esc(r.get('evening',''))}{' · split' if r.get('split') else ''}</span></td><td>{esc(r.get('fare'))}</td>"
        f"<td>{'yes' if r.get('liveSession') else ''}</td><td>{esc(r.get('ref') or r.get('source'))}</td>"
        f"<td>{'PAID' if r['email'] in seat_by else ('NCI: no sale' if r.get('nci') else 'reply')}</td></tr>"
        for r in reqs)
    seat_rows = "".join(
        f"<tr><td>{esc(s.get('paidAt','')[:10])}</td><td>{esc(s.get('name'))}<br><span>{esc(s.get('email'))}</span></td>"
        f"<td>{esc(s.get('fare'))}</td><td>EUR {s.get('amountCents',0)/100:.2f}</td><td>{'live' if s.get('livemode') else 'TEST'}</td>"
        f"<td>{'yes' if s.get('l1Verified') else 'check'}</td></tr>" for s in seats)
    page = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Build pipeline · {now}</title><style>
body{{margin:0;background:#050822;color:#f3efe6;font:15px/1.5 -apple-system,system-ui,sans-serif}}
.w{{max-width:1200px;margin:0 auto;padding:32px 22px}} h1{{font:500 30px/1.1 Georgia,serif;margin:0 0 4px}} .k{{font:11px monospace;letter-spacing:.18em;color:#e3c878;text-transform:uppercase}}
.t{{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin:22px 0 30px}} .t div{{padding:16px;border:1px solid rgba(255,255,255,.1);border-radius:14px;background:rgba(255,255,255,.03)}}
.t b{{display:block;font:500 30px/1 Georgia,serif;color:#e3c878}} .t span{{font-size:12px;color:#9a9cb0}}
table{{width:100%;border-collapse:collapse;font-size:13.5px}} th{{text-align:left;font:11px monospace;letter-spacing:.12em;color:#9a9cb0;text-transform:uppercase;padding:8px;border-bottom:1px solid rgba(255,255,255,.15)}}
td{{padding:10px 8px;border-bottom:1px solid rgba(255,255,255,.07);vertical-align:top}} td span{{color:#9a9cb0;font-size:12px}} .task{{max-width:340px}}
tr.paid td{{background:rgba(227,200,120,.08)}} tr.nci td{{opacity:.5}} h2{{font:500 20px Georgia,serif;margin:34px 0 10px}}
@media(max-width:800px){{.t{{grid-template-columns:1fr 1fr}} table{{display:block;overflow-x:auto}}}}
</style></head><body><div class="w"><span class="k">AI Badge: Build · January 2027 · read {now}</span><h1>The pipeline</h1>
<div class="t"><div><b>{len(outside)}</b><span>requests outside NCI</span></div><div><b>{l1}</b><span>already hold Level 1</span></div>
<div><b>{employer}</b><span>employer would pay</span></div><div><b>{len(live)}</b><span>seats paid (live)</span></div><div><b>EUR {net:,.0f}</b><span>gross paid, before fees and refunds</span></div></div>
<h2>Requests</h2><table><tr><th>Date</th><th>Who</th><th>Does</th><th>Task in their words</th><th>L1</th><th>Payer</th><th>Fare</th><th>Live session</th><th>Ref / source</th><th>Next</th></tr>{rows or '<tr><td colspan=10>No requests yet.</td></tr>'}</table>
<h2>Paid seats</h2><table><tr><th>Date</th><th>Who</th><th>Fare</th><th>Paid</th><th>Mode</th><th>L1 verified</th></tr>{seat_rows or '<tr><td colspan=6>No paid seats yet.</td></tr>'}</table>
</div></body></html>"""
    OUT.write_text(page)
    print(f"{len(outside)} requests outside NCI, {len(reqs)-len(outside)} NCI, {len(live)} live seats, EUR {net:,.0f} gross. Report: {OUT}")


if __name__ == "__main__":
    main()
