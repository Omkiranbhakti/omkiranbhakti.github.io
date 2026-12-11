# Temple live pages v2 (live_pages.py): per-temple intro, open/closed status, prasad, seva, festivals, how to reach,
# crowd. Facts only from the temple's own site or solid news; leave a field out when unsure, never guess.
# hours: "w" winter (Oct-Mar), "s" summer (Apr-Sep), each a list of (open, close) in 24h IST. One list "a" = all year.
# season: shown under the status line, says when the timetable switches.
LM_CHECKED = "11 दिसंबर 2026"
LM = {
 "banke-bihari-vrindavan": dict(
  intro=["वृंदावन का श्री बांके बिहारी मंदिर ठाकुर जी के बाल-रूप का मंदिर है। मान्यता है कि यह मूर्ति स्वामी हरिदास जी की भक्ति से निधिवन में प्रकट हुई थी। यहाँ बिहारी जी को बालक मानकर सेवा होती है, इसलिए सुबह उन्हें जल्दी नहीं जगाया जाता और मंगला आरती साल में सिर्फ़ जन्माष्टमी पर होती है।",
         "मंदिर की सबसे अलग बात पर्दे वाले दर्शन हैं: ठाकुर जी के सामने हर कुछ पल में पर्दा खींच दिया जाता है। सितंबर 2025 से सुप्रीम कोर्ट की बनाई हाई पावर्ड प्रबंधन कमेटी मंदिर की व्यवस्था देखती है; उसी ने दर्शन का समय बढ़ाया और VIP पर्ची बंद की। फ़रवरी 2026 में इलाहाबाद हाई कोर्ट ने बढ़ा हुआ समय बरकरार रखा।"],
  hours={"w": [("08:00", "13:30"), ("16:00", "21:00")], "s": [("07:00", "12:30"), ("16:15", "21:30")]},
  season="सर्दी का समय भाई दूज (दिवाली के बाद) से होली तक और गर्मी का समय होली के बाद से चलता है।",
  table=[("मंदिर खुलता है (श्रृंगार आरती)", "सुबह लगभग 8:00", "सुबह लगभग 7:00"),
         ("राजभोग आरती, फिर दोपहर में बंद", "दोपहर लगभग 1:00–1:30", "दोपहर लगभग 12:00–12:30"),
         ("शाम को फिर खुलता है", "शाम लगभग 4:00", "शाम लगभग 4:15"),
         ("शयन आरती और मंदिर बंद", "रात लगभग 9:00–9:15", "रात लगभग 9:30")],
  prasad="ठाकुर जी को माखन-मिश्री, पेड़े और फूल चढ़ाए जाते हैं; मंदिर के बाहर की गलियों में प्रसाद की दुकानें हैं। अक्टूबर 2026 से पेड़े, माला या तुलसी माला ठाकुर जी की ओर फेंकना मना है; प्रसाद पुजारी जी को हाथ में दें।",
  seva=["<strong>दान:</strong> अगस्त 2026 के सुप्रीम कोर्ट के आदेश के अनुसार हर दान सीधे मंदिर की दान-पेटी (गुल्लक) में या मंदिर के ऑनलाइन खाते में ही जाना चाहिए। दान-पेटी के सामने खड़े किसी व्यक्ति को पैसे न दें।",
        "<strong>कोई पेड पूजा या VIP दर्शन नहीं:</strong> यहाँ दर्शन के लिए कोई टिकट, ऑनलाइन बुकिंग या शुल्क नहीं है। जो पैसे लेकर ‘जल्दी दर्शन’ या ‘ख़ास पूजा’ कराने का वादा करे, उससे सावधान रहें।",
        "<strong>जगमोहन पर नियम:</strong> कमेटी ने जगमोहन (गर्भगृह के सामने का हिस्सा) की सीढ़ियों पर चढ़कर दर्शन कराने पर रोक लगाई है।"],
  utsav=["<strong>जन्माष्टमी:</strong> साल में एक बार मंगला आरती, आधी रात को। सबसे ज़्यादा भीड़।",
         "<strong>हरियाली तीज:</strong> ठाकुर जी सोने-चाँदी के हिंडोले (झूले) में दर्शन देते हैं।",
         "<strong>होली:</strong> रंगभरी एकादशी से होली तक फूल और गुलाल की होली होती है।",
         "<strong>शरद पूर्णिमा</strong> और <strong>अक्षय तृतीया</strong> पर भी ख़ास श्रृंगार और भारी भीड़ रहती है।"],
  reach=["<strong>रेल:</strong> मथुरा जंक्शन, मंदिर से लगभग 12–14 किमी; ऑटो या टैक्सी से 30–45 मिनट।",
         "<strong>हवाई:</strong> आगरा (लगभग 70–80 किमी) या दिल्ली (लगभग 150–180 किमी)।",
         "<strong>सड़क:</strong> दिल्ली से यमुना एक्सप्रेसवे से लगभग 3–3.5 घंटे। कार मंदिर तक नहीं जाती; पार्किंग से पैदल या ई-रिक्शा।"],
  crowd="सप्ताह के बीच (मंगलवार से गुरुवार) सुबह खुलते ही सबसे कम भीड़ रहती है। शनिवार-रविवार, छुट्टियाँ, नया साल और ऊपर लिखे त्योहारों पर बहुत भीड़ होती है; बुज़ुर्ग और छोटे बच्चे इन दिनों न जाएँ।",
  src=["Tirthayatra.org (कमेटी का नया समय)", "अमर उजाला (अक्टूबर 2025, सर्दी का समय)", "LiveLaw (फ़रवरी और अगस्त 2026)", "Curly Tales (अक्टूबर 2026, प्रसाद का नियम)"]),
}

def _lm_t(hm):
    h, m = map(int, hm.split(":"))
    ap = "सुबह" if h < 12 else ("दोपहर" if h < 16 else ("शाम" if h < 19 else "रात"))
    return f"{ap} {h if h <= 12 else h - 12}:{m:02d}"

def _lm_status(slug, d):
    """Open/closed line, worked out in the visitor's browser from the fixed timetable (IST)."""
    import json as _j
    hrs = {k: [[int(a[:2]) * 60 + int(a[3:]), int(b[:2]) * 60 + int(b[3:])] for a, b in v] for k, v in d["hours"].items()}
    js = ('<script>(function(){var H=' + _j.dumps(hrs) + ',el=document.getElementById("lp-now");if(!el)return;'
          'function f(m){var h=Math.floor(m/60),n=m%60,p=h<12?"सुबह":h<16?"दोपहर":h<19?"शाम":"रात";h=h>12?h-12:h;return p+" "+h+":"+(n<10?"0":"")+n}'
          'function run(){var t=new Date(Date.now()+330*60000),mo=t.getUTCMonth()+1,dw=t.getUTCDay(),m=t.getUTCHours()*60+t.getUTCMinutes();'
          'var s=H.a||((mo>=10||mo<=3)?H.w:H.s),msg="",i;'
          'for(i=0;i<s.length;i++){if(m>=s[i][0]&&m<s[i][1]){msg="<strong>अभी दर्शन खुले हैं</strong> · "+f(s[i][1])+" बजे तक";break}}'
          'if(!msg){var nx=null;for(i=0;i<s.length;i++){if(s[i][0]>m){nx=s[i][0];break}}'
          'msg="<strong>अभी मंदिर बंद है</strong> · फिर खुलेगा "+(nx===null?"कल "+f(s[0][0]):f(nx))+" बजे"}'
          'msg+=" · आज भीड़ (अंदाज़ा): "+((dw===0||dw===6)?"ज़्यादा":"सामान्य");el.innerHTML=msg}run();setInterval(run,60000)})();</script>')
    plain = " · ".join(f"{_lm_t(a)}–{_lm_t(b)}" for a, b in (d["hours"].get("a") or d["hours"]["w"]))
    return (f'<p class="note" id="lp-now" style="margin-top:0">दर्शन का समय: {plain}</p>'
            f'<p class="small">यह मंदिर के तय समय से निकाला गया अंदाज़ा है; त्योहार और ख़ास दिनों पर समय बदल सकता है। '
            f'भीड़ का अंदाज़ा सिर्फ़ दिन देखकर है, असली भीड़ नहीं। {e(d.get("season", ""))}</p>' + js)

def _lm_hours_ld(d):
    import datetime as _dt
    mo = _dt.date.today().month
    s = d["hours"].get("a") or (d["hours"]["w"] if (mo >= 10 or mo <= 3) else d["hours"]["s"])
    days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    return [{"@type": "OpeningHoursSpecification", "dayOfWeek": days, "opens": a, "closes": b} for a, b in s]

def _lm_sections(slug, short, d):
    out = []
    if d.get("table"):
        tr = "".join(f"<tr><td>{e(r[0])}</td><td>{e(r[1])}</td><td>{e(r[2])}</td></tr>" for r in d["table"])
        out.append(f'<h2 class="k-h">{e(short)} में दर्शन और आरती का पूरा समय</h2><div class="tbl"><table class="ptable"><thead><tr><th>क्या</th>'
                   f'<th>सर्दी</th><th>गर्मी</th></tr></thead><tbody>{tr}</tbody></table></div>')
    if d.get("prasad"):
        out.append(f'<h2 class="k-h">प्रसाद और भोग</h2><p>{e(d["prasad"])}</p>')
    if d.get("seva"):
        out.append(f'<h2 class="k-h">पूजा, सेवा, दान और VIP दर्शन</h2><ul>' + "".join(f"<li>{x}</li>" for x in d["seva"]) + "</ul>")
    if d.get("utsav"):
        out.append(f'<h2 class="k-h">{e(short)} के ख़ास उत्सव और गतिविधियाँ</h2><ul>' + "".join(f"<li>{x}</li>" for x in d["utsav"]) + "</ul>")
    if d.get("reach"):
        out.append(f'<h2 class="k-h">{e(short)} कैसे पहुँचें</h2><ul>' + "".join(f"<li>{x}</li>" for x in d["reach"]) + "</ul>")
    if d.get("crowd"):
        out.append(f'<h2 class="k-h">दर्शन का सबसे अच्छा समय और भीड़</h2><p>{e(d["crowd"])}</p>')
    if out:
        out.append(f'<p class="small">जानकारी की जाँच: {LM_CHECKED}' + (" · स्रोत: " + e(", ".join(d["src"])) if d.get("src") else "") + "।</p>")
    return "".join(out)
