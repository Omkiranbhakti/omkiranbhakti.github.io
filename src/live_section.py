# Live darshan: official temple YouTube streams shown inside YouTube's own player on our pages (views/ads stay with the temple).
# Channel IDs verified on 16 Oct 2026: each is linked or embedded by the temple's own website, or carries the temple trust's name
# with live darshan uploads (see src/live_probe.py results).
import library as _L
LIVE = [
 # slug, name, place, channel_id, channel_name, verified_note, art, aarti (title, verses, page), related paath
 ("ram-mandir-ayodhya","श्री राम जन्मभूमि मंदिर","अयोध्या","UCIbhcJEGjI7fRfKiG_p0Mqg","Shri Ram Janmbhoomi Teerth Kshetra","ट्रस्ट की आधिकारिक वेबसाइट srjbtkshetra.org इसी चैनल से जुड़ी है",
  ART["ram"],("श्री रामचंद्र कृपालु भजु मन",_L.RAMCHANDRA_KRIPALU,"shri-ramchandra-kripalu.html"),["ram-raksha-stotra.html","ram-chalisa.html","ramayan-ji-ki-aarti.html"]),
 ("mahakaleshwar-ujjain","श्री महाकालेश्वर ज्योतिर्लिंग","उज्जैन","UCEUuwXHmHckwmdANSy4c7Sw","Shrimahakaleshwarjyotirlingam","यह चैनल श्री महाकालेश्वर मंदिर प्रबंध समिति के आयोजनों का प्रसारण करता है",
  ART["shiv"],("ॐ जय शिव ओंकारा",OM_JAI_SHIV_OMKARA,"shiv-aarti-om-jai-shiv-omkara.html"),["shiv-chalisa.html","shiv-tandav-stotram.html","rudrashtakam.html"]),
 ("kashi-vishwanath-varanasi","श्री काशी विश्वनाथ धाम","वाराणसी","UCdMj2twWfMHXrWgX5oVdoyA","Shree Kashi Vishwanath Mandir Trust","मंदिर ट्रस्ट के नाम वाला चैनल, जिस पर नियमित ‘लाइव दर्शन’ प्रसारण होता है",
  ART["shivaarti"],("ॐ जय शिव ओंकारा",OM_JAI_SHIV_OMKARA,"shiv-aarti-om-jai-shiv-omkara.html"),["shiv-chalisa.html","lingashtakam.html","om-namah-shivaya.html"]),
 ("somnath","श्री सोमनाथ ज्योतिर्लिंग","गिर सोमनाथ, गुजरात","UCT1egsvA08YcdMLiEu1DTRg","Somnath Temple - Official Channel","श्री सोमनाथ ट्रस्ट की वेबसाइट somnath.org अपने लाइव दर्शन पेज पर यही चैनल दिखाती है",
  ART["shiv"],("ॐ जय शिव ओंकारा",OM_JAI_SHIV_OMKARA,"shiv-aarti-om-jai-shiv-omkara.html"),["dwadash-jyotirlinga-stotram.html","shiv-chalisa.html","shiv-panchakshar-stotram.html"]),
 ("omkareshwar","श्री ओंकारेश्वर ज्योतिर्लिंग","खंडवा, मध्य प्रदेश","UCsIZ3yYwCW4316fPX3V-4lg","Shri Omkareshwar Jyotirlinga Official","मंदिर की वेबसाइट shriomkareshwar.org इसी चैनल का लाइव दिखाती है",
  ART["shiv"],("ॐ जय शिव ओंकारा",OM_JAI_SHIV_OMKARA,"shiv-aarti-om-jai-shiv-omkara.html"),["dwadash-jyotirlinga-stotram.html","shiv-chalisa.html"]),
 ("trimbakeshwar","श्री त्र्यंबकेश्वर ज्योतिर्लिंग","नासिक, महाराष्ट्र","UCX08UrvqI86jJpTvRMQhGQg","Trimbakeshwar Trust","त्र्यंबकेश्वर देवस्थान ट्रस्ट की वेबसाइट इसी चैनल से जुड़ी है",
  ART["shiv"],("ॐ जय शिव ओंकारा",OM_JAI_SHIV_OMKARA,"shiv-aarti-om-jai-shiv-omkara.html"),["mahamrityunjay-mantra.html","shiv-chalisa.html"]),
 ("kedarnath-badrinath","श्री केदारनाथ और बद्रीनाथ धाम","उत्तराखंड","UCfBDZKKj8GmkCSB7b8zNl_A","BKTC Official","श्री बद्रीनाथ-केदारनाथ मंदिर समिति (BKTC) की सरकारी वेबसाइट इसी चैनल से जुड़ी है",
  ART["shiv"],("ॐ जय शिव ओंकारा",OM_JAI_SHIV_OMKARA,"shiv-aarti-om-jai-shiv-omkara.html"),["shiv-chalisa.html","om-jai-jagdish-hare-aarti.html"]),
 ("siddhivinayak-mumbai","श्री सिद्धिविनायक मंदिर","मुंबई","UCF9FdiMBENIbM6jb44zWmCQ","Shree Siddhivinayak Ganapati Temple Trust","मंदिर ट्रस्ट की वेबसाइट siddhivinayak.org अपने लाइव दर्शन पेज पर यही चैनल दिखाती है",
  ART["ganesh"],("जय गणेश देवा",JAI_GANESH_DEVA,"ganesh-aarti-jai-ganesh-deva.html"),["sukhkarta-dukhharta-aarti.html","ganesh-chalisa.html","sankatnashan-ganesh-stotra.html"]),
 ("vaishno-devi","माता वैष्णो देवी","कटरा, जम्मू-कश्मीर","UCFYQr1l7ereS27SrLJ8bBtw","Shri Mata Vaishno Devi Shrine Board","श्राइन बोर्ड की आधिकारिक वेबसाइट maavaishnodevi.org इसी चैनल से जुड़ी है",
  ART["mata"],("जय अम्बे गौरी",_L.JAI_AMBE_GAURI,"jai-ambe-gauri-aarti.html"),["vaishno-mata-aarti.html","durga-chalisa.html","durga-mantra.html"]),
 ("banke-bihari-vrindavan","श्री बांके बिहारी मंदिर","वृंदावन","UCwh96MUAk0m81vEXaHVm6Ng","Thakurji Shri Banke Bihari ji","मंदिर की वेबसाइट bihariji.org अपने पेज पर इसी चैनल का लाइव दिखाती है",
  ART["krishna"],("आरती कुंजबिहारी की",_L.KUNJ_BIHARI,"aarti-kunj-bihari-ki.html"),["radha-chalisa.html","madhurashtakam.html","krishna-chalisa.html"]),
 ("tirupati-balaji","श्री वेंकटेश्वर (तिरुपति बालाजी)","तिरुमला, आंध्र प्रदेश","UCS2Y83GD-fc7qqgNW5uj41g","SVBC TTD","तिरुमला तिरुपति देवस्थानम (TTD) का अपना भक्ति चैनल SVBC",
  ART["vishnu"],("ॐ जय जगदीश हरे",OM_JAI_JAGDISH,"om-jai-jagdish-hare-aarti.html"),["vishnu-chalisa.html","shri-hari-stotram.html"]),
 ("shirdi-sai-baba","श्री साईबाबा समाधि मंदिर","शिर्डी","UCKGvJDh7g_Kzocbwy7aKicA","Shree Saibaba Sansthan Trust","साईबाबा संस्थान की आधिकारिक वेबसाइट sai.org.in इसी चैनल के वीडियो दिखाती है",
  ART["vishnu"],None,["om-jai-jagdish-hare-aarti.html","hanuman-chalisa.html"]),
 ("khatu-shyam","श्री खाटू श्याम जी","खाटू, सीकर (राजस्थान)","UCT-3fEwrrxlwMrWgMvoqt-w","श्री श्याम दर्शन - खाटूश्यामजी","श्री श्याम मंदिर की वेबसाइट shrishyammandir.com इसी चैनल का लिंक और रोज़ की लाइव आरती दिखाती है",
  ART["krishna"],("आरती कुंजबिहारी की",_L.KUNJ_BIHARI,"aarti-kunj-bihari-ki.html"),["krishna-chalisa.html","madhurashtakam.html"]),
 ("dagdusheth-ganpati-pune","श्रीमंत दगडूशेठ हलवाई गणपति","पुणे","UCFUYpQptYcTT_IKWf2GlESg","Official Shrimant Dagdusheth Halwai Ganpati Trust","ट्रस्ट की वेबसाइट dagdushethganpati.com अपने लाइव दर्शन पेज पर यही चैनल देती है",
  ART["ganesh"],("जय गणेश देवा",JAI_GANESH_DEVA,"ganesh-aarti-jai-ganesh-deva.html"),["sukhkarta-dukhharta-aarti.html","ganesh-chalisa.html"]),
 ("iskcon-vrindavan","इस्कॉन श्री कृष्ण बलराम मंदिर","वृंदावन","UCAA6IsLVfbHrP1I_lzxv09Q","ISKCON Vrindavan","iskconvrindavan.com का लाइव पेज इसी चैनल का प्रसारण दिखाता है",
  ART["krishna"],("आरती कुंजबिहारी की",_L.KUNJ_BIHARI,"aarti-kunj-bihari-ki.html"),["hare-krishna-mahamantra.html","damodarashtakam.html"]),
 ("iskcon-mayapur","इस्कॉन मायापुर (श्री राधा माधव)","मायापुर, पश्चिम बंगाल","UCypj9Vvizo4cCERfDFIG3zw","Mayapur TV","इस्कॉन मायापुर का अपना चैनल, जिस पर रोज़ की आरतियाँ लाइव आती हैं",
  ART["radha"] if "radha" in ART else ART["krishna"],("आरती कुंजबिहारी की",_L.KUNJ_BIHARI,"aarti-kunj-bihari-ki.html"),["hare-krishna-mahamantra.html","radha-kripa-kataksh-stotra.html"]),
 ("ambaji-mata","अम्बाजी माता मंदिर","बनासकांठा, गुजरात","UCUge9PCf1By7w1DEP95xXoA","Ambaji Temple Official","मंदिर की वेबसाइट ambajitemple.in अपने लाइव दर्शन पेज पर यही चैनल देती है",
  ART["mata"],("जय अम्बे गौरी",_L.JAI_AMBE_GAURI,"jai-ambe-gauri-aarti.html"),["durga-chalisa.html","durga-mantra.html"]),
 ("naina-devi","माता श्री नैना देवी जी","बिलासपुर, हिमाचल प्रदेश","UCeHrvDbvedJ6b_RPJWmQJFw","Temple Trust Shri Naina Devi Ji Official","मंदिर ट्रस्ट की वेबसाइट srinainadevi.com इसी चैनल का लाइव प्रसारण दिखाती है",
  ART["mata"],("जय अम्बे गौरी",_L.JAI_AMBE_GAURI,"jai-ambe-gauri-aarti.html"),["durga-chalisa.html","saptashloki-durga.html"]),
 ("pavagadh-mahakali","महाकाली माता मंदिर, पावागढ़","पंचमहाल, गुजरात","UCyxo14WjnjBLdCZ1k7YGRbg","Pavagadh Temple","मंदिर की वेबसाइट pavagadhtemple.in इसी चैनल से जुड़ी है",
  ART["mata"],("जय अम्बे गौरी",_L.JAI_AMBE_GAURI,"jai-ambe-gauri-aarti.html"),["kali-chalisa.html","durga-chalisa.html"]),
 ("srisailam-mallikarjuna","श्री मल्लिकार्जुन ज्योतिर्लिंग","श्रीशैलम, आंध्र प्रदेश","UCNIzL2dT2gZxQae2LHXvl0A","Srisaila Tv","श्रीशैलम देवस्थानम का अपना चैनल ‘श्रीशैल टीवी’, जिस पर रोज़ की सेवाएँ आती हैं",
  ART["shivaarti"],("ॐ जय शिव ओंकारा",OM_JAI_SHIV_OMKARA,"shiv-aarti-om-jai-shiv-omkara.html"),["dwadash-jyotirlinga-stotram.html","shiv-chalisa.html"]),
 ("haridwar-ganga-aarti","हर की पौड़ी गंगा आरती","हरिद्वार","UCKi6NnIyqlz3jBqcCQJ4b0A","Shri Ganga Sabha Reg. Haridwar","हर की पौड़ी पर गंगा आरती कराने वाली श्री गंगा सभा का अपना चैनल",
  ART["shivaarti"],("ॐ जय गंगे माता",__import__("library3").GANGA_AARTI,"ganga-aarti.html"),["ganga-chalisa.html"]),
 ("varanasi-ganga-aarti","दशाश्वमेध घाट गंगा आरती","वाराणसी","UCNDyYxUskLujzM6X3XVtXXw","Ganga Seva Nidhi","दशाश्वमेध घाट की आरती कराने वाली गंगा सेवा निधि का अपना चैनल",
  ART["shivaarti"],("ॐ जय गंगे माता",__import__("library3").GANGA_AARTI,"ganga-aarti.html"),["ganga-chalisa.html"]),
 ("golden-temple-amritsar","श्री हरमंदिर साहिब (स्वर्ण मंदिर)","अमृतसर","UCYn6UEtQ771a_OWSiNBoG8w","SGPC, Sri Amritsar","SGPC की आधिकारिक वेबसाइट sgpc.net इसी चैनल का लिंक देती है",
  ART["shivaarti"],None,[]),
 # ---- round 4 (26 Oct 2026): verified with src/live_probe2.py / live_probe3.py ----
 ("sabarimala-ayyappa","सबरीमला श्री अय्यप्पा स्वामी मंदिर","पत्तनमतिट्टा, केरल","UCvhUwke3pu_HQHDSP9_IGQg","Sabarimala Ayyappa Swami Temple Official","त्रावणकोर देवस्वम बोर्ड द्वारा चलाया जाने वाला सबरीमला मंदिर का आधिकारिक चैनल",
  ART["vishnu"],None,["om-jai-jagdish-hare-aarti.html","hanuman-chalisa.html"]),
 ("guruvayur","श्री गुरुवायुरप्पन मंदिर","गुरुवायुर, केरल","UCgYLLt5Drs2Scd-J--JqDzQ","Guruvayur Devaswom","गुरुवायुर देवस्वम का आधिकारिक चैनल, जिस पर रोज़ की पूजा और अलंकार दर्शन आते हैं",
  ART["krishna"],("आरती कुंजबिहारी की",_L.KUNJ_BIHARI,"aarti-kunj-bihari-ki.html"),["krishna-chalisa.html","madhurashtakam.html"]),
 ("dwarkadhish","श्री द्वारकाधीश मंदिर","द्वारका, गुजरात","UCBAvMHZO3BIfMMhOK9LMOYQ","Shri Dwarkadhish Mandir","मंदिर का आधिकारिक चैनल, जो अपने विवरण में dwarkadhish.org का लिंक देता है; रोज़ ध्वजा आरोहण के दर्शन",
  ART["krishna"],("आरती कुंजबिहारी की",_L.KUNJ_BIHARI,"aarti-kunj-bihari-ki.html"),["krishna-chalisa.html","madhurashtakam.html"]),
 ("shrinathji-nathdwara","श्रीनाथजी मंदिर","नाथद्वारा, राजस्थान","UCsXwdvZigny0t_d0TBIeHVA","Shrinathji Temple","नाथद्वारा के श्रीनाथजी मंदिर का आधिकारिक चैनल",
  ART["krishna"],("आरती कुंजबिहारी की",_L.KUNJ_BIHARI,"aarti-kunj-bihari-ki.html"),["madhurashtakam.html","krishna-chalisa.html"]),
 ("salasar-balaji","श्री सालासर बालाजी धाम","सालासर, चूरू (राजस्थान)","UC82-0zBQho_hyV10fFAAeQA","Shree Salasar Balaji Mandir","मंदिर के पुजारी परिवार का आधिकारिक चैनल, जिस पर रोज़ मंगला और संध्या आरती लाइव आती है",
  ART["hanuman"],("आरती कीजै हनुमान लला की",_L.HANUMAN_AARTI,"hanuman-aarti.html"),["hanuman-chalisa.html","bajrang-baan.html","sankatmochan-hanumanashtak.html"]),
 ("pandharpur-vitthal","श्री विट्ठल-रुक्मिणी मंदिर","पंढरपुर, महाराष्ट्र","UCCunHgsT7Hhogo40FHbhfDg","श्री विठ्ठल रुक्मिणी मंदिरे समिती पंढरपूर अधिकृत","मंदिर समिति की वेबसाइट vitthalrukminimandir.org इसी चैनल से जुड़ी है",
  ART["vishnu"],("ॐ जय जगदीश हरे",OM_JAI_JAGDISH,"om-jai-jagdish-hare-aarti.html"),["vishnu-chalisa.html","krishna-chalisa.html"]),
 ("dakshineswar-kali","दक्षिणेश्वर काली मंदिर (माँ भवतारिणी)","कोलकाता","UCzz1F1BYfBg_D23SpOnsRMw","Dakshineswar Kali Temple & Debottar Estate","रानी रासमणि द्वारा बनाए मंदिर के ट्रस्ट (देबोत्तर एस्टेट) का अपना चैनल",
  ART["mata"],("अम्बे तू है जगदम्बे काली",__import__("library8").AMBE_TU_HAI_JAGDAMBE,"ambe-tu-hai-jagdambe-kali-aarti.html"),["kali-chalisa.html","durga-chalisa.html"]),
 ("sanwaliya-seth","श्री सांवलिया सेठ मंदिर","मंडफिया, चित्तौड़गढ़ (राजस्थान)","UCgktEvceTyKnDN3w4F8n9Xg","Shri Sanwaliya Ji Mandir Mandal","श्री सांवलिया जी मंदिर मंडल का आधिकारिक चैनल",
  ART["krishna"],("आरती कुंजबिहारी की",_L.KUNJ_BIHARI,"aarti-kunj-bihari-ki.html"),["krishna-chalisa.html","madhurashtakam.html"]),
 ("govind-dev-ji-jaipur","श्री गोविंद देव जी मंदिर","जयपुर","UCSCMDOZrz_4-1dtnXsp8M7Q","Thikana Mandir Shri Govind Devji","ठिकाना मंदिर श्री गोविंद देव जी का अपना चैनल, जिस पर झाँकी दर्शन लाइव आते हैं",
  ART["krishna"],("आरती कुंजबिहारी की",_L.KUNJ_BIHARI,"aarti-kunj-bihari-ki.html"),["radha-chalisa.html","krishna-chalisa.html"]),
 ("radha-rani-barsana","श्री राधा रानी मंदिर (श्री लाडली जी)","बरसाना","UC5iFIulyp-G2hZWHUUSJVSw","Mandir Shri Ladli Ji Maharaj Barsana Official","मंदिर श्री लाडली जी महाराज का आधिकारिक चैनल, जिस पर रोज़ राजभोग आरती और दर्शन आते हैं",
  ART["krishna"],("आरती कुंजबिहारी की",_L.KUNJ_BIHARI,"aarti-kunj-bihari-ki.html"),["radha-chalisa.html","radha-kripa-kataksh-stotra.html"]),
 ("jagannath-puri","श्री जगन्नाथ मंदिर","पुरी, ओडिशा","UCET-LB-LgAuDS-Cy8nfH4-w","JAY JAGANNATH TV","पुरी श्रीमंदिर की रोज़ की नीतियों का सीधा प्रसारण करने वाला भक्ति चैनल (मंदिर का अपना नहीं)",
  ART["vishnu"],("ॐ जय जगदीश हरे",OM_JAI_JAGDISH,"om-jai-jagdish-hare-aarti.html"),["vishnu-chalisa.html","shri-hari-stotram.html"]),
 ("kanaka-durga-vijayawada","श्री कनक दुर्गा मंदिर (इंद्रकीलाद्रि)","विजयवाड़ा, आंध्र प्रदेश","UCh82LJ6iwg68CLTHmy4BX1w","Kanakadurga temple","श्री दुर्गा मल्लेश्वर स्वामी देवस्थानम का आधिकारिक चैनल",
  ART["mata"],("जय अम्बे गौरी",_L.JAI_AMBE_GAURI,"jai-ambe-gauri-aarti.html"),["durga-chalisa.html","durga-mantra.html"]),
 ("annavaram-satyanarayan","श्री वीर वेंकट सत्यनारायण स्वामी मंदिर","अन्नवरम, आंध्र प्रदेश","UC2m4o6e6TtbEQDj360pqBUw","Annavaram Devasthanam","अन्नवरम देवस्थानम का अपना चैनल",
  ART["vishnu"],("ॐ जय जगदीश हरे",OM_JAI_JAGDISH,"om-jai-jagdish-hare-aarti.html"),["satyanarayan-vrat-katha.html","satyanarayan-aarti.html"]),
 ("simhachalam-narasimha","श्री वराह लक्ष्मी नरसिंह स्वामी मंदिर","सिंहाचलम, विशाखापत्तनम","UC1S9R_iJ4w00yYpivF7nt1Q","Simhachalam Devasthanam","सिंहाचलम देवस्थानम का आधिकारिक चैनल",
  ART["vishnu"],("ॐ जय जगदीश हरे",OM_JAI_JAGDISH,"om-jai-jagdish-hare-aarti.html"),["vishnu-chalisa.html","shri-hari-stotram.html"]),
 ("mahalakshmi-mumbai","श्री महालक्ष्मी मंदिर","मुंबई","UCqNGTFK0_nHU2Ldj3ZKScYw","Shree Mahalakshmi Mandir Mumbai Official","मंदिर ट्रस्ट का आधिकारिक चैनल, जिस पर रोज़ लाइव प्रसारण होता है",
  ("F95csn49Rq0",72),("ॐ जय लक्ष्मी माता",_L.LAKSHMI_AARTI,"lakshmi-aarti.html"),["lakshmi-chalisa.html","mahalakshmi-ashtakam.html"]),
 ("sankat-mochan-varanasi","श्री संकट मोचन हनुमान मंदिर","वाराणसी","UCxEk8cJijhNrRNDTkpeX_Zw","Sankat Mochan Mandir","मंदिर का आधिकारिक चैनल — मंदिर के कार्यक्रम और संकट मोचन संगीत समारोह",
  ART["hanuman"],("आरती कीजै हनुमान लला की",_L.HANUMAN_AARTI,"hanuman-aarti.html"),["hanuman-chalisa.html","sankatmochan-hanumanashtak.html"]),
 ("iskcon-juhu","इस्कॉन जुहू (श्री श्री राधा रासबिहारी)","मुंबई","UC1vJ4RlWSHP6n0xL2G1tkYQ","ISKCON Juhu Mumbai","इस्कॉन जुहू मुंबई द्वारा चलाया जाने वाला चैनल — मंगल, श्रृंगार और संध्या आरती",
  ART["krishna"],("आरती कुंजबिहारी की",_L.KUNJ_BIHARI,"aarti-kunj-bihari-ki.html"),["hare-krishna-mahamantra.html","damodarashtakam.html"]),
 ("iskcon-bangalore","इस्कॉन बेंगलुरु (श्री राधा कृष्णचंद्र)","बेंगलुरु","UCPXnayBvF7ynbG_I3VOTgIg","ISKCON Bangalore","इस्कॉन बेंगलुरु मंदिर का आधिकारिक चैनल",
  ART["krishna"],("आरती कुंजबिहारी की",_L.KUNJ_BIHARI,"aarti-kunj-bihari-ki.html"),["hare-krishna-mahamantra.html","damodarashtakam.html"]),
 ("iskcon-delhi","इस्कॉन दिल्ली (श्री श्री राधा पार्थसारथी)","ईस्ट ऑफ़ कैलाश, दिल्ली","UCt8rtuZMlfSCMcb2ZxMgubA","ISKCON Delhi","इस्कॉन दिल्ली मंदिर का अपना चैनल",
  ART["krishna"],("आरती कुंजबिहारी की",_L.KUNJ_BIHARI,"aarti-kunj-bihari-ki.html"),["hare-krishna-mahamantra.html","damodarashtakam.html"]),
]
# Display order: most-searched temples first, all ISKCON temples last.
LIVE_ORDER = ["ram-mandir-ayodhya","mahakaleshwar-ujjain","khatu-shyam","vaishno-devi","kashi-vishwanath-varanasi","tirupati-balaji","shirdi-sai-baba",
 "banke-bihari-vrindavan","siddhivinayak-mumbai","kedarnath-badrinath","salasar-balaji","somnath","sabarimala-ayyappa","jagannath-puri","golden-temple-amritsar",
 "dwarkadhish","haridwar-ganga-aarti","varanasi-ganga-aarti","omkareshwar","shrinathji-nathdwara","sanwaliya-seth","dagdusheth-ganpati-pune","radha-rani-barsana",
 "trimbakeshwar","guruvayur","pandharpur-vitthal","mahalakshmi-mumbai","sankat-mochan-varanasi","dakshineswar-kali","ambaji-mata","naina-devi","pavagadh-mahakali",
 "srisailam-mallikarjuna","govind-dev-ji-jaipur","kanaka-durga-vijayawada","annavaram-satyanarayan","simhachalam-narasimha",
 "iskcon-vrindavan","iskcon-mayapur","iskcon-juhu","iskcon-bangalore","iskcon-delhi"]
LIVE.sort(key=lambda x: (x[0].startswith("iskcon"), LIVE_ORDER.index(x[0]) if x[0] in LIVE_ORDER else 999))
def _uu(cid): return "UU" + cid[2:]
LIVE_JS = '''<script>(function(){[].slice.call(document.querySelectorAll(".ld-player")).forEach(function(p){
var cid=p.dataset.ch, box=p.querySelector(".ld-frame"), bts=p.querySelectorAll("[data-mode]");
function load(m){var src=m==="live"?"https://www.youtube.com/embed/live_stream?channel="+cid+"&autoplay=1&rel=0":"https://www.youtube.com/embed/videoseries?list=UU"+cid.slice(2)+"&autoplay=1&rel=0";
box.innerHTML='<iframe src="'+src+'" title="'+p.dataset.t+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>';
[].forEach.call(bts,function(b){b.setAttribute("aria-pressed",b.dataset.mode===m?"true":"false")});}
[].forEach.call(bts,function(b){b.addEventListener("click",function(){load(b.dataset.mode)})});
var st=p.querySelector(".ld-start"); if(st) st.addEventListener("click",function(){load("recent")});
});})();</script>'''
def ld_player(cid, title, art):
    return (f'<div class="ld-player" data-ch="{cid}" data-t="{e(title)}"><div class="ld-frame">'
            f'<img src="https://i.ytimg.com/vi/{art[0]}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy">'
            f'<button class="ld-start" aria-label="{e(title)} — लाइव दर्शन शुरू करें"><span>▶ लाइव दर्शन शुरू करें</span></button></div>'
            '<div class="ld-modes" role="group" aria-label="क्या देखें"><button class="chip" data-mode="live" aria-pressed="false">अभी लाइव</button>'
            '<button class="chip" data-mode="recent" aria-pressed="false">हाल के दर्शन और आरती</button></div>'
            '<p class="ld-hint">अगर मंदिर से अभी प्रसारण नहीं हो रहा है, तो ‘हाल के दर्शन और आरती’ दबाएँ — मंदिर के चैनल के सबसे नए वीडियो चलेंगे।</p></div>')

# ---- one page for all temples: picker on top, a single player, the matching aarti below ----
_BH = {d[1]: [v for v in d[6] if v in V] for d in DEITY}
_TEMPLE_BH = {"khatu-shyam":"krishna","dagdusheth-ganpati-pune":"ganesh","iskcon-vrindavan":"krishna","iskcon-mayapur":"krishna","ambaji-mata":"mata","naina-devi":"mata","pavagadh-mahakali":"mata","ram-mandir-ayodhya":"ram","siddhivinayak-mumbai":"ganesh","vaishno-devi":"mata","banke-bihari-vrindavan":"krishna","tirupati-balaji":"krishna","shirdi-sai-baba":"ram",
 "sabarimala-ayyappa":"shiv","guruvayur":"krishna","dwarkadhish":"krishna","shrinathji-nathdwara":"krishna","salasar-balaji":"hanuman","pandharpur-vitthal":"krishna",
 "dakshineswar-kali":"mata","sanwaliya-seth":"krishna","govind-dev-ji-jaipur":"krishna","radha-rani-barsana":"krishna","jagannath-puri":"krishna","kanaka-durga-vijayawada":"mata",
 "annavaram-satyanarayan":"krishna","simhachalam-narasimha":"krishna","mahalakshmi-mumbai":"mata","sankat-mochan-varanasi":"hanuman","iskcon-juhu":"krishna","iskcon-bangalore":"krishna","iskcon-delhi":"krishna"}
import json as _json, os as _os
# Our own bhajan MP3s (no ads): {"shiv":[{"t":"title","f":"url"}], "ram":[...], ...}. Empty -> YouTube player fallback.
AUD = next((_json.load(open(_p, encoding="utf-8")) for _p in ("audio_bhajan.json", "src/audio_bhajan.json") if _os.path.exists(_p)), {})
def _aud(slug):
    if slug == "golden-temple-amritsar": return ""
    T = AUD.get("_temples", {})
    # Temple listed in the sheet: use it as-is (empty = no MP3 player, YouTube fallback)
    l = T[slug] if slug in T else (AUD.get(_TEMPLE_BH.get(slug, "shiv")) or AUD.get("_all", []))
    return e(_json.dumps(l, ensure_ascii=False)) if l else ""
_SHIV = ["vsfjF59qj4Q","Kbe3pbLsg1U","DGsy57lUApA","pn5OODJqmTc","fQiD96yFR6o","sllSUVgfjnw","ZqFztNyxSgU","qCwFf_cCWGM","6vVDsn9R6DM","dZ7iceOQt9Y","JUg809TxgRg","icIEKo5vLjw"]
_RAM = ["sLQF1nm_RqU","lBRP9bTTLek","kHM8fGmqoLw","l9z2J0I6Kao","fmbCXi2K9tw","pCixItfj5Vo","ZqOnkb7zElU"]
_GAN = ["ZswQ9qUMDTs","NGI-JiRiwSc","XscYggWHC5o","EtnvDW1AlOY","Qpe4rrfzWhk","IkcVwmMUUmw","BmrflIPOqAk","r-yfzKxNW0w","u3kbBEHOs9o"]
_MATA = ["NuWOBRQ9B3Q","woNhYRu376g","fhm1dqyttu0","2yVR5zSaKpc","9hzay6Ebzas","rLSpMEkB7eU","vr5Bp46iA-Q","PSKXIFYrtcU","CcDzHzu7sIw","jAdixB5m0Zo"]
_KRI = ["TVdX5XbbjHs","_8yw36Jn7iM","P9N1XQzw8CI","vy6ucthmxmk","ZIhDdYk6Gus","ZQ_OBR-596M","GtRRHlLc5gQ"]
def _first(lead, base): return lead + [x for x in base if x not in lead]
# Hand-picked OmKiran Bhakti tracks for each temple: the temple's own song first, then that deity's bhajans.
TEMPLE_TRACKS = {
 "mahakaleshwar-ujjain": _first(["axKgdxe7JZE","icIEKo5vLjw"], _SHIV), "kashi-vishwanath-varanasi": _first(["dZ7iceOQt9Y","Kbe3pbLsg1U"], _SHIV),
 "srisailam-mallikarjuna": _first(["DGsy57lUApA"], _SHIV), "haridwar-ganga-aarti": _SHIV, "varanasi-ganga-aarti": _first(["dZ7iceOQt9Y"], _SHIV), "golden-temple-amritsar": [],
 "kal-bhairav-ujjain": _first(["unfGUJz6D8U","axKgdxe7JZE"], _SHIV), "somnath": _SHIV, "omkareshwar": _first(["C5lE4JA3sKc"], _SHIV),
 "trimbakeshwar": _SHIV, "kedarnath-badrinath": _first(["DGsy57lUApA"], _SHIV),
 "ram-mandir-ayodhya": _RAM, "shirdi-sai-baba": _first(["iUo6Ui1lPMY","96GJOWJFJgA"], _RAM),
 "siddhivinayak-mumbai": _GAN, "dagdusheth-ganpati-pune": _first(["oiQLsZFwU7I","ZZcOOWNvFg8","Qpe4rrfzWhk"], _GAN),
 "vaishno-devi": _first(["PHNyA0VlAI8"], _MATA), "ambaji-mata": _first(["dJAZTUkHcBs"], _MATA), "naina-devi": _first(["PSKXIFYrtcU","PHNyA0VlAI8"], _MATA),
 "pavagadh-mahakali": _first(["jAdixB5m0Zo","nFvgYHuqZt0"], _MATA),
 "banke-bihari-vrindavan": _KRI, "khatu-shyam": _first(["EE2zjTPyHaI","06PufdlzZaE"], _KRI), "iskcon-vrindavan": _first(["GtRRHlLc5gQ","P9N1XQzw8CI"], _KRI),
 "iskcon-mayapur": _first(["GtRRHlLc5gQ","P9N1XQzw8CI"], _KRI), "tirupati-balaji": _first(["P9N1XQzw8CI","GtRRHlLc5gQ"], _KRI),
 "guruvayur": _KRI, "dwarkadhish": _KRI, "shrinathji-nathdwara": _first(["TVdX5XbbjHs"], _KRI), "sanwaliya-seth": _first(["EE2zjTPyHaI"], _KRI), "govind-dev-ji-jaipur": _KRI,
 "radha-rani-barsana": _first(["R1PiCmntXIM"], _KRI), "pandharpur-vitthal": _first(["GtRRHlLc5gQ"], _KRI), "jagannath-puri": _KRI, "annavaram-satyanarayan": _KRI, "simhachalam-narasimha": _KRI,
 "iskcon-juhu": _first(["GtRRHlLc5gQ","P9N1XQzw8CI"], _KRI), "iskcon-bangalore": _first(["GtRRHlLc5gQ","P9N1XQzw8CI"], _KRI), "iskcon-delhi": _first(["GtRRHlLc5gQ","P9N1XQzw8CI"], _KRI),
 "salasar-balaji": _first(["707iS1Iyv-E","W__UjJxgK_o"], _RAM), "sankat-mochan-varanasi": _first(["707iS1Iyv-E","W__UjJxgK_o"], _RAM),
 "dakshineswar-kali": _first(["jAdixB5m0Zo"], _MATA), "kanaka-durga-vijayawada": _MATA, "mahalakshmi-mumbai": _MATA, "sabarimala-ayyappa": _SHIV,
}
def _bh(slug):
    if slug in TEMPLE_TRACKS and not TEMPLE_TRACKS[slug]: return ""
    if slug in TEMPLE_TRACKS: return ",".join(x for x in TEMPLE_TRACKS[slug] if x in V)
    ids = _BH.get(_TEMPLE_BH.get(slug, "shiv"), []) or home_popular
    return ",".join(ids[:12])
_cards, _aartis, _seen = [], [], {}
for i, (slug, name, place, cid, cname, note, art, aarti, rel) in enumerate(LIVE):
    akey = aarti[2] if aarti else ""
    if aarti and akey not in _seen:
        _seen[akey] = len(_seen)
        at, verses, au = aarti
        _aartis.append(f'<div class="ld-aarti" data-a="{akey}" data-t="{e(at)}" hidden><div class="lyrics">{lyrics_body(verses)}</div>'
                       f'<p style="margin-top:.6rem"><a class="btn ghost" href="{au}">अर्थ सहित पढ़ें</a></p></div>')
    _cards.append(f'<li><button type="button" class="ld-pick" data-slug="{slug}" data-ch="{cid}" data-name="{e(name)}" data-place="{e(place)}" '
                  f'data-src="{e(cname)}" data-note="{e(note)}" data-a="{akey}" data-bh="{_bh(slug)}" data-aud="{_aud(slug)}" aria-pressed="{"true" if i == 0 else "false"}">'
                  f'<span class="ld-thumb"><img src="img/live/sm/{slug}.webp" alt="" loading="lazy" width="300" height="300"></span>'
                  f'<strong>{e(name)}</strong><small>{e(place)}</small></button></li>')
_first = LIVE[0]
LIVE_ONE_JS = r"""<script>document.addEventListener("DOMContentLoaded",function(){
var picks=[].slice.call(document.querySelectorAll(".ld-pick")),box=document.querySelector(".ld-frame"),mode="live",cur=null;
var bh=document.getElementById("ld-bh"),bhw={};
var nm=document.getElementById("ld-name"),src=document.getElementById("ld-src"),aar=[].slice.call(document.querySelectorAll(".ld-aarti"));
function play(m){mode=m;if(!cur)return;var cid=cur.dataset.ch,lv=cur.dataset.lv,nl=m==="live"&&lv==="";if(nl)m="recent";if(window.okbLiveMsg)okbLiveMsg(document.querySelector(".ld-player .ld-modes"),nl);
 var u=m==="live"&&lv?"https://www.youtube.com/embed/"+lv+"?autoplay=1&mute=1&rel=0&cc_load_policy=0&iv_load_policy=3":m==="live"?"https://www.youtube.com/embed/live_stream?channel="+cid+"&autoplay=1&mute=1&rel=0&cc_load_policy=0&iv_load_policy=3":"https://www.youtube.com/embed/videoseries?list=UU"+cid.slice(2)+"&autoplay=1&mute=1&rel=0&cc_load_policy=0&iv_load_policy=3";
 box.innerHTML='<iframe src="'+u+'" title="'+cur.dataset.name+' लाइव दर्शन" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
 [].forEach.call(document.querySelectorAll("[data-mode]"),function(b){b.setAttribute("aria-pressed",b.dataset.mode===m?"true":"false")});
 bhajan();}
function bhajan(){var au=document.getElementById("ld-aud");if(cur.dataset.aud&&window.okbAudio&&au){okbAudio(au,JSON.parse(cur.dataset.aud));}var ids=(cur.dataset.bh||"").split(",").filter(Boolean);if(!ids.length){bhw.hidden=false;return;}
 bh.innerHTML='<iframe src="https://www.youtube.com/embed/'+ids[0]+'?autoplay=1&mute=1&rel=0&cc_load_policy=0&iv_load_policy=3&playlist='+ids.slice(1).join(",")+'" title="OmKiran Bhakti भजन" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
 bhw.hidden=false;}
function pick(b,start){cur=b;picks.forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});
 nm.textContent=b.dataset.name+", "+b.dataset.place;src.textContent="स्रोत: मंदिर का आधिकारिक YouTube चैनल “"+b.dataset.src+"” — "+b.dataset.note+"। वीडियो के सभी अधिकार उन्हीं के हैं।";
 var ta="";aar.forEach(function(a){var on=a.dataset.a===b.dataset.a;a.hidden=!on;if(on)ta=a.dataset.t});var al=document.getElementById("ld-aline");al.hidden=!ta;document.getElementById("ld-atitle").textContent=ta;
 try{history.replaceState(null,"","#"+b.dataset.slug)}catch(e){}
 if(start)play(b.dataset.lv?"live":"recent");else{box.innerHTML='<button class="ld-start" type="button"><span>▶ '+b.dataset.name+' — दर्शन शुरू करें</span></button>';box.querySelector(".ld-start").addEventListener("click",function(){play("recent")});}}
picks.forEach(function(b){b.addEventListener("click",function(){pick(b,true);document.querySelector(".ld-player").scrollIntoView({behavior:"smooth",block:"start"})})});
[].forEach.call(document.querySelectorAll("[data-mode]"),function(b){b.addEventListener("click",function(){play(b.dataset.mode)})});
var h=(location.hash||"").slice(1),hit=picks.filter(function(p){return p.dataset.slug===h})[0],first=hit||picks[0];pick(first,!!hit);if(hit)document.querySelector(".ld-player").scrollIntoView({block:"start"});
});</script>"""
_KWFAQ = [("आज के राम मंदिर अयोध्या दर्शन कहाँ देखें?", "इसी पेज पर ‘श्री राम जन्मभूमि मंदिर’ चुनें — श्री राम जन्मभूमि तीर्थ क्षेत्र ट्रस्ट के आधिकारिक चैनल से राम लला के आज के दर्शन और आरती यहीं चलते हैं।"),
 ("महाकाल भस्म आरती लाइव कहाँ देखें?", "‘श्री महाकालेश्वर ज्योतिर्लिंग’ चुनें। भस्म आरती सुबह लगभग 4 बजे होती है; उस समय मंदिर का प्रसारण ‘अभी लाइव देखें’ से देखें, बाकी समय हाल की भस्म आरती और श्रृंगार दर्शन चलते हैं।"),
 ("शिरडी साईं बाबा लाइव दर्शन कहाँ देखें?", "‘श्री साईबाबा समाधि मंदिर’ चुनें — श्री साईबाबा संस्थान ट्रस्ट के आधिकारिक चैनल से काकड़ आरती, मध्याह्न आरती और शेज आरती के दर्शन यहीं होते हैं।"),
 ("खाटू श्याम जी के आज के दर्शन कहाँ देखें?", "‘श्री खाटू श्याम जी’ चुनें — श्री श्याम मंदिर की वेबसाइट से जुड़े चैनल पर रोज़ की श्रृंगार आरती और संध्या आरती आती है।"),
 ("वैष्णो देवी अटका आरती लाइव कहाँ देखें?", "‘माता वैष्णो देवी’ चुनें — श्राइन बोर्ड के आधिकारिक चैनल से सुबह-शाम की अटका आरती का प्रसारण यहीं चलता है।")]
_faqs = [("मंदिरों के लाइव दर्शन कहाँ देखें?", "इसी पेज पर ऊपर से मंदिर चुनें — " + ", ".join(x[1] + " (" + x[2].split(",")[0] + ")" for x in LIVE) + " — इन सभी का प्रसारण यहीं चलता है।"),
         ("लाइव प्रसारण न दिखे तो क्या करें?", "मंदिर आरती और विशेष अवसरों पर लाइव आते हैं। इसलिए पेज खुलते ही उसी मंदिर के चैनल के सबसे नए दर्शन-आरती वीडियो चलते हैं; प्रसारण चल रहा हो तो ‘अभी लाइव देखें’ दबाएँ।"),
         ("क्या ये प्रसारण आधिकारिक हैं?", "हाँ। लगभग सभी चैनल वही हैं जिन्हें मंदिर की अपनी वेबसाइट दिखाती है या जो मंदिर ट्रस्ट/देवस्थानम के नाम से चलते हैं; जहाँ मंदिर का अपना चैनल नहीं है (जैसे पुरी), वहाँ रोज़ सीधा प्रसारण करने वाला मान्य चैनल लिया गया है और यह नीचे साफ़ लिखा रहता है। वीडियो और प्रसारण पूरी तरह मंदिरों के हैं; OmKiran Bhakti उन्हें YouTube के प्लेयर से यहाँ दिखाता है।")]
add("live-darshan.html", f"लाइव दर्शन — राम मंदिर, महाकाल, खाटू श्याम समेत {len(LIVE)} मंदिर | OmKiran Bhakti",
    f"आज के राम मंदिर अयोध्या दर्शन, महाकाल भस्म आरती लाइव, शिरडी साईं बाबा, खाटू श्याम, वैष्णो देवी, काशी विश्वनाथ, बांके बिहारी — {len(LIVE)} मंदिरों के आधिकारिक लाइव दर्शन एक पेज पर।",
    band("मंदिरों के लाइव दर्शन", f"भारत के {len(LIVE)} प्रमुख मंदिरों का <strong>आधिकारिक</strong> लाइव प्रसारण एक ही जगह। मंदिर चुनें — दर्शन यहीं चलेगा, साथ में आरती पढ़ें और भजन सुनें।", "लाइव दर्शन", "@live-hero", 50, "राम लला, अयोध्या — लाइव दर्शन") +
    f'<section><div class="wrap"><ul class="ld-picks" role="list">{"".join(_cards)}</ul>'
    f'<div class="ld-player"><h2 id="ld-name" class="ld-name">{e(_first[1])}, {e(_first[2])}</h2><div class="ld-frame"></div>'
    '<div class="ld-modes" role="group" aria-label="क्या देखें"><button class="chip" data-mode="recent" aria-pressed="false">दर्शन और आरती</button>'
    '<button class="chip live-chip" data-mode="live" aria-pressed="false"><span class="lv-dot" aria-hidden="true"></span>अभी लाइव देखें</button></div>'
    f'<details class="ld-aline" id="ld-aline"><summary>📖 साथ में पढ़ें: <b id="ld-atitle"></b></summary>{"".join(_aartis)}</details>'
    '<div class="ok-card"><div class="ok-yt" id="ld-bh"></div><div class="ok-msg"><b>🙏 OmKiran Bhakti में आपका स्वागत है</b><p>दर्शन के साथ हमारे भजन सुनिए। रोज़ नए भजन, आरती और मंत्र के लिए चैनल से जुड़िए।</p><a class="ok-sub" href="https://www.youtube.com/@OmKiranBhakti?sub_confirmation=1" target="_blank" rel="noopener">▶ Subscribe करें</a> <a class="ok-wa" href="https://whatsapp.com/channel/0029Vb8NYJMCXC3MDVIhkB3p" target="_blank" rel="noopener">WhatsApp चैनल</a></div></div>'
    '<div class="bh-aud" id="ld-aud"></div>'
    '<p class="note" id="ld-src"></p></div></div></section>'
    + f'<section class="band"><div class="wrap">{sec_head("लोग ये भी खोजते हैं", "हर मंदिर के आज के दर्शन और आरती — नाम पर दबाएँ, दर्शन यहीं शुरू होगा")}<div class="kw-grid">'
    + "".join(f'<div class="kw-card"><h3><a href="#{x[0]}" class="kw-go" data-go="{x[0]}">{e(x[1])}</a></h3><p>' + " · ".join(f'<a href="#{x[0]}" class="kw-go" data-go="{x[0]}">{e(k)}</a>' for k in LIVE_KW.get(x[0], [])) + '</p></div>' for x in LIVE)
    + '</div></div></section>'
    + faq_html(_faqs + _KWFAQ) + LIVE_ONE_JS
    + '<script>document.addEventListener("click",function(ev){var a=ev.target.closest(".kw-go");if(!a)return;ev.preventDefault();var b=document.querySelector(\'.ld-pick[data-slug="\'+a.dataset.go+\'"]\');if(b)b.click();});</script>',
    crumbs="लाइव दर्शन", ld=[faq_ld(_faqs + _KWFAQ)], active="live-darshan.html", og=SITE + "assets/og-live.jpg")
