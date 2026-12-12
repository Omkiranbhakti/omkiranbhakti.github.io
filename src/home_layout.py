# Home page layout (12 Dec 2026): news first, uncluttered order. Runs inside build.py after the home page and
# SAMACHAR_HOME are in PAGES (uses PAGES, _S_ED, _s_date, _s_ed_slug, LIVE, HL_SHORT, e, MON, TODAY, TODAY_D, ROOT, json, os).
# Order: news ticker → [lead news | more news | panchang] → intro + search + 4 big buttons → upcoming festivals →
# live darshan (8) → aaj ke aaradhya + aaj ki puja samagri → popular videos → EDM → tools (tools/promo.py slot) → other.
# Dropped from home (all are in the top menu): "अभी चर्चा में" strip, 12 quick icons, "रोज़ काम आने वाला",
# "अपने आराध्य चुनें", "बोल और अर्थ", "अपने शहर का समय देखें". Search uses search-index.json (written below).
from bs4 import BeautifulSoup as _HB

HOME_LIVE_SHOW = 8
_HL_WD = [("shiv", "शिव जी"), ("hanuman", "हनुमान जी"), ("ganesh", "गणेश जी"), ("vishnu", "श्री हरि"),
          ("devi", "माता रानी"), ("shani", "शनि देव"), ("surya", "सूर्य देव")]   # Monday .. Sunday

# Devanagari → consonant skeleton, so "hanuman chalisa" finds "हनुमान चालीसा" (vowels dropped on both sides)
_HL_C = {"क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "n", "च": "ch", "छ": "ch", "ज": "j", "झ": "jh", "ञ": "n",
         "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n", "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
         "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m", "य": "y", "र": "r", "ल": "l", "व": "v", "श": "sh",
         "ष": "sh", "स": "s", "ह": "h", "ं": "n", "ँ": "n", "ॐ": "m", "ळ": "l"}

def _hl_skel(t):
    out = []
    for w in t.split():
        s = "".join(_HL_C.get(ch, ch.lower() if ch.isascii() and ch.isalpha() else "") for ch in w)
        s = re.sub(r"[aeiou]", "", s.replace("w", "v").replace("f", "ph").replace("z", "j").replace("x", "ks").replace("q", "k"))
        s = re.sub(r"[nm](?=[bcdfgjklpqrstvz])", "", s)   # ओंकार = omkar/onkar, शंकर = shankar/shakar
        if s: out.append(s)
    return " ".join(out)

def _hl_news():
    items = []
    for x in _S_ED[:2]:
        for i, n in enumerate(x["news"]):
            items.append({"u": f'{_s_ed_slug(x)}#khabar-{i + 1}', "t": n["title"], "d": _s_date(x["date"], False),
                          "img": n.get("img") or _hl_img(n["title"]), "fresh": x is _S_ED[0]})
    return items

def _hl_img(title):
    for x in LIVE:
        names = [HL_SHORT.get(x[0], "")] + [x[1].replace("श्री ", "").split(",")[0].split(" — ")[0]]
        for nm in names:
            core = nm.split()[0] if nm else ""
            if len(core) >= 4 and core in title and os.path.exists(os.path.join(ROOT, "img/live", x[0] + ".webp")):
                return f"img/live/{x[0]}.webp"
    return ""

def _hl_samagri():
    if not MON.AMAZON_TAG: return ""
    d, name = _HL_WD[TODAY_D.weekday()]
    items = (MON.ITEMS.get(d, []) + MON.COMMON)[:6]
    return (f'<div class="nx-samagri no-print"><h2 class="nx-h">आज की पूजा सामग्री</h2><p class="nx-sm-sub">{name} की पूजा के लिए</p>'
            f'<ul class="pc-grid">{"".join(MON._card(n, q) for n, q in items)}</ul>'
            f'<p class="nx-more-w"><a href="puja-samagri-kharidein.html">सभी पूजा सामग्री →</a></p>{MON.NOTE}</div>')

_HL_SEARCH_JS = r'''<script>(function(){var f=document.querySelector(".nx-search");if(!f)return;var i=f.querySelector("input"),box=f.querySelector(".nx-res"),D=null,P=null;
var C={"क":"k","ख":"kh","ग":"g","घ":"gh","च":"ch","छ":"ch","ज":"j","झ":"jh","ट":"t","ठ":"th","ड":"d","ढ":"dh","ण":"n","त":"t","थ":"th","द":"d","ध":"dh","न":"n","प":"p","फ":"ph","ब":"b","भ":"bh","म":"m","य":"y","र":"r","ल":"l","व":"v","श":"sh","ष":"sh","स":"s","ह":"h","ं":"n","ँ":"n"};
function sk(t){return t.toLowerCase().split(/\s+/).map(function(w){var s="";for(var k=0;k<w.length;k++){var c=w[k];s+=C[c]!==undefined?C[c]:(/[a-z]/.test(c)?c:"")}
 return s.replace(/w/g,"v").replace(/f/g,"ph").replace(/z/g,"j").replace(/x/g,"ks").replace(/q/g,"k").replace(/[aeiou]/g,"").replace(/[nm](?=[bcdfgjklpqrstvz])/g,"")}).filter(Boolean)}
function load(){return P||(P=fetch("search-index.json").then(function(r){return r.json()}).then(function(j){D=j}))}
function run(){var q=i.value.trim();if(q.length<2){box.hidden=true;return}load().then(function(){var w=sk(q),r=[];if(!w.length){box.hidden=true;return}
 D.forEach(function(x){var s=" "+x[2],ok=w.every(function(k){return s.indexOf(" "+k)>-1});if(ok)r.push([s.indexOf(" "+w[0])*10+x[0].length/20,x])});
 r.sort(function(a,b){return a[0]-b[0]});box.innerHTML=r.length?r.slice(0,8).map(function(y){return '<a href="'+y[1][1]+'">'+y[1][0].replace(/</g,"&lt;")+'</a>'}).join(""):'<p>कुछ नहीं मिला — <a href="aarti-mantra.html">सभी पाठ देखें</a></p>';box.hidden=false})}
i.addEventListener("focus",load);i.addEventListener("input",run);
f.addEventListener("submit",function(ev){ev.preventDefault();var a=box.querySelector("a");if(a)location.href=a.getAttribute("href");else run()});
document.addEventListener("click",function(ev){if(!f.contains(ev.target))box.hidden=true});})();</script>'''

def _hl_build():
    h = PAGES.get("index.html", "")
    tag = '<main id="main">'
    if tag not in h: print("home_layout: no <main>, skipped"); return
    a = h.index(tag) + len(tag); b = h.index("</main>", a)
    m = _HB(h[a:b], "html.parser")
    def by_h2(t):
        for x in m.find_all("h2"):
            if t in x.get_text(): return x.find_parent("section")
    pcard, live, aaj = m.select_one(".hero4 .pcard"), m.select_one(".hl-live"), m.select_one(".aaj-panel")
    up, pop, edm = by_h2("आने वाले त्योहार"), by_h2("सबसे ज़्यादा सुने गए"), by_h2("भक्ति EDM")
    news = _hl_news()
    if not (pcard and live and aaj and up and news):
        print("home_layout: a home block is missing, old layout kept"); return
    scripts = "".join(str(s) for s in m.find_all("script"))
    for li in live.select(".hl-grid > li")[HOME_LIVE_SHOW:]: li.decompose()
    # anything on home this file does not know about is kept, after the videos
    known = {id(x) for x in (up, pop, edm) if x}
    drop_h = ("आज का भक्ति समाचार", "रोज़ काम आने वाला", "अपने आराध्य चुनें", "बोल और अर्थ", "अपने शहर का समय देखें")
    other = []
    for s in m.find_all("section", recursive=False):
        cls = " ".join(s.get("class", []))
        h2 = s.find(["h2"]); ht = h2.get_text() if h2 else ""
        if id(s) in known or "hero4" in cls or "cz-strip" in cls or "qi-sec" in cls or "okb-tp" in cls or any(d in ht for d in drop_h): continue
        for sc in s.find_all("script"): sc.decompose()
        other.append(str(s))
    fresh = [n for n in news if n["fresh"]]
    lead = next((n for n in fresh if n["img"]), fresh[0] if fresh else news[0])
    side = [n for n in news if n is not lead][:3]
    tick = "".join(f'<a href="{n["u"]}">{e(n["t"])}</a>' for n in news[:6])
    if lead["img"]:
        lead_html = f'<img src="{lead["img"]}" alt="" width="800" height="800" fetchpriority="high" decoding="async">'
    else:
        lead_html = '<span class="nx-noimg" aria-hidden="true">🕉️</span>'
    body = f'''<section class="nx-tick" aria-label="भक्ति समाचार"><div class="wrap nx-tick-in"><b>📰 भक्ति समाचार</b><div class="nx-tick-run"><div>{tick}{tick}</div></div><a class="nx-all" href="bhakti-samachar.html">सभी खबरें →</a></div></section>
<section class="nx-top"><div class="wrap"><p class="nx-kicker"><span>आज · {_s_date(TODAY)}</span></p><div class="nx-top-grid">
<article class="nx-lead"><a href="{lead["u"]}">{lead_html}<div class="nx-lead-t"><em>मुख्य खबर</em><h2>{e(lead["t"])}</h2><span>{lead["d"]} · पूरी खबर पढ़ें →</span></div></a></article>
<div class="nx-side"><h2 class="nx-h">और खबरें</h2><ul class="nx-list">{"".join(f'<li><a href="{n["u"]}"><b>{e(n["t"])}</b><span>{n["d"]}</span></a></li>' for n in side)}</ul><a class="nx-more" href="bhakti-samachar.html">सभी खबरें और जानकारी →</a></div>
<div class="nx-pc">{pcard}</div></div></div></section>
<section class="nx-find night"><div class="wrap"><h1 class="gold-type">भजन, आरती, चालीसा और मंत्र</h1>
<p class="nx-sub">पूरे बोल और सरल अर्थ, रोज़ का पंचांग, मंदिरों के लाइव दर्शन — सब एक जगह।</p>
<form class="nx-search" role="search" action="aarti-mantra.html"><label class="sr-only" for="nx-q">खोजें</label><input id="nx-q" type="search" autocomplete="off" placeholder="खोजें — जैसे हनुमान चालीसा, shiv aarti, एकादशी"><button type="submit">खोजें</button><div class="nx-res" hidden></div></form>
<ul class="nx-big"><li><a href="aarti-mantra.html#aarti"><i aria-hidden="true">🪔</i><b>आरती</b><small>सभी देवी-देवता</small></a></li>
<li><a href="aarti-mantra.html#chalisa"><i aria-hidden="true">📿</i><b>चालीसा</b><small>बोल और अर्थ</small></a></li>
<li><a href="aaj-ka-panchang.html"><i aria-hidden="true">🗓️</i><b>आज का पंचांग</b><small>मुहूर्त, राहु काल</small></a></li>
<li><a href="live-darshan.html"><i aria-hidden="true">🛕</i><b>लाइव दर्शन</b><small>{len(LIVE)} मंदिर</small></a></li></ul></div></section>
{up}
<section class="nx-live"><div class="wrap">{live}</div></section>
<section class="band nx-aaj"><div class="wrap nx-aaj-grid"><div>{aaj}</div>{_hl_samagri()}</div></section>
{pop or ""}{edm or ""}{"".join(other)}<!--okb-tools-slot-->
{scripts}{_HL_SEARCH_JS}'''
    tail = re.sub(r'<div><h2>(?:पाठ|भजन)</h2><ul>.*?</ul></div>', "", h[b:], flags=re.S)   # footer link lists repeat the menu
    PAGES["index.html"] = h[:a] + body + tail
    # search index: every Hindi page title
    idx = []
    for s, ph in PAGES.items():
        if s in ("404.html", "whatsapp-sandesh.html") or "<title>" not in ph: continue
        t = html.unescape(ph.split("<title>")[1].split("</title>")[0]).split(" | ")[0].strip()
        if t: idx.append([t, s if s != "index.html" else "./", _hl_skel(t)])
    json.dump(idx, open(os.path.join(ROOT, "search-index.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(f"home_layout: new layout, {len(news)} news, search index {len(idx)} pages, kept extra sections: {len(other)}")

try:
    _hl_build()
except Exception as _x:
    print("home_layout: error, old layout kept:", _x)
