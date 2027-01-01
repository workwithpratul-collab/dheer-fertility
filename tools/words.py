"""Every word of the site, English | Hindi. Run after a change: python3 tools/words.py
A doctor must approve every medical line before a real clinic uses this."""
import json
W = """
name | Dheer Fertility | धीर फ़र्टिलिटी
skip | Skip to the page | सीधे पेज पर जाएँ
menu | Menu | मेन्यू
close | Close | बंद करें
lang | हिन्दी | English
tag | Concept site | नमूना साइट
t.home | Dheer Fertility: IVF and fertility care in Raipur | धीर फ़र्टिलिटी: रायपुर में आईवीएफ़ और प्रजनन इलाज
d.home | Fertility care for both of you in Raipur: clear tests, honest chances and every cost on paper before you begin. A concept site in Hindi and English. | रायपुर में आप दोनों के लिए प्रजनन इलाज: साफ़ जाँच, सच्चे आँकड़े और शुरू करने से पहले हर ख़र्च काग़ज़ पर। हिन्दी और अंग्रेज़ी में नमूना साइट।
og.h | For the two of us | हम दोनों के लिए
og.p | Open it when you have a quiet minute. | जब थोड़ा शांत समय हो, तब खोलिए।
n.about | The clinic | क्लिनिक
n.treat | Treatments | इलाज
n.way | Your journey | आपका सफ़र
n.cost | Costs | ख़र्च
n.team | Doctors | डॉक्टर
n.faq | Questions | सवाल
n.book | Book a visit | मुलाक़ात तय करें
n.wa | Ask on WhatsApp | व्हाट्सऐप पर पूछें
n.round | Book a visit, meet the doctor, | मुलाक़ात तय करें, डॉक्टर से मिलें,
h.1 | You two have waited long enough. | आप दोनों ने बहुत इंतज़ार कर लिया।
h.p | Fertility care in Raipur for both of you. Clear tests, honest chances, and every cost on paper before you begin. | रायपुर में आप दोनों के लिए प्रजनन इलाज। साफ़ जाँच, सच्चे आँकड़े, और शुरू करने से पहले हर ख़र्च काग़ज़ पर।
b.1 | Open | खुला है
b.1.t | Monday to Saturday, 9 am to 8 pm | सोमवार से शनिवार, सुबह 9 से रात 8
b.2 | Find us | पता
b.2.t | Sample address, Civil Lines, Raipur | नमूना पता, सिविल लाइन्स, रायपुर
b.3 | Call | फ़ोन
b.3.t | Sample number, 00000 00000 | नमूना नंबर, 00000 00000
b.4 | First visit | पहली मुलाक़ात
b.4.t | One hour with the doctor, ₹800 | डॉक्टर के साथ एक घंटा, ₹800
a.1 | First, somebody listens | सबसे पहले, कोई आपकी बात सुनता है
a.1.p | Your first visit is an hour with the doctor, and nothing is done to you that day. You tell your story at your own pace. You go home with a plan on paper, and nobody asks you to decide on the spot. | पहली मुलाक़ात में डॉक्टर के साथ पूरा एक घंटा, और उस दिन कोई इलाज नहीं। आप अपनी बात अपनी गति से बताइए। घर जाते समय योजना काग़ज़ पर मिलती है, और उसी दिन फ़ैसला करने को कोई नहीं कहता।
a.v1 | The same doctor at every visit | हर बार वही डॉक्टर
a.v2 | Both of you tested in the same week | दोनों की जाँच एक ही हफ़्ते में
a.v3 | A woman doctor or nurse in the room, if you want one | चाहें तो कमरे में महिला डॉक्टर या नर्स
r.h | The simplest treatment that could work comes first | पहले वह सबसे आसान इलाज, जो काम कर सकता है
r.p | IVF is not the first step for everyone. | आईवीएफ़ हर किसी के लिए पहला क़दम नहीं है।
r.1 | Timing and tablets | सही समय और गोलियाँ
r.1.t | Tablets help an egg to grow, and scans show the best days. Often tried first. | गोलियाँ अंडा बनने में मदद करती हैं और सोनोग्राफ़ी सही दिन बताती है। अक्सर पहले यही।
r.2 | IUI | आईयूआई
r.2.t | Washed sperm are placed in the womb on the right day. It takes a few minutes. | सही दिन पर साफ़ किए शुक्राणु गर्भाशय में रखे जाते हैं। कुछ मिनट लगते हैं।
r.3 | IVF | आईवीएफ़
r.3.t | Eggs meet the sperm in the lab, and one embryo is placed back a few days later. | लैब में अंडे शुक्राणु से मिलते हैं, और कुछ दिन बाद एक भ्रूण वापस रखा जाता है।
r.4 | ICSI | आईसीएसआई
r.4.t | One sperm is placed into each egg by hand. Used when sperm are few or slow. | हर अंडे में एक शुक्राणु हाथ से रखा जाता है। जब शुक्राणु कम या धीमे हों।
r.5 | Help for him | पुरुषों का इलाज
r.5.t | A semen test, an examination and treatment for him, not only for her. | वीर्य की जाँच, डॉक्टरी जाँच और इलाज उनका भी, सिर्फ़ महिला का नहीं।
r.6 | Freezing for later | बाद के लिए जमाना
r.6.t | Eggs, sperm or embryos kept safe, for example before cancer treatment. | अंडे, शुक्राणु या भ्रूण सुरक्षित रखना, जैसे कैंसर के इलाज से पहले।
w.h | What one IVF cycle looks like | आईवीएफ़ का एक चक्र कैसा होता है
w.p | About five weeks, from the first scan to the result. | पहली सोनोग्राफ़ी से नतीजे तक, क़रीब पाँच हफ़्ते।
w.1 | You talk, we listen | आप बताइए, हम सुनते हैं
w.1.d | Before anything | सबसे पहले
w.1.t | One hour with the doctor, together if you can. Bring any old reports, even from other clinics. | डॉक्टर के साथ एक घंटा, हो सके तो साथ। पुरानी रिपोर्ट लाइए, दूसरे क्लिनिक की भी।
w.2 | Both of you are tested | दोनों की जाँच
w.2.d | The same week | उसी हफ़्ते
w.2.t | Blood tests and a scan for her, a semen test for him. The cause can be her, him, both, or never found. | महिला की ख़ून की जाँच और सोनोग्राफ़ी, पुरुष की वीर्य की जाँच। कारण महिला में, पुरुष में, दोनों में हो सकता है, या कभी पता न चले।
w.3 | The eggs grow | अंडे बढ़ते हैं
w.3.d | Days 1 to 12 | दिन 1 से 12
w.3.t | Small injections at home, which our nurse teaches you, and a few early-morning scans of half an hour. | घर पर छोटे इंजेक्शन, जो नर्स सिखाती हैं, और सुबह जल्दी आधे घंटे की कुछ सोनोग्राफ़ी।
w.4 | The eggs are collected | अंडे निकाले जाते हैं
w.4.d | About day 14 | क़रीब 14वाँ दिन
w.4.t | You are asleep for it and go home the same day. Take the whole day off, both of you. | इस दौरान आप बेहोशी में होती हैं और उसी दिन घर जाती हैं। दोनों पूरे दिन की छुट्टी लें।
w.5 | Five days in the lab | लैब में पाँच दिन
w.5.d | Days 14 to 19 | दिन 14 से 19
w.5.t | Egg and sperm meet. One cell becomes two, then four, then eight. The lab rings you with the news. | अंडा और शुक्राणु मिलते हैं। एक कोशिका से दो, फिर चार, फिर आठ। लैब आपको फ़ोन पर ख़बर देती है।
w.6 | One embryo comes back to you | एक भ्रूण आपके पास लौटता है
w.6.d | About day 19 | क़रीब 19वाँ दिन
w.6.t | It takes a few minutes and you are awake. Any extra embryos can be frozen for later. | कुछ मिनट लगते हैं और आप जागी रहती हैं। बचे भ्रूण बाद के लिए जमाए जा सकते हैं।
w.7 | The answer | जवाब
w.7.d | Two weeks later | दो हफ़्ते बाद
w.7.t | A blood test. If it is yes, we keep caring for you. If it is no, you sit with the same doctor and decide what comes next. | ख़ून की जाँच। हाँ हो तो देखभाल जारी रहती है। ना हो तो उसी डॉक्टर के साथ बैठकर आगे तय करते हैं।
c.h | Will it work? | क्या यह सफल होगा?
c.p | Nobody can promise you that. Here is what happened for every 100 embryos placed in the womb. Each marigold is a birth. | इसका वादा कोई नहीं कर सकता। गर्भाशय में रखे हर 100 भ्रूणों के साथ यह हुआ। हर गेंदा एक जन्म है।
c.age | Age of the woman | महिला की उम्र
c.a34 | 18 to 34 | 18 से 34
c.a37 | 35 to 37 | 35 से 37
c.a39 | 38 to 39 | 38 से 39
c.a42 | 40 to 42 | 40 से 42
c.a44 | 43 to 44 | 43 से 44
c.out | of 100 led to a birth | 100 में से इतनों में बच्चे का जन्म हुआ
c.src | UK national figures for 2022, fresh transfers with the woman’s own eggs. Not this clinic’s results, and many couples have more than one transfer. | यूके के 2022 के राष्ट्रीय आँकड़े, महिला के अपने अंडों से ताज़ा ट्रांसफ़र। ये इस क्लिनिक के नतीजे नहीं हैं, और कई जोड़ों का एक से ज़्यादा ट्रांसफ़र होता है।
c.link | Source: HFEA, the UK regulator | स्रोत: एचएफ़ईए, यूके की नियामक संस्था
k.h | The whole bill, before you begin | पूरा बिल, शुरू करने से पहले
k.p | One IVF cycle, with the parts many quotes leave out. | आईवीएफ़ का एक चक्र, उन चीज़ों समेत जो कई अनुमानों में छूट जाती हैं।
k.all | Every couple pays for | हर जोड़े के लिए
k.some | Only if you need it | सिर्फ़ ज़रूरत हो तो
k.sum | One cycle | एक चक्र
k.note | Sample prices for a concept. In a real clinic you would get this page signed, before anything begins. | नमूना दाम। असली क्लिनिक में यह पन्ना शुरू होने से पहले दस्तख़त के साथ मिलता।
k.stop | If you stop halfway, you pay only for what was done up to that day. | बीच में रुकें तो उस दिन तक जो हुआ, सिर्फ़ उसका ख़र्च।
i.base | Doctor, egg collection, lab and one transfer | डॉक्टर, अंडे निकालना, लैब और एक ट्रांसफ़र
i.meds | Injections and medicines | इंजेक्शन और दवाएँ
i.scans | Scans and blood tests | सोनोग्राफ़ी और ख़ून की जाँच
i.anaes | Anaesthetist and theatre | बेहोशी के डॉक्टर और ऑपरेशन थिएटर
i.icsi | ICSI, if sperm need help | आईसीएसआई, अगर शुक्राणु को मदद चाहिए
i.freeze | Freezing extra embryos, first year | बचे भ्रूण जमाना, पहला साल
i.fet | A later transfer of a frozen embryo | बाद में जमे भ्रूण का ट्रांसफ़र
to | {a} to {b} | {a} से {b}
m.h | Yours stays yours | जो आपका है, आपका ही रहता है
m.p | Many couples worry that samples could be mixed up. So your names travel with every tube and dish, and two people check and sign at each of these places. | कई जोड़ों को डर होता है कि नमूने बदल न जाएँ। इसलिए हर ट्यूब और डिश पर आपके नाम रहते हैं, और इनमें से हर जगह दो लोग जाँचकर दस्तख़त करते हैं।
l.tube | The tube | ट्यूब
l.tube.t | Labelled before it is used, never afterwards | लेबल इस्तेमाल से पहले, बाद में कभी नहीं
l.dish | The dish | डिश
l.dish.t | Only one couple’s dish is open on the bench | मेज़ पर सिर्फ़ एक जोड़े की डिश खुली
l.warm | The incubator | इनक्यूबेटर
l.warm.t | A chamber of your own | आपका अपना अलग ख़ाना
l.cold | The freezer | फ़्रीज़र
l.cold.t | Labels made for minus 196 degrees | शून्य से 196 डिग्री नीचे के लिए बने लेबल
l.bed | Back to you | वापस आप तक
l.bed.t | You read your own wristband aloud | आप अपनी कलाई की पट्टी ख़ुद पढ़ती हैं
e.h | The people you will see | आप इनसे मिलेंगे
e.p | Sample profiles with generated pictures. A real clinic’s doctors go here, with registration numbers you can check. | नमूना परिचय, बनाई हुई तस्वीरों के साथ। यहाँ असली क्लिनिक के डॉक्टर होंगे, जाँचने लायक़ पंजीकरण नंबर के साथ।
e.1 | Fertility doctor | प्रजनन डॉक्टर
e.1.t | Plans your treatment, does your scans and your egg collection. | आपका इलाज तय करती हैं, सोनोग्राफ़ी और अंडे निकालना ख़ुद करती हैं।
e.2 | Head of the lab | लैब प्रमुख
e.2.t | Cares for your embryos, and rings you herself with the news. | आपके भ्रूण की देखभाल करती हैं और ख़बर ख़ुद फ़ोन पर देती हैं।
e.3 | Nurse | नर्स
e.3.t | Teaches you the injections, and answers the phone on Sundays too. | इंजेक्शन लगाना सिखाती हैं, और रविवार को भी फ़ोन उठाती हैं।
e.4 | Counsellor | काउंसलर
e.4.t | Somebody to talk to, for one of you or both, whether or not it is working. | बात करने के लिए कोई, एक के लिए या दोनों के लिए, इलाज सफल हो रहा हो या नहीं।
e.tag | Sample profile | नमूना परिचय
g.h | Some worries are hard to say out loud | कुछ चिंताएँ कहना मुश्किल होता है
g.p | So each of you taps your own. You get one page of answers for both, and it never says who picked what. Try it here with both sides. | इसलिए दोनों अपनी-अपनी चुपचाप चुनिए। दोनों के लिए जवाबों का एक पेज बनता है, जो कभी नहीं बताता कि किसने क्या चुना। यहाँ दोनों तरफ़ से आज़माइए।
g.a | One of you | आप में से एक
g.b | The other | दूसरे
g.c | Your page together | आप दोनों का पेज
g.none | Tap a worry on either side. | किसी भी तरफ़ एक चिंता पर टैप करें।
g.both | You both worry about this | यह चिंता आप दोनों को है
g.one | One of you worries about this | यह चिंता आप में से एक को है
y.chance | Will it work? | क्या यह सफल होगा?
y.cost | Can we afford it? | क्या हम ख़र्च उठा पाएँगे?
y.us | Is it because of me? | क्या कमी मुझमें है?
y.know | Will people find out? | क्या लोगों को पता चलेगा?
y.chance.t | It depends most on age. Ask how many couples like you had a baby here last year. | सबसे ज़्यादा असर उम्र का होता है। पूछिए कि आप जैसे कितने जोड़ों को पिछले साल बच्चा हुआ।
y.cost.t | You see the whole bill first, and can stop on any day. | पूरा बिल पहले दिखता है, और किसी भी दिन रुक सकते हैं।
y.us.t | It can be her, him, both, or never found. You are tested in the same week. | कारण महिला में, पुरुष में, दोनों में हो सकता है, या कभी पता न चले। जाँच दोनों की साथ होती है।
y.know.t | Only if you tell them. Our messages never say who is calling. | तभी जब आप बताएँ। हमारे संदेश कभी नहीं बताते कि कौन बोल रहा है।
q.h | What couples ask us | जोड़े हमसे क्या पूछते हैं
q.1 | How many days off work do we need? | काम से कितनी छुट्टी लेनी होगी?
q.1.t | For most people it is one whole day, one half day and a few early mornings. The body decides the day of egg collection and transfer, so those happen on Sundays too. | ज़्यादातर लोगों के लिए एक पूरा दिन, एक आधा दिन और कुछ सुबहें। अंडे निकालने और ट्रांसफ़र का दिन शरीर तय करता है, इसलिए वे रविवार को भी होते हैं।
q.2 | Which of us has the problem? | कमी हम दोनों में से किसमें है?
q.2.t | It can be her, him, both, or never found. That is why you are both tested in the same week. If your family asks, you can say: the doctor is testing us both. | कमी महिला में, पुरुष में, दोनों में हो सकती है, या कभी पता न चले। इसीलिए दोनों की जाँच एक ही हफ़्ते में होती है। परिवार पूछे तो कह सकते हैं: डॉक्टर हम दोनों की जाँच कर रहे हैं।
q.3 | Will anyone find out we came? | क्या किसी को पता चलेगा कि हम आए थे?
q.3.t | Only if you tell them. If a relative rings, we do not say whether you are a patient. Bills and envelopes carry a plain name, with no picture. | तभी जब आप बताएँ। कोई रिश्तेदार फ़ोन करे तो हम नहीं बताते कि आप यहाँ आते हैं या नहीं। बिल और लिफ़ाफ़े पर सादा नाम होता है, कोई तस्वीर नहीं।
q.4 | What if it does not work the first time? | पहली बार में सफल न हो तो?
q.4.t | You sit with the same doctor and go through what was learned. If you have frozen embryos, you pay only for the later transfer, not for a whole new cycle. | आप उसी डॉक्टर के साथ बैठते हैं और देखते हैं कि क्या पता चला। जमे भ्रूण हों तो सिर्फ़ बाद के ट्रांसफ़र का ख़र्च लगता है, पूरे नए चक्र का नहीं।
q.5 | Can we come just to talk? | क्या हम सिर्फ़ बात करने आ सकते हैं?
q.5.t | Yes. The first visit is only a conversation. One of you can come alone, and you do not have to give your name when you book. | हाँ। पहली मुलाक़ात सिर्फ़ बातचीत है। आप में से एक अकेले भी आ सकते हैं, और समय लेते हुए नाम बताना ज़रूरी नहीं।
q.6 | Can you tell us if it is a boy or a girl? | क्या आप बता सकते हैं कि लड़का है या लड़की?
q.6.t | No. Finding out or choosing the sex of a baby before birth is a crime in India, and we will not discuss it. | नहीं। जन्म से पहले बच्चे का लिंग जानना या चुनना भारत में अपराध है, और हम इस पर बात नहीं करेंगे।
f.h | Come and talk to us | आइए, बात करते हैं
f.p | One hour with the doctor. You do not have to give your name. | डॉक्टर के साथ एक घंटा। नाम बताना ज़रूरी नहीं है।
f.day | Which day? | कौन सा दिन?
f.time | What time? | किस समय?
f.am | Morning, 9 to 12 | सुबह, 9 से 12
f.pm | Afternoon, 12 to 4 | दोपहर, 12 से 4
f.eve | Evening, 4 to 8 | शाम, 4 से 8
f.how | How should we confirm? | हम पक्का कैसे करें?
f.wa | WhatsApp | व्हाट्सऐप
f.call | Phone call | फ़ोन कॉल
f.num | Your mobile number | आपका मोबाइल नंबर
f.priv | If someone else picks up, we will not say who is calling. | कोई और फ़ोन उठाए तो हम नहीं बताएँगे कि कौन बोल रहा है।
f.send | Ask for this visit | यह मुलाक़ात माँगें
f.e | Please write a 10-digit mobile number. | कृपया 10 अंकों का मोबाइल नंबर लिखें।
f.ok | Your visit is asked for | मुलाक़ात का अनुरोध हो गया
f.ok.t | {d}, {w}. This is a concept, so nothing was sent and nobody will contact you. In a real clinic a nurse would confirm the same day. | {d}, {w}। यह नमूना साइट है, इसलिए कुछ भेजा नहीं गया और कोई संपर्क नहीं करेगा। असली क्लिनिक में नर्स उसी दिन पक्का करती।
f.again | Choose another time | दूसरा समय चुनें
x.h | The clinic | क्लिनिक
x.c | Come and see us | हमसे मिलिए
x.sun | Sunday for egg collection and transfers only | रविवार को सिर्फ़ अंडे निकालना और ट्रांसफ़र
x.reg | ART Act registration: sample number, 0000 | एआरटी अधिनियम पंजीकरण: नमूना नंबर, 0000
law | Finding out or choosing the sex of a baby before birth is a crime in India. This clinic does not do it, and will not discuss it. | जन्म से पहले बच्चे का लिंग जानना या चुनना भारत में अपराध है। यह क्लिनिक यह नहीं करता, और इस पर बात नहीं करेगा।
concept | This is a concept. Dheer Fertility is not a real clinic. The people in the pictures are generated, prices and numbers are samples, nothing here is medical advice, and nothing you type is sent anywhere. | यह एक नमूना साइट है। धीर फ़र्टिलिटी असली क्लिनिक नहीं है। तस्वीरों के लोग बनाए हुए हैं, दाम और नंबर नमूने हैं, यहाँ कुछ भी डॉक्टरी सलाह नहीं है, और आपका लिखा कहीं नहीं भेजा जाता।
"""
out = {}
for l in W.strip().split("\n"):
    k, en, hi = [x.strip() for x in l.split(" | ")]
    assert k not in out, k
    out[k] = {"en": en, "hi": hi}
json.dump(out, open("src/data/words.json", "w", encoding="utf8"), ensure_ascii=False, indent=1); print(len(out), "phrases")
