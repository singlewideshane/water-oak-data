# Builds Shane's free online seller packet (assets/singlewideshane-seller-checklist.pdf).
# Dec 7, 2026 rebuild (wording kept word for word except Shane's approved changes): new SingleWideShane logo on every page (replaces the cartoon portrait),
# broker license line, larger type for 55+ readers (body 13pt+, nothing under 12pt), the
# "Not Florida brokerage representation" line removed, the price/audience chart on page 4
# replaced with a call-or-text line, steps 3 and 4 on page 6 reworded for a broker, and
# clickable phone, email and "Back to SingleWideShane.com" links.
# Usage: python website/seller-pdf/build.py OUT.pdf
import sys, os
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.lib.utils import ImageReader

HERE = os.path.dirname(os.path.abspath(__file__))
LOGO = ImageReader(os.path.join(HERE, 'logo-wordmark-dark.png'))
LOGO_AR = 368 / 1229
W, H = letter
CREAM = HexColor('#F7F1E6'); INK = HexColor('#2B2B28'); SAGE = HexColor('#8DBAAA'); SAGE_D = HexColor('#5E8C78')
GOLD = HexColor('#B8935A'); BOX1 = HexColor('#EEE3CF'); BOX2 = HexColor('#D8E6DE'); BOX3 = HexColor('#F1E8D9')
MUTED = HexColor('#5E5A52'); EM = HexColor('#183F32'); CARD = HexColor('#2F2D29')
PHONE = '(808) 631-9258'; TEL = 'tel:+18086319258'; EMAIL = 'shane@singlewideshane.com'; SITE = 'https://singlewideshane.com/'
LIC = 'Licensed Florida Mobile Home Broker · Lic. #BH/1155083/1'
M = 44  # side margin
BODY = 13.5

def wrap(text, font, size, width):
    out, line = [], ''
    for w in text.split(' '):
        t = (line + ' ' + w).strip()
        if stringWidth(t, font, size) <= width: line = t
        else: out.append(line); line = w
    if line: out.append(line)
    return out

def para(c, x, y, text, font='Helvetica', size=BODY, width=W - 2 * M, lead=None, color=INK):
    lead = lead or size * 1.42
    c.setFont(font, size); c.setFillColor(color)
    for ln in wrap(text, font, size, width):
        c.drawString(x, y, ln); y -= lead
    return y

def logo(c, x, y, w):
    c.drawImage(LOGO, x, y, w, w * LOGO_AR, mask='auto')

def link(c, rect, url):
    c.linkURL(url, rect, relative=0, thickness=0)

import math
def star(c, x, y, r, col):
    c.setFillColor(col); p = c.beginPath()
    for k in range(10):
        a = math.pi / 2 + k * math.pi / 5; rr = r if k % 2 == 0 else r * .45
        (p.moveTo if k == 0 else p.lineTo)(x + rr * math.cos(a), y + rr * math.sin(a))
    p.close(); c.drawPath(p, stroke=0, fill=1)

def cross(c, x, y, r, col):
    c.setStrokeColor(col); c.setLineWidth(2.2); c.setLineCap(1)
    c.line(x - r, y - r, x + r, y + r); c.line(x - r, y + r, x + r, y - r)

def arrow(c, x, y, col):
    c.setStrokeColor(col); c.setFillColor(col); c.setLineWidth(2); c.line(x, y, x + 12, y)
    p = c.beginPath(); p.moveTo(x + 16, y); p.lineTo(x + 10, y + 4); p.lineTo(x + 10, y - 4); p.close(); c.drawPath(p, stroke=0, fill=1)

def bg(c):
    c.setFillColor(CREAM); c.rect(0, 0, W, H, 0, 1)

def header(c, n, kicker):
    bg(c)
    c.setFillColor(SAGE); c.rect(0, H - 6, W, 6, 0, 1)
    logo(c, M, H - 62, 128)
    link(c, (M, H - 62, M + 128, H - 24), SITE)
    c.setFont('Helvetica', 12); c.setFillColor(MUTED)
    c.drawString(M + 140, H - 48, LIC)
    c.setFont('Helvetica-Bold', 12); c.setFillColor(INK)
    c.drawRightString(W - M, H - 40, f'PG. {n:02d} / 06')
    c.setFont('Helvetica-Bold', 12); c.setFillColor(GOLD)
    c.drawString(M, H - 100, kicker)

def title(c, y, big, sub):
    fs = 40
    while stringWidth(big, 'Helvetica-Bold', fs) > W - 2 * M - 20: fs -= 1
    c.setFont('Helvetica-Bold', fs); c.setFillColor(INK)
    c.drawString(M, y, big)
    tw = stringWidth(big, 'Helvetica-Bold', fs)
    c.setStrokeColor(GOLD); c.setLineWidth(3); c.setLineCap(1)
    p = c.beginPath(); p.moveTo(M, y - 10); p.curveTo(M + tw * .35, y - 15, M + tw * .7, y - 6, M + tw + 14, y - 12); c.drawPath(p, stroke=1, fill=0)
    c.setFont('Helvetica-Bold', 14); c.setFillColor(SAGE_D)
    c.drawString(M + 4, y - 34, sub)
    return y - 62

def footer(c, contact=True):
    back = '‹ Back to SingleWideShane.com'
    c.setFont('Helvetica-Bold', 13); c.setFillColor(SAGE_D)
    c.drawRightString(W - M, 14, back); link(c, (W - M - stringWidth(back, 'Helvetica-Bold', 13), 9, W - M, 27), SITE)
    if not contact: return
    c.setStrokeColor(HexColor('#CFC5B2')); c.setLineWidth(.8); c.line(M, 62, W - M, 62)
    c.setFont('Helvetica-Bold', 15); c.setFillColor(INK)
    s1 = f'Call or text {PHONE}'; c.drawString(M, 38, s1); link(c, (M, 32, M + stringWidth(s1, 'Helvetica-Bold', 15), 52), TEL)
    c.setFont('Helvetica', 15)
    x2 = M + stringWidth(s1, 'Helvetica-Bold', 15) + 18
    c.drawString(x2, 38, EMAIL); link(c, (x2, 32, x2 + stringWidth(EMAIL, 'Helvetica', 15), 52), 'mailto:' + EMAIL)

def page1(c):
    bg(c)
    c.setFillColor(SAGE); c.rect(0, 0, 170, H, 0, 1)
    c.setFillColor(GOLD); c.rect(170, 0, 5, H, 0, 1)
    c.setFillColor(white); c.roundRect(16, H - 140, 138, 72, 8, 0, 1)
    logo(c, 24, H - 128, 122); link(c, (16, H - 140, 154, H - 68), SITE)
    c.setFont('Helvetica-Bold', 12); c.setFillColor(white)
    c.drawString(20, 78, 'EDITION 01 · 2026'); c.setFillColor(HexColor('#F3E3C3')); c.drawString(20, 60, "A FLORIDA"); c.drawString(20, 44, "SELLER'S GUIDE")
    x = 200; w = W - x - 40
    c.setFont('Helvetica-Bold', 13); c.setFillColor(GOLD); c.drawString(x, 590, 'EDITION 01 · 2026')
    c.setFont('Helvetica-Bold', 54); c.setFillColor(INK); c.drawString(x, 520, "The Seller's")
    c.setFont('Helvetica-BoldOblique', 58); c.setFillColor(SAGE_D); c.drawString(x, 458, 'Checklist')
    y = para(c, x, 420, "Straight-talking guidance for Florida 55+ and lease-land manufactured home sellers who don't know where to start.", size=15.5, width=w)
    c.setStrokeColor(GOLD); c.setLineWidth(.8); c.line(x, y - 4, x + w, y - 4)
    boxes = [('01', 'PRICE SMARTER', 'Understand the numbers before you list. The right price brings the right buyer.', BOX1),
             ('02', 'PREP CLEANER', 'Make buyers feel confident fast. Clean beats expensive every single time.', BOX2),
             ('03', 'SKIP NONSENSE', 'Avoid the bad advice that wastes time and costs you real money.', BOX3)]
    bw = w / 3; top = y - 22; bh = 200
    for i, (n, h, t, col) in enumerate(boxes):
        bx = x + i * bw
        c.setFillColor(col); c.rect(bx, top - bh, bw, bh, 0, 1)
        c.setFont('Helvetica-Bold', 26); c.setFillColor(GOLD); c.drawString(bx + 10, top - 34, n)
        c.setFont('Helvetica-Bold', 14); c.setFillColor(INK)
        yy = top - 56
        for ln in wrap(h, 'Helvetica-Bold', 14, bw - 20): c.drawString(bx + 10, yy, ln); yy -= 17
        para(c, bx + 10, yy - 6, t, size=13, width=bw - 20, lead=17)
    y = top - bh - 34
    c.setFont('Helvetica-Bold', 13.5); c.setFillColor(INK); c.drawString(x, y, 'Shane · Licensed Florida mobile home broker')
    y -= 18; c.setFont('Helvetica', 13.5); c.drawString(x, y, 'Lic. #BH/1155083/1')
    y -= 26
    c.setFont('Helvetica-Bold', 16); s = f'Call or text {PHONE}'; c.drawString(x, y, s); link(c, (x, y - 5, x + stringWidth(s, 'Helvetica-Bold', 16), y + 15), TEL)
    y -= 22; c.setFont('Helvetica', 16); c.drawString(x, y, EMAIL); link(c, (x, y - 5, x + stringWidth(EMAIL, 'Helvetica', 16), y + 15), 'mailto:' + EMAIL)
    y -= 22; c.setFillColor(SAGE_D); c.setFont('Helvetica-Bold', 16); c.drawString(x, y, 'SingleWideShane.com'); link(c, (x, y - 5, x + 170, y + 15), SITE)

def page2(c):
    header(c, 2, 'KNOW THE NUMBERS · READ THIS SLOW')
    y = title(c, H - 150, 'The 3 Prices', 'EVERY SELLER SHOULD UNDERSTAND.')
    y = para(c, M, y, "Most sellers in Florida price off the wrong number. They don't know it's the wrong number, because nobody told them there were three of them. Read this page slow. If you understand it by the end, you're already ahead of half the sellers in your park.")
    cols = [('01', 'ASSESSED VALUE', 'What the county uses to calculate your taxes.', ["It's a formula, updated once a year.", 'Does NOT know what your home will sell for.'], 'The tax number, not the market number.', BOX1),
            ('02', 'APPRAISED VALUE', 'What the lender thinks your home is worth on the day they look at it.', ['Important if your buyer is using a loan.', "The bank won't lend more than this."], "The bank's opinion, not the buyer's opinion.", BOX2),
            ('03', 'TRUE MARKET VALUE', "What a real buyer is willing to pay, right now, in today's market.", ['Not what you paid.', 'Not what your neighbor sold for.', 'Only a real offer tells you this.'], 'The only number that puts money in your pocket.', BOX3)]
    cw = (W - 2 * M) / 3; top = y - 8; ch = 312; iw = cw - 22
    for i, (n, h, d, bul, think, col) in enumerate(cols):
        x = M + i * cw
        c.setFillColor(col); c.rect(x, top - ch, cw, ch, 0, 1)
        c.setFillColor(CARD); c.roundRect(x + 11, top - 52, 40, 40, 5, 0, 1)
        c.setFont('Helvetica-Bold', 20); c.setFillColor(HexColor('#D9B77A')); c.drawCentredString(x + 31, top - 39, n)
        yy = top - 76; c.setFont('Helvetica-Bold', 14); c.setFillColor(INK)
        for ln in wrap(h, 'Helvetica-Bold', 14, iw): c.drawString(x + 11, yy, ln); yy -= 17
        yy = para(c, x + 11, yy - 4, d, size=13, width=iw, lead=16.5, color=MUTED)
        yy -= 6
        for b in bul:
            c.setFillColor(GOLD); c.rect(x + 11, yy - 2, 3, 12, 0, 1)
            yy = para(c, x + 20, yy, b, size=13, width=iw - 9, lead=16.5) - 4
        c.setFont('Helvetica-Bold', 12.5); c.setFillColor(GOLD); c.drawString(x + 11, yy - 6, 'THINK OF IT AS:')
        para(c, x + 11, yy - 24, think, font='Helvetica-BoldOblique', size=13, width=iw, lead=16.5)
    y = top - ch - 16
    c.setFillColor(HexColor('#FBF3E3')); c.rect(M, y - 92, W - 2 * M, 92, 0, 1)
    star(c, M + 20, y - 18, 6, GOLD)
    c.setFont('Helvetica-Bold', 12.5); c.setFillColor(GOLD); c.drawString(M + 32, y - 22, 'REAL TALK')
    para(c, M + 14, y - 44, "Sentimental value, what you paid, and the upgrades you put in don't set the sale price. The market does. Plan around that and you save yourself months of frustration.", width=W - 2 * M - 28)
    footer(c)

def page3(c):
    header(c, 3, 'GET IT READY TO SHOW · PRINT THIS PAGE')
    y = title(c, H - 150, 'Room-by-Room', 'WALK THROUGH, ONE ROOM AT A TIME.')
    y = para(c, M, y, "Check off what's done. Don't try to do it all in a day — work one room at a time. Small wins keep momentum.")
    groups = [('OUTSIDE', ['Yard mowed, edges trimmed', 'Skirting clean and intact', 'Steps and railings sturdy', 'Carport / driveway swept', 'House numbers visible', 'Front door area welcoming']),
              ('KITCHEN', ['Counters cleared (3-4 items max)', 'Appliances wiped down', 'Sink empty and shining', 'Cabinets organized inside', 'Floor swept and mopped']),
              ('BATHROOMS', ['Counters cleared', 'Towels fresh and folded', 'Medications stored out of sight', 'Mirrors and fixtures shining', 'Toilet and tub spotless']),
              ('BEDROOMS', ['Beds made, neutral bedding', 'Closets cleared to 50% full', 'Nightstands nearly bare', 'Personal items stored away']),
              ('LIVING AREAS', ['Personal photos packed away', 'Surfaces cleared of clutter', 'Carpets vacuumed / floors mopped', 'Curtains open, blinds up', 'Lamps working, bulbs bright']),
              ('OVERALL FEEL', ['Smells fresh (no smoke / pet odor)', 'Lights all working', 'Temperature comfortable', 'Pets out during showings', 'Valuables locked up'])]
    cw = (W - 2 * M) / 2; lead = 19.5
    y -= 8
    for r in range(3):
        rows = 0
        for k in range(2):
            name, items = groups[r * 2 + k]; x = M + k * cw; yy = y
            c.setFillColor(SAGE_D); c.rect(x, yy - 1, 10, 10, 0, 1)
            c.setFont('Helvetica-Bold', 14.5); c.setFillColor(INK); c.drawString(x + 18, yy, name); yy -= 23
            for it in items:
                c.setStrokeColor(MUTED); c.setLineWidth(1); c.rect(x + 18, yy - 2, 11, 11, 1, 0)
                c.setFont('Helvetica', 13.5); c.setFillColor(INK); c.drawString(x + 38, yy, it); yy -= lead
            rows = max(rows, len(items))
        y -= 23 + rows * lead + 16
    footer(c)

def page4(c):
    header(c, 4, 'WHAT ACTUALLY MOVES A HOME')
    y = title(c, H - 150, 'Right Price + Good Condition.', "THAT'S IT. THAT'S THE WHOLE GAME.")
    y = para(c, M, y, 'Two things sell a home: the price you set, and the condition buyers see. Get both right and your home is in the market. Get either wrong and buyers skip past it.')
    pillars = [('PILLAR ONE', 'PRICE', ['The first 30 days are the most important.', 'Most offers come in weeks 2 and 3.', 'Priced too high = invisible to buyers.', 'Drop the price later? You lose momentum.', 'Underpricing slightly creates urgency.'], BOX1),
               ('PILLAR TWO', 'CONDITION', ['Buyers decide in the first 10 seconds.', 'Clean beats expensive every time.', 'Bright rooms photograph and show better.', 'Clutter makes rooms look smaller.', 'Small repairs build buyer confidence.'], BOX2)]
    cw = (W - 2 * M - 16) / 2; top = y - 10; ch = 300
    for i, (k, h, items, col) in enumerate(pillars):
        x = M + i * (cw + 16)
        c.setFillColor(col); c.rect(x, top - ch, cw, ch, 0, 1)
        c.setFont('Helvetica-Bold', 12.5); c.setFillColor(GOLD); c.drawString(x + 16, top - 26, k)
        c.setFont('Helvetica-Bold', 26); c.setFillColor(INK); c.drawString(x + 16, top - 58, h)
        yy = top - 88
        for it in items:
            c.setFillColor(SAGE_D); c.circle(x + 21, yy + 4.5, 3.2, 0, 1)
            yy = para(c, x + 32, yy, it, size=13.5, width=cw - 44, lead=17.5) - 10
    y = top - ch - 14
    c.setFillColor(EM); c.roundRect(M, y - 118, W - 2 * M, 118, 8, 0, 1)
    para(c, M + 22, y - 36, "Want to know where your home fits in today's Water Oak market?", font='Helvetica-Bold', size=17, width=W - 2 * M - 44, color=white)
    c.setFont('Helvetica-Bold', 22); c.setFillColor(HexColor('#E3CB8F'))
    s = f'Call or text me at {PHONE}.'; c.drawString(M + 22, y - 92, s); link(c, (M + 22, y - 98, M + 22 + stringWidth(s, 'Helvetica-Bold', 22), y - 72), TEL)
    star(c, M + 7, y - 136, 7, SAGE_D)
    c.setFont('Helvetica-BoldOblique', 15); c.setFillColor(SAGE_D)
    c.drawString(M + 20, y - 141, 'Price is a marketing tool, not a wish list.')
    footer(c)

def page5(c):
    header(c, 5, "STUFF TO IGNORE · DON'T FALL FOR THESE")
    y = title(c, H - 146, 'Bad Advice', 'TO POLITELY IGNORE.') + 6
    y = para(c, M, y, "Most bad advice comes from neighbors and family who mean well but haven't sold a home in 20 years. Here's what to ignore.", size=13.5, lead=17.5) - 6
    myths = [('"Just price it high — you can always come down."', 'Pricing high makes your home invisible the first 30 days, when most offers come in. By the time you drop the price, the active buyers have already bought somewhere else.'),
             ('"You\'ll get back every dollar you spent on upgrades."', "You won't. A $25,000 kitchen redo doesn't add $25,000 to your sale price. Manufactured homes sell on cleanliness and presentation, not luxury upgrades."),
             ('"Wait for the spring market."', "Florida 55+ buyers shop year-round. Snowbirds peak in winter. There's no magic season — there are ready buyers right now if your home is priced right."),
             ('"Don\'t let buyers in until everything is perfect."', "Clean and tidy beats perfect. Don't let a kitchen renovation delay you six months. A clean, decluttered home shows just fine."),
             ('"Use the tax assessment as your asking price."', "The county tax assessment has nothing to do with what your home will sell for. It's a formula. Buyers don't care about it."),
             ('"Just take the cash offer — it\'s easier."', "Cash investors typically pay 60-70% of what your home is actually worth to a real buyer. They count on you being tired. Easy is not the same as fair. Get a second opinion before signing anything.")]
    tx = M + 76; tw_ = W - M - tx
    for i, (m, t) in enumerate(myths, 1):
        cross(c, M + 5, y + 4, 4.5, HexColor('#B5523B'))
        c.setFont('Helvetica-Bold', 13); c.setFillColor(HexColor('#B5523B')); c.drawString(M + 15, y, f'MYTH {i}')
        y = para(c, tx, y, m, font='Helvetica-Bold', size=13, width=tw_, lead=16.5)
        lab = 'THE TRUTH: '; c.setFont('Helvetica-Bold', 12.5); c.setFillColor(SAGE_D); c.drawString(tx, y, lab)
        lw = stringWidth(lab, 'Helvetica-Bold', 12.5)
        lines = wrap(t, 'Helvetica', 12.5, tw_ - lw)
        first = lines[0]; rest = ' '.join(lines[1:])
        c.setFont('Helvetica', 12.5); c.setFillColor(INK); c.drawString(tx + lw, y, first)
        y = (para(c, tx, y - 16, rest, size=12.5, width=tw_, lead=16) if rest else y - 16) - 7
    c.setFont('Helvetica-BoldOblique', 14); c.setFillColor(INK)
    c.drawString(M, y - 2, 'When in doubt'); ax = M + stringWidth('When in doubt ', 'Helvetica-BoldOblique', 14)
    arrow(c, ax, y + 3, INK); c.setFillColor(INK); c.drawString(ax + 22, y - 2, "ask someone who's actually selling homes today.")
    footer(c)

def page6(c):
    header(c, 6, "YOUR NEXT 5 MOVES · YOU'VE GOT THIS")
    y = title(c, H - 150, 'What to do', 'NEXT.')
    y = para(c, M, y, "You don't have to figure this all out alone. Here's a simple order to tackle it — and how to reach me if you want a second set of eyes.") - 4
    steps = [('PICK ONE ROOM.', 'Start with the easiest. Use the checklist on page 3. Cross things off as you go — momentum matters.'),
             ('GET REALISTIC ON PRICE.', "Use the 3 Prices on page 2. Look at homes in your park that actually SOLD recently — not what's listed."),
             ('TAKE PROFESSIONAL PHOTOS.', "I'll shoot your home at its best, bright and clutter-free."),
             ('LET ME HANDLE THE SALE.', "I'll photograph it, list it on the MLS, and see it through to closing."),
             ('CALL ME IF YOU GET STUCK.', "No pressure, no pitch. I help Florida manufactured-home sellers think through the next step. That's it.")]
    for i, (h, t) in enumerate(steps, 1):
        c.setFillColor(CARD); c.roundRect(M, y - 34, 40, 40, 5, 0, 1)
        c.setFont('Helvetica-Bold', 20); c.setFillColor(HexColor('#D9B77A')); c.drawCentredString(M + 20, y - 21, f'{i:02d}')
        c.setFont('Helvetica-Bold', 15); c.setFillColor(INK); c.drawString(M + 56, y - 4, h)
        yy = para(c, M + 56, y - 24, t, size=13.5, width=W - 2 * M - 56, lead=17.5)
        y = min(yy, y - 34) - 6
        c.setStrokeColor(HexColor('#E0D5BE')); c.setLineWidth(.7); c.line(M, y + 2, W - M, y + 2); y -= 14
    bh = 124
    c.setFillColor(BOX2); c.rect(M, y - bh, W - 2 * M, bh, 0, 1)
    c.setFont('Helvetica-Bold', 12.5); c.setFillColor(GOLD); c.drawString(M + 18, y - 24, 'READY TO TALK?')
    c.setFont('Helvetica-Bold', 19); c.setFillColor(INK); s = 'Call or text: '; c.drawString(M + 18, y - 52, s)
    c.setFillColor(SAGE_D); x2 = M + 18 + stringWidth(s, 'Helvetica-Bold', 19); c.drawString(x2, y - 52, PHONE)
    link(c, (M + 18, y - 58, x2 + stringWidth(PHONE, 'Helvetica-Bold', 19), y - 34), TEL)
    c.setFillColor(INK); c.drawString(M + 18, y - 80, 'Email: '); x3 = M + 18 + stringWidth('Email: ', 'Helvetica-Bold', 19)
    c.setFont('Helvetica', 19); c.drawString(x3, y - 80, EMAIL); link(c, (M + 18, y - 86, x3 + stringWidth(EMAIL, 'Helvetica', 19), y - 62), 'mailto:' + EMAIL)
    c.setFont('Helvetica-Oblique', 14); c.setFillColor(MUTED); c.drawString(M + 18, y - 108, 'no pressure. no pitch. just straight answers.')
    c.setFillColor(white); c.roundRect(W - M - 168, y - bh + 26, 150, 80, 8, 0, 1)
    logo(c, W - M - 160, y - bh + 40, 134); link(c, (W - M - 168, y - bh + 26, W - M - 18, y - bh + 106), SITE)
    footer(c, contact=False)  # the Ready to talk box already carries the phone and email

def build(out):
    c = canvas.Canvas(out, pagesize=letter)
    c.setTitle("SingleWideShane Seller's Checklist, Edition 01"); c.setAuthor('Shane Fuller')
    for f in (page1, page2, page3, page4, page5, page6):
        f(c); c.showPage()
    c.save()

if __name__ == '__main__':
    build(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'singlewideshane-seller-checklist.pdf'))
