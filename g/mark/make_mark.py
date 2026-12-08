#!/usr/bin/env python3
"""AI Badge Quest mark (8 Dec 2026): the AI Badge hexagon as a candy game key with a play triangle.
Light from the top left; the hex sits on a gold-dark wall like the game's buttons. No filters, no text."""
import math, sys
S = 1024
cx, cy, R = 512, 484, 318          # optical centre a touch high: the wall below adds visual mass
WALL = 60
def hexpts(cx, cy, r):
    return [(cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))) for a in range(-90, 270, 60)]
def path(pts): return 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + ' Z'
rays = []
for i in range(14):                 # soft light rays from above, like the game backdrop
    a0 = math.radians(i * 360 / 14 - 90); a1 = a0 + math.radians(9)
    rays.append(path([(512, 300), (512 + 1400 * math.cos(a0), 300 + 1400 * math.sin(a0)), (512 + 1400 * math.cos(a1), 300 + 1400 * math.sin(a1))]))
face = hexpts(cx, cy, R); wall = hexpts(cx, cy + WALL, R)
gloss = hexpts(cx, cy - 18, R - 46)
# play triangle, centred on its centroid then nudged right for optical balance
t = 150; tri = [(cx - t * 0.62 + 16, cy - t), (cx - t * 0.62 + 16, cy + t), (cx + t * 1.0 + 16, cy)]
tri_shadow = [(x + 7, y + 9) for x, y in tri]
assert all(0 < x < S and 0 < y < S for x, y in face + wall), 'mark leaves the canvas'
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {S} {S}">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E7BFF"/><stop offset=".55" stop-color="#3244D2"/><stop offset="1" stop-color="#4A22B8"/></linearGradient>
<linearGradient id="gold" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#FFE98A"/><stop offset=".55" stop-color="#FFD23F"/><stop offset="1" stop-color="#F5B21C"/></linearGradient>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2A00C"/><stop offset="1" stop-color="#D98300"/></linearGradient>
<linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="tri" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#E9E3FF"/></linearGradient>
</defs>
<rect width="{S}" height="{S}" fill="url(#sky)"/>
<g fill="#fff" opacity=".10">{''.join(f'<path d="{r}"/>' for r in rays)}</g>
<path d="{path(hexpts(cx, cy + WALL + 26, R + 8))}" fill="#34186B" opacity=".28"/>
<path d="{path(wall)}" fill="url(#wall)" stroke="#34186B" stroke-width="26" stroke-linejoin="round"/>
<path d="M{face[1][0]:.1f} {face[1][1]:.1f} L{wall[1][0]:.1f} {wall[1][1]:.1f} M{face[5][0]:.1f} {face[5][1]:.1f} L{wall[5][0]:.1f} {wall[5][1]:.1f}" stroke="#34186B" stroke-width="0"/>
<path d="{path(face)}" fill="url(#gold)" stroke="#34186B" stroke-width="26" stroke-linejoin="round"/>
<path d="{path(gloss)}" fill="url(#gl)"/>
<path d="{path(tri_shadow)}" fill="#B86A00" stroke="#B86A00" stroke-width="22" stroke-linejoin="round"/>
<path d="{path(tri)}" fill="url(#tri)" stroke="#34186B" stroke-width="22" stroke-linejoin="round"/>
</svg>'''
assert '<filter' not in svg and '<text' not in svg
open(sys.argv[1] if len(sys.argv) > 1 else 'mark.svg', 'w').write(svg)
