# भक्ति समाचार (daily devotional news) + जानकारी (evergreen articles) — added 11 Dec 2026.
# Data lives in src/samachar/: editions/YYYY-MM-DD.json (3 news + 2 jankari slugs) and jankari/<slug>.json.
# A daily cloud task writes these JSON files; this file only renders them. Executed inside build.py after
# roadmap_section (uses add, band, sec_head, faq_html, faq_ld, e, SITE, PAGES, TODAY, json, os).
import glob as _sg, datetime as _sdt

_S_DIR = os.path.join(os.path.dirname(__file__), "samachar")
_S_MON = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"]
_S_WD = ["सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार", "रविवार"]

def _s_date(iso, wd=True):
    d = _sdt.date.fromisoformat(iso)
    return f"{d.day} {_S_MON[d.month - 1]} {d.year}" + (f", {_S_WD[d.weekday()]}" if wd else "")

def _s_load(pattern):
    out = []
    for p in sorted(_sg.glob(os.path.join(_S_DIR, pattern))):
        try:
            out.append(json.load(open(p, encoding="utf-8")))
        except Exception as _x:
            print("samachar: skipped", os.path.basename(p), _x)
    return out

def _s_src(sources):
    if not sources: return ""
    items = ", ".join(f'<a href="{e(u)}" target="_blank" rel="nofollow noopener">{e(n)}</a>' for n, u in sources)
    return f'<p class="pc-note">स्रोत: {items}</p>'

def _s_links(links):
    ok = [(s, t) for s, t in (links or []) if s in PAGES or s in _S_SLUGS]
    if not ok: return ""
    return '<p class="pc-note">साथ में देखें: ' + " · ".join(f'<a href="{s}">{e(t)}</a>' for s, t in ok) + "</p>"

_S_ED = [x for x in _s_load("editions/*.json") if x.get("date", "") <= TODAY]
_S_ED.sort(key=lambda x: x["date"], reverse=True)
_S_JK = {x["slug"]: x for x in _s_load("jankari/*.json") if x.get("date", "") <= TODAY}
_S_SLUGS = set(_S_JK) | {f'bhakti-samachar-{x["date"]}.html' for x in _S_ED}

def _s_ed_slug(x): return f'bhakti-samachar-{x["date"]}.html'

# ---- जानकारी articles ----
for _j in _S_JK.values():
    _secs = "".join('<h2 class="k-h">' + e(h) + "</h2>" + b for h, b in _j["sections"])
    _secs += _s_src(_j.get("sources"))
    _secs += f'<p class="pc-note">प्रकाशित: {_s_date(_j["date"], False)} · ये परंपराएँ और मान्यताएँ हैं; अपने परिवार और गुरु की रीति को प्राथमिकता दें।</p>'
    _rel = [r for r in _j.get("rel", []) if r in PAGES or r in _S_JK]
    _read = ('<section class="no-print"><div class="wrap">' + sec_head("साथ में पढ़ें") + '<ul class="library">' +
             "".join(f'<li><a href="{r}"><strong>{e(_S_JK[r]["crumb"] if r in _S_JK else (_r_name(r) if "_r_name" in globals() else r))}</strong><span>साथ में पढ़ें</span></a></li>' for r in _rel) +
             '<li><a href="jankari.html"><strong>सभी जानकारी लेख</strong><span>धर्म-कर्म की बातें</span></a></li></ul></div></section>')
    _body = (band(_j["h1"], _j["answer"], _j["crumb"]) +
             '<article><section><div class="wrap prose katha">' + _secs + "</div></section></article>" + _read + faq_html(_j.get("faqs", [])))
    _ld = [{"@type": "Article", "headline": _j["h1"], "inLanguage": "hi", "author": {"@id": SITE + "#organization"},
            "publisher": {"@id": SITE + "#organization"}, "datePublished": _j["date"], "dateModified": _j.get("modified", _j["date"]),
            "description": _j["desc"]}]
    if _j.get("faqs"): _ld.append(faq_ld(_j["faqs"]))
    add(_j["slug"], _j["title"], _j["desc"], _body, crumbs=_j["crumb"], ld=_ld, active="jankari.html")

# ---- daily edition pages ----
def _s_news_html(n, i):
    return (f'<h2 class="k-h" id="khabar-{i}">{e(n["title"])}</h2>'
            f'<p class="pc-note">{e(n.get("cat", "समाचार"))}</p>' +
            "".join(f"<p>{p}</p>" for p in n["paras"]) + _s_links(n.get("links")) + _s_src(n.get("sources")))

for _k, _x in enumerate(_S_ED):
    _slug = _s_ed_slug(_x); _dt = _s_date(_x["date"])
    _news = "".join(_s_news_html(n, i + 1) for i, n in enumerate(_x["news"]))
    _jk = [_S_JK[s] for s in _x.get("jankari", []) if s in _S_JK]
    _jk_html = ('<h2 class="k-h">आज की जानकारी</h2><ul class="library">' +
                "".join(f'<li><a href="{j["slug"]}"><strong>{e(j["crumb"])}</strong><span>{e(j["desc"][:90])}…</span></a></li>' for j in _jk) + "</ul>") if _jk else ""
    _nav = []
    if _k + 1 < len(_S_ED): _nav.append(f'<a href="{_s_ed_slug(_S_ED[_k + 1])}">← {_s_date(_S_ED[_k + 1]["date"], False)} का समाचार</a>')
    if _k > 0: _nav.append(f'<a href="{_s_ed_slug(_S_ED[_k - 1])}">{_s_date(_S_ED[_k - 1]["date"], False)} का समाचार →</a>')
    _nav.append('<a href="bhakti-samachar.html">सभी दिनों का समाचार</a>')
    _toc = "<ol>" + "".join(f'<li><a href="#khabar-{i + 1}">{e(n["title"])}</a></li>' for i, n in enumerate(_x["news"])) + "</ol>"
    _ans = f"{_dt} की भक्ति से जुड़ी {len(_x['news'])} बड़ी खबरें, हर खबर अपने शब्दों में और मूल स्रोत के लिंक के साथ।" + (f" साथ में {len(_jk)} जानकारी लेख।" if _jk else "")
    _body = (band(f"आज का भक्ति समाचार: {_s_date(_x['date'], False)}", _ans, "भक्ति समाचार") +
             '<article><section><div class="wrap prose katha">' + _toc + _news + _jk_html +
             '<p class="pc-note">हम हर खबर को आधिकारिक या भरोसेमंद स्रोत से जाँचकर लिखते हैं। कोई गलती दिखे तो हमें बताएँ, हम तुरंत सुधारेंगे।</p>'
             '<p class="pc-note">' + " · ".join(_nav) + "</p></div></section></article>")
    _n0 = _x["news"][0]
    _title = f"भक्ति समाचार {_s_date(_x['date'], False)}: {_n0.get('short') or _n0['title']} और अन्य खबरें | OmKiran Bhakti"
    _desc = (f"{_s_date(_x['date'], False)} का भक्ति समाचार: " + " ".join(n["title"] + "।" for n in _x["news"]))[:300]
    _ld = [{"@type": "NewsArticle", "headline": n["title"], "inLanguage": "hi", "datePublished": _x["date"],
            "author": {"@id": SITE + "#organization"}, "publisher": {"@id": SITE + "#organization"},
            "mainEntityOfPage": SITE + _slug + f"#khabar-{i + 1}"} for i, n in enumerate(_x["news"])]
    add(_slug, _title, _desc, _body, crumbs="भक्ति समाचार", ld=_ld, active="bhakti-samachar.html")

# ---- hub pages ----
if _S_ED:
    _l = _S_ED[0]
    _latest = ('<h2 class="k-h">' + e(f"ताज़ा: {_s_date(_l['date'])}") + "</h2>" +
               "".join(f'<h3><a href="{_s_ed_slug(_l)}#khabar-{i + 1}">{e(n["title"])}</a></h3><p>{n["paras"][0]}</p>' for i, n in enumerate(_l["news"])) +
               f'<p><a href="{_s_ed_slug(_l)}">पूरा समाचार पढ़ें →</a></p>')
    _arch = ('<h2 class="k-h">पिछले दिनों का समाचार</h2><ul class="library">' +
             "".join(f'<li><a href="{_s_ed_slug(x)}"><strong>{_s_date(x["date"])}</strong><span>{e(x["news"][0]["title"])}</span></a></li>' for x in _S_ED[:60]) + "</ul>")
    _jl = sorted(_S_JK.values(), key=lambda j: j["date"], reverse=True)
    _jkl = ('<h2 class="k-h">नई जानकारी</h2><ul class="library">' +
            "".join(f'<li><a href="{j["slug"]}"><strong>{e(j["crumb"])}</strong><span>{_s_date(j["date"], False)}</span></a></li>' for j in _jl[:6]) +
            '</ul><p><a href="jankari.html">सभी जानकारी लेख →</a></p>') if _jl else ""
    _faq = [("भक्ति समाचार कब अपडेट होता है?", "हर सुबह। रोज़ 2-3 ताज़ा खबरें (पिछले कुछ दिनों की) और 2 जानकारी लेख जुड़ते हैं।"),
            ("खबरें कहाँ से ली जाती हैं?", "मंदिर ट्रस्टों और सरकारी विभागों की आधिकारिक सूचनाओं और भरोसेमंद अख़बारों से। हर खबर हम अपने शब्दों में लिखते हैं और नीचे मूल स्रोत का लिंक देते हैं।"),
            ("क्या इसमें राजनीति या विवाद की खबरें होती हैं?", "मंदिर, धार्मिक स्थल या परंपरा से जुड़े अदालती फ़ैसले और सरकारी निर्णय हम सिर्फ़ तथ्य के रूप में देते हैं: क्या फ़ैसला आया, किसने दिया और आगे क्या होगा। उन पर हम अपनी कोई टिप्पणी या राय नहीं जोड़ते, और नेताओं की बयानबाज़ी शामिल नहीं करते।")]
    _body = (band("भक्ति समाचार: मंदिर, दर्शन और त्योहारों की ताज़ा खबरें",
                  "रोज़ सुबह मंदिरों, दर्शन व्यवस्था, यात्राओं, त्योहारों और सनातन विरासत से जुड़ी पक्की खबरें, आसान हिंदी में और मूल स्रोत के लिंक के साथ।", "भक्ति समाचार") +
             '<section><div class="wrap prose katha">' + _latest + _jkl + _arch + "</div></section>" + faq_html(_faq))
    add("bhakti-samachar.html", "भक्ति समाचार: आज की मंदिर, दर्शन और त्योहार की खबरें हिंदी में | OmKiran Bhakti",
        "रोज़ की भक्ति खबरें: मंदिरों के कपाट, दर्शन टिकट और समय, यात्राएँ, त्योहार और विरासत की ताज़ा व पक्की जानकारी, मूल स्रोत के लिंक के साथ।",
        _body, crumbs="भक्ति समाचार", ld=[faq_ld(_faq)])

if _S_JK:
    _jl = sorted(_S_JK.values(), key=lambda j: j["date"], reverse=True)
    _body = (band("जानकारी: पूजा-पाठ, परंपरा और धर्म की बातें", "पूजा के नियम, परंपराओं के पीछे का कारण और शास्त्रों की बातें, आसान हिंदी में। हर हफ़्ते नए लेख।", "जानकारी") +
             '<section><div class="wrap prose katha"><p>पूजा करते समय हम बहुत से काम परंपरा से करते आए हैं: शंख बजाना, परिक्रमा करना, तिलक लगाना, कलावा बाँधना। इन लेखों में हम आसान भाषा में बताते हैं कि इन परंपराओं का अर्थ क्या है, शास्त्रों और पुराणों में इनके बारे में क्या कहा गया है, और इन्हें सही तरीके से कैसे करें। जहाँ अलग-अलग क्षेत्रों में अलग रीति है, वहाँ हम यह साफ़ लिखते हैं, ताकि आप अपने परिवार की परंपरा के हिसाब से चल सकें।</p></div></section>'
             '<section><div class="wrap">' + sec_head("सभी लेख") + '<ul class="library">' +
             "".join(f'<li><a href="{j["slug"]}"><strong>{e(j["crumb"])}</strong><span>{e(j["desc"][:100])}…</span></a></li>' for j in _jl) +
             '</ul><p style="text-align:center"><a href="bhakti-samachar.html">आज का भक्ति समाचार →</a></p></div></section>')
    add("jankari.html", "जानकारी: पूजा-पाठ, परंपरा और सनातन धर्म की बातें हिंदी में | OmKiran Bhakti",
        "पूजा के नियम, शंख, परिक्रमा, तिलक जैसी परंपराओं का अर्थ और शास्त्रीय आधार: सनातन धर्म की ज़रूरी जानकारी आसान हिंदी में।", _body, crumbs="जानकारी")

# Home page box (inserted after the home page is built; see build.py)
SAMACHAR_HOME = ""
if _S_ED:
    _l = _S_ED[0]
    SAMACHAR_HOME = ('<section class="hot"><div class="wrap"><h2 class="hot-h">आज का भक्ति समाचार</h2><ul class="hot-list">' +
                     "".join(f'<li><a href="{_s_ed_slug(_l)}#khabar-{i + 1}"><strong>{e(n["title"])}</strong><span>{_s_date(_l["date"], False)}</span></a></li>' for i, n in enumerate(_l["news"])) +
                     '</ul><p style="text-align:center;margin:1rem 0 0"><a href="bhakti-samachar.html">सभी खबरें और जानकारी →</a></p></div></section>')
