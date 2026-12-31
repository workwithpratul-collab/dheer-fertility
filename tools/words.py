"""Every word of the site, English | Hindi. Run after a change: python3 tools/words.py
A doctor must approve every medical line before a real clinic uses this."""
import json
W = """
name | Dheer Fertility | धीर फ़र्टिलिटी
skip | Skip to the page | सीधे पेज पर जाएँ
menu | Menu | मेन्यू
close | Close | बंद करें
lang | हिन्दी | English
leave | Leave this page | यह पेज छोड़ें
leave.t | Opens a weather page instead and takes this one out of your Back button | इसकी जगह मौसम का पेज खुलेगा और पीछे जाने पर यह पेज नहीं दिखेगा
n.home | Start | शुरू
n.treat | Treatments | इलाज
n.team | Doctors | डॉक्टर
n.cost | All costs | सारे ख़र्च
n.visit | Your first visit | पहली मुलाक़ात
n.office | For the clinic | क्लिनिक के लिए
n.plain | The whole site as plain text | पूरी साइट सादे शब्दों में
concept | This is a concept. Dheer Fertility is not a real clinic. Doctors, prices and numbers are samples, nothing here is medical advice, and nothing you type is sent anywhere. | यह एक नमूना साइट है। धीर फ़र्टिलिटी असली क्लिनिक नहीं है। डॉक्टर, दाम और नंबर नमूने हैं, यहाँ कुछ भी डॉक्टरी सलाह नहीं है, और आपका लिखा कहीं नहीं भेजा जाता।
law | Finding out or choosing the sex of a baby before birth is a crime in India. This clinic does not do it, and will not discuss it. | जन्म से पहले बच्चे का लिंग जानना या चुनना भारत में अपराध है। यह क्लिनिक यह नहीं करता, और इस पर बात नहीं करेगा।
reg | ART Act registration: sample number, 0000 | एआरटी अधिनियम पंजीकरण: नमूना नंबर, 0000
k.h | What will it cost? | ख़र्च कितना होगा?
k.note | Sample prices for a concept. You get this page on paper, signed, before anything begins. | नमूना दाम। इलाज शुरू होने से पहले यह पन्ना आपको काग़ज़ पर, दस्तख़त के साथ मिलता है।
k.see | Every cost on one page | सारे ख़र्च एक पेज पर
i.base | Doctor, egg collection, lab and one transfer | डॉक्टर, अंडे निकालना, लैब और एक ट्रांसफ़र
i.meds | Injections and medicines | इंजेक्शन और दवाएँ
i.scans | Scans and blood tests | सोनोग्राफ़ी और ख़ून की जाँच
i.anaes | Anaesthetist and theatre | बेहोशी के डॉक्टर और ऑपरेशन थिएटर
i.icsi | ICSI, if sperm need help | आईसीएसआई, अगर शुक्राणु को मदद चाहिए
i.freeze | Freezing extra embryos, first year | बचे भ्रूण जमाना, पहला साल
i.fet | A later transfer of a frozen embryo | बाद में जमे भ्रूण का ट्रांसफ़र
to | {a} to {b} | {a} से {b}
some | Not everyone needs this | सबको ज़रूरी नहीं
m.h | Could our samples be mixed up? | क्या हमारे नमूने बदल सकते हैं?
m.p | Choose a mark that is yours. Then follow it through the lab. | अपना एक निशान चुनिए। फिर लैब में उसके साथ चलिए।
m.leaf | Leaf | पत्ती
m.moon | Moon | चाँद
m.boat | Boat | नाव
m.kite | Kite | पतंग
m.star | Star | तारा
m.drop | Drop | बूँद
m.sun | Sun | सूरज
m.bird | Bird | चिड़िया
l.tube | The tube | ट्यूब
l.tube.t | Your label goes on before the tube is used, and never afterwards. | लेबल ट्यूब इस्तेमाल होने से पहले लगता है, बाद में कभी नहीं।
l.dish | The dish | डिश
l.dish.t | Only one couple’s dish is ever open on the bench. | मेज़ पर एक समय में सिर्फ़ एक जोड़े की डिश खुलती है।
l.warm | The incubator | इनक्यूबेटर
l.warm.t | You get a chamber of your own. Nobody else’s door has to open for yours. | आपका अपना अलग ख़ाना होता है। आपके लिए किसी और का दरवाज़ा नहीं खुलता।
l.cold | The freezer | फ़्रीज़र
l.cold.t | The label is made for minus 196 degrees, so it cannot fall off or fade. | लेबल शून्य से 196 डिग्री नीचे के लिए बना है, इसलिए न गिरता है, न मिटता है।
l.bed | Back to you | वापस आप तक
l.bed.t | You read your own wristband aloud. It has to match before anything happens. | आप अपनी कलाई की पट्टी ख़ुद पढ़ती हैं। मिलान के बिना आगे कुछ नहीं होता।
l.two | Two people check it, and both sign | दो लोग जाँचते हैं, दोनों दस्तख़त करते हैं
l.of | {n} of 5 | 5 में से {n}
l.wrong | Bring a wrong tube near | ग़लत ट्यूब पास लाएँ
l.right | Take it away | उसे हटाएँ
l.stop | Everything stops | सब रुक जाता है
l.stop.t | The marks do not match. Nothing is opened until two people agree which one is right, and it is written down. | निशान नहीं मिलते। जब तक दो लोग सही ट्यूब पर सहमत न हों और लिखा न जाए, कुछ नहीं खुलता।
m.why | You are not odd for asking. In a study of 408 patients, 9 in 10 were worried about this. | यह पूछना अजीब नहीं है। 408 मरीज़ों के एक अध्ययन में 10 में से 9 को यही चिंता थी।
m.link | Read the study | अध्ययन पढ़ें
p.h | Who will find out? | किस-किस को पता चलेगा?
p.p | Only the people you tell. Choose what our messages say. | सिर्फ़ वे जिन्हें आप बताएँ। तय कीजिए कि हमारे संदेश क्या कहें।
p.open | Say who is calling | बताएँ कि कौन बोल रहा है
p.shut | Keep it private | निजी रखें
p.now | now | अभी
p.o.t | Dheer Fertility | धीर फ़र्टिलिटी
p.o.m | Your scan is tomorrow at 7:30 am. | आपकी सोनोग्राफ़ी कल सुबह 7:30 बजे है।
p.s.t | Reminder | याद दिलाना
p.s.m | Tomorrow, 7:30 am. | कल, सुबह 7:30 बजे।
p.1 | Your file is opened only by your doctor, your nurse and the lab. | आपकी फ़ाइल सिर्फ़ आपके डॉक्टर, नर्स और लैब खोलते हैं।
p.2 | If a relative rings, we do not say whether you are a patient. | कोई रिश्तेदार फ़ोन करे तो हम नहीं बताते कि आप यहाँ आते हैं या नहीं।
p.3 | Bills and envelopes carry a plain name, with no picture. | बिल और लिफ़ाफ़े पर सादा नाम होता है, कोई तस्वीर नहीं।
w.am | Morning, 9 to 12 | सुबह, 9 से 12
w.pm | Afternoon, 12 to 4 | दोपहर, 12 से 4
w.eve | Evening, 4 to 8 | शाम, 4 से 8
t.treat | Treatments | इलाज
r.p | IVF is not the first step for everyone. | आईवीएफ़ हर किसी के लिए पहला क़दम नहीं है।
r.1 | Timing and tablets | सही समय और गोलियाँ
r.1.t | Tablets help an egg to grow, and scans show the best days. Often tried first when the tubes are open and the semen test is normal. | गोलियाँ अंडा बनने में मदद करती हैं और सोनोग्राफ़ी सही दिन बताती है। नलियाँ खुली हों और वीर्य की जाँच ठीक हो, तो अक्सर पहले यही।
r.2 | IUI | आईयूआई
r.2.t | Washed sperm are placed in the womb on the right day. It takes a few minutes and you go home the same day. | सही दिन पर साफ़ किए शुक्राणु गर्भाशय में रखे जाते हैं। कुछ मिनट लगते हैं और उसी दिन घर जाते हैं।
r.3 | IVF | आईवीएफ़
r.3.t | Eggs are collected, they meet the sperm in the lab, and one embryo is placed back a few days later. | अंडे निकाले जाते हैं, लैब में शुक्राणु से मिलते हैं, और कुछ दिन बाद एक भ्रूण वापस रखा जाता है।
r.4 | ICSI | आईसीएसआई
r.4.t | One sperm is placed into each egg by hand. Used when sperm are few or slow, not for everyone. | हर अंडे में एक शुक्राणु हाथ से रखा जाता है। जब शुक्राणु कम या धीमे हों तब, सबके लिए नहीं।
r.5 | Freezing | जमाकर रखना
r.5.t | Eggs, sperm or embryos kept for later, for example before cancer treatment. | अंडे, शुक्राणु या भ्रूण बाद के लिए रखना, जैसे कैंसर के इलाज से पहले।
r.not | What we do not offer | जो हम नहीं करते
r.not.t | Extra tests and treatments with no good proof that they help. If you are offered one elsewhere, ask us and we will say what is known. | ऐसी अतिरिक्त जाँच और इलाज जिनसे फ़ायदे का पक्का सबूत नहीं। कहीं और कहा जाए तो हमसे पूछिए, हम बताएँगे क्या पता है।
t.team | Doctors | डॉक्टर
e.h | You see the same doctor every time | हर बार वही डॉक्टर मिलेंगे
e.1 | Fertility doctor | प्रजनन डॉक्टर
e.1.t | Plans your treatment, does your scans and your egg collection. | आपका इलाज तय करते हैं, सोनोग्राफ़ी और अंडे निकालना ख़ुद करते हैं।
e.2 | Head of the lab | लैब प्रमुख
e.2.t | Cares for your embryos, and rings you herself with the news from the lab. | आपके भ्रूण की देखभाल करती हैं और लैब की ख़बर ख़ुद फ़ोन पर देती हैं।
e.3 | Nurse | नर्स
e.3.t | Teaches you the injections, and answers the phone on Sundays too. | इंजेक्शन लगाना सिखाती हैं, और रविवार को भी फ़ोन उठाती हैं।
e.4 | Counsellor | काउंसलर
e.4.t | Somebody to talk to, for one of you or both, whether or not it is working. | बात करने के लिए कोई, एक के लिए या दोनों के लिए, इलाज सफल हो रहा हो या नहीं।
e.reg | Registration number: shown here | पंजीकरण नंबर: यहाँ दिखेगा
e.ask | What to ask any fertility doctor | किसी भी प्रजनन डॉक्टर से क्या पूछें
e.q1 | How many cycles did you do last year, and how many babies were born? | पिछले साल कितने चक्र किए, और कितने बच्चे हुए?
e.q2 | Who will do my egg collection? | मेरे अंडे कौन निकालेगा?
e.q3 | What would you do if it does not work? | सफल न हो तो आप क्या करेंगे?
t.cost | All costs | सारे ख़र्च
u.h | Every cost, before you begin | शुरू करने से पहले, हर ख़र्च
u.sum | Altogether | कुल
u.not | If it does not work | अगर सफल न हो
u.not.t | A second cycle costs the same as the first. If you have frozen embryos, you pay only for the later transfer. | दूसरा चक्र पहले जितना ही ख़र्च लेता है। जमे भ्रूण हों तो सिर्फ़ बाद के ट्रांसफ़र का ख़र्च लगता है।
u.stop | If you stop halfway | अगर बीच में रुकें
u.stop.t | You pay for what was done up to that day, and nothing more. | उस दिन तक जो हुआ उसका ही ख़र्च, और कुछ नहीं।
t.visit | Your first visit | पहली मुलाक़ात
v.h | An hour with the doctor, and nothing done to you | डॉक्टर के साथ एक घंटा, और उस दिन कोई इलाज नहीं
v.p | You talk, they listen, and you go home with a plan on paper. | आप बताते हैं, वे सुनते हैं, और आप काग़ज़ पर योजना लेकर घर जाते हैं।
v.1 | Before you come | आने से पहले
v.1.t | Bring any old reports, even from other clinics. Come together if you can. One of you alone is fine too. | पुरानी रिपोर्ट लाएँ, दूसरे क्लिनिक की भी। हो सके तो साथ आएँ। अकेले आना भी ठीक है।
v.2 | The first half hour | पहला आधा घंटा
v.2.t | Your story, at your pace. You may ask for a woman doctor or nurse in the room. | आपकी बात, आपकी गति से। आप कमरे में महिला डॉक्टर या नर्स माँग सकती हैं।
v.3 | The second half hour | दूसरा आधा घंटा
v.3.t | Which tests are missing, what they cost, and what each answer would change. | कौन सी जाँच बाक़ी है, कितने की है, और हर जवाब से क्या बदलेगा।
v.4 | Going home | घर जाते समय
v.4.t | The plan and the costs are on one sheet. Nobody asks you to decide that day. | योजना और ख़र्च एक पन्ने पर। उसी दिन फ़ैसला करने को कोई नहीं कहता।
t.plain | Plain text | सादे शब्द
x.h | Dheer Fertility, in plain text | धीर फ़र्टिलिटी, सादे शब्दों में
t.office | Question desk | सवालों की मेज़
z.h | Who can be reached now | अभी किससे बात हो सकती है
z.p | Questions stay closed until somebody opens them, so nobody reads one over your shoulder. | सवाल तब तक बंद रहते हैं जब तक कोई खोले नहीं, ताकि पीछे से कोई पढ़ न ले।
z.open | Open the question | सवाल खोलें
z.shut | Close it | बंद करें
z.now | Safe to call now | अभी फ़ोन करना सुरक्षित है
z.later | Do not call now. {w} | अभी फ़ोन न करें। {w}
z.any | WhatsApp, any time | व्हाट्सऐप, कभी भी
z.ago | {n} hours ago | {n} घंटे पहले
z.just | Just now | अभी-अभी
z.priv | Do not say who is calling | यह न बताएँ कि कौन बोल रहा है
z.state | Where it stands | कहाँ तक पहुँचा
z.new | Not answered | जवाब नहीं दिया
z.done | Answered | जवाब दिया
z.visit | Visit booked | मुलाक़ात तय
z.note | Sample questions, plus anything you sent from the first page. It all stays in this browser. | नमूना सवाल, और जो आपने पहले पेज से भेजा। सब इसी ब्राउज़र में रहता है।
z.clear | Clear what I sent | मेरा भेजा हटाएँ
z.id | Question {n} | सवाल {n}
s.1 | How long does one cycle take from start to finish? | एक चक्र शुरू से अंत तक कितने दिन का होता है?
s.2 | Can my husband give the sample at home? | क्या मेरे पति घर से नमूना दे सकते हैं?
s.3 | Do you have a payment plan? | क्या किस्तों में भुगतान हो सकता है?
s.4 | Is Sunday possible for a first visit? | क्या पहली मुलाक़ात रविवार को हो सकती है?
t.home | Dheer Fertility: IVF and fertility care in Raipur | धीर फ़र्टिलिटी: रायपुर में आईवीएफ़ और प्रजनन इलाज
d.home | Each of you picks what worries you, privately. You get one page of honest answers for both. A concept site in Hindi and English. | दोनों अपनी-अपनी चिंता चुपचाप चुनिए। दोनों के लिए सच्चे जवाबों का एक पेज बनेगा। हिन्दी और अंग्रेज़ी में नमूना साइट।
leave.s | Leave | छोड़ें
og.h | Six questions for the two of us | हम दोनों के लिए छह सवाल
og.p | Open it when you have a quiet minute. | जब थोड़ा शांत समय हो, तब खोलिए।
n.book | Book a visit | मुलाक़ात तय करें
tag | Concept site | नमूना साइट
h1 | IVF and fertility care in Raipur | रायपुर में आईवीएफ़ और प्रजनन इलाज
g.h | What worries you most? | आपको सबसे ज़्यादा क्या परेशान करता है?
g.p | Pick as many as you like. We never show who picked what. | जितनी चाहें चुनिए। किसने क्या चुना, हम कभी नहीं दिखाते।
g.see | See the answers | जवाब देखें
g.ask | Ask my partner too | साथी से भी पूछें
g.none | Pick at least one first. | पहले कम से कम एक चुनिए।
g2.h | What worries you? | आपको क्या परेशान करता है?
g2.p | Someone close to you has already answered. Pick yours, and you both get one page. We never show who picked what. | आपके किसी अपने ने जवाब दे दिया है। अब आप चुनिए, फिर दोनों के लिए एक पेज बनेगा। किसने क्या चुना, हम नहीं दिखाते।
g2.go | Put them together | दोनों को मिलाएँ
q.chance | Will it work? | क्या यह सफल होगा?
q.cost | What will it cost? | ख़र्च कितना होगा?
q.mix | Could our samples be mixed up? | क्या हमारे नमूने बदल सकते हैं?
q.us | Which of us has the problem? | कमी हम दोनों में से किसमें है?
q.days | How many days off work? | काम से कितनी छुट्टी?
q.know | Who will find out? | किस-किस को पता चलेगा?
b.chance | Chances | सफलता
b.cost | Cost | ख़र्च
b.mix | Mix-ups | नमूने
b.us | Which of us | किसमें कमी
b.days | Days off | छुट्टी
b.know | Privacy | गोपनीयता
b.sheet | First visit | पहली मुलाक़ात
y.chance | whether it will work | इलाज सफल होने
y.cost | the cost | ख़र्च
y.mix | a mix-up in the lab | लैब में नमूने बदलने
y.us | which of you has the problem | कमी किसमें है, इस बात
y.days | days off work | काम से छुट्टी
y.know | who will find out | लोगों को पता चलने
s.h | Send this to your partner | यह अपने साथी को भेजिए
s.p | The link opens the same six questions for them. When they have picked, they get one page for both of you and can send it back. | इस लिंक में उनके लिए वही छह सवाल खुलेंगे। उनके चुनने पर दोनों के लिए एक पेज बनेगा, जिसे वे आपको वापस भेज सकते हैं।
s.keep | Your picks travel inside the link, and we keep nothing. The page will not say which ones were yours. | आपके चुने सवाल लिंक के अंदर जाते हैं, हम कुछ नहीं रखते। पेज नहीं बताएगा कि कौन से आपके थे।
s.wa | Send on WhatsApp | व्हाट्सऐप पर भेजें
s.copy | Copy the link | लिंक कॉपी करें
s.done | Link copied | लिंक कॉपी हो गया
s.alone | Show me the answers now | मुझे अभी जवाब दिखाएँ
s.msg | Six questions for both of us. Pick yours: {u} | हम दोनों के लिए छह सवाल। अपने चुनिए: {u}
s.back | Our answers on one page: {u} | हम दोनों के जवाब एक पेज पर: {u}
j.h | For both of you | आप दोनों के लिए
j.both | You both worry about {a}. | आप दोनों को {a} की चिंता है।
j.one | One of you also worries about {a}. | आप में से एक को {a} की भी चिंता है।
j.only | Between you, you worry about {a}. | आप दोनों की चिंताएँ हैं: {a}।
j.go | Start with the first answer | पहले जवाब से शुरू करें
j.send | Send this page back | यह पेज वापस भेजें
next | Next: {q} | आगे: {q}
c.h | Will it work? | क्या यह सफल होगा?
c.p | Nobody can promise you that. For every 100 embryos placed in the womb, each marigold is a birth. | इसका वादा कोई नहीं कर सकता। गर्भाशय में रखे हर 100 भ्रूणों में, हर गेंदा एक जन्म है।
c.age | Age of the woman | महिला की उम्र
c.a34 | 18 to 34 | 18 से 34
c.a37 | 35 to 37 | 35 से 37
c.a39 | 38 to 39 | 38 से 39
c.a42 | 40 to 42 | 40 से 42
c.a44 | 43 to 44 | 43 से 44
c.out | {n} of 100 led to a birth | 100 में से {n} में बच्चे का जन्म हुआ
c.src | UK national figures for 2022, fresh transfers with the woman’s own eggs. Not this clinic’s results, and many couples have more than one transfer. | यूके के 2022 के राष्ट्रीय आँकड़े, महिला के अपने अंडों से ताज़ा ट्रांसफ़र। ये इस क्लिनिक के नतीजे नहीं हैं, और कई जोड़ों का एक से ज़्यादा ट्रांसफ़र होता है।
c.link | Source: HFEA, the UK regulator | स्रोत: एचएफ़ईए, यूके की नियामक संस्था
k.p | One IVF cycle, with the parts many quotes leave out. | आईवीएफ़ का एक चक्र, उन चीज़ों समेत जो कई अनुमानों में छूट जाती हैं।
k.all | Every couple pays for | हर जोड़े के लिए
k.some | Only if you need it. Tap to add. | सिर्फ़ ज़रूरत हो तो। जोड़ने के लिए टैप करें।
k.sum | One cycle | एक चक्र
f.h | Which of us has the problem? | कमी हम दोनों में से किसमें है?
f.p | It can be her, him, both, or never found. So you are both tested in the same week. | कमी महिला में, पुरुष में, दोनों में हो सकती है, या कभी पता न चले। इसलिए दोनों की जाँच एक ही हफ़्ते में होती है।
f.her | Her tests | महिला की जाँच
f.two | Both of you | दोनों की
f.him | His tests | पुरुष की जाँच
f.b1 | A talk with the doctor | डॉक्टर से बातचीत
f.b2 | Blood tests | ख़ून की जाँच
f.w1 | A scan | सोनोग्राफ़ी
f.w2 | A check that the tubes are open | नलियाँ खुली हैं या नहीं
f.m1 | A semen test | वीर्य की जाँच
f.m2 | The same test again, if the first is low | पहली कम आए तो वही जाँच फिर
f.fam | If your family asks, you can say: the doctor is testing us both. | परिवार पूछे तो कह सकते हैं: डॉक्टर हम दोनों की जाँच कर रहे हैं।
d.h | How many days off work? | काम से कितनी छुट्टी?
d.p | For most people: one whole day, one half day and a few early mornings. | ज़्यादातर लोगों के लिए: एक पूरा दिन, एक आधा दिन और कुछ सुबहें।
d.from | If it began on | अगर शुरुआत हो
d.tap | Tap a marked day to see what happens. | निशान वाले दिन पर टैप करके देखिए कि क्या होगा।
d.s.start | Start | शुरू
d.s.scan | Scan | जाँच
d.s.egg | Eggs | अंडे
d.s.move | Transfer | ट्रांसफ़र
d.s.test | Result | नतीजा
d.start | First scan and blood test, about 1 hour. | पहली सोनोग्राफ़ी और ख़ून की जाँच, क़रीब 1 घंटा।
d.scan | A scan, about 30 minutes, early in the morning. | सोनोग्राफ़ी, क़रीब 30 मिनट, सुबह जल्दी।
d.egg | Egg collection. Take the whole day off, both of you. | अंडे निकालना। दोनों पूरे दिन की छुट्टी लें।
d.move | The transfer, half a day. | ट्रांसफ़र, आधा दिन।
d.test | Blood test for the result, about 15 minutes. | नतीजे के लिए ख़ून की जाँच, क़रीब 15 मिनट।
d.note | A usual plan. The body decides the day of egg collection and transfer, so those happen on Sundays too. Other visits move from Sunday to Monday. | यह आम योजना है। अंडे निकालने और ट्रांसफ़र का दिन शरीर तय करता है, इसलिए वे रविवार को भी होते हैं। बाक़ी मुलाक़ातें रविवार से सोमवार हो जाती हैं।
o.h | Your first visit, on one sheet | पहली मुलाक़ात, एक पन्ने पर
o.p | For both of you. Save it, print it or send it. | आप दोनों के लिए। सहेजिए, छापिए या भेजिए।
o.bring | Bring with you | साथ लाएँ
o.b1 | Old reports and scans, even from other clinics | पुरानी रिपोर्ट और सोनोग्राफ़ी, दूसरे क्लिनिक की भी
o.b2 | A photo ID for each of you | दोनों का एक-एक फ़ोटो पहचान पत्र
o.b3 | The names of any medicines you take | जो दवाएँ लेते हैं उनके नाम
o.ask | Ask the doctor | डॉक्टर से पूछें
o.q.chance | How many couples like us had a baby here last year, out of how many? | पिछले साल हमारे जैसे कितने जोड़ों में से कितनों को यहाँ बच्चा हुआ?
o.q.cost | Which extra costs might we need, and when? | हमें कौन से अलग ख़र्च लग सकते हैं, और कब?
o.q.mix | Who checks our labels, and may we see it done? | हमारे लेबल कौन जाँचता है, क्या हम देख सकते हैं?
o.q.us | Can we both start our tests this week? | क्या हम दोनों की जाँच इसी हफ़्ते शुरू हो सकती है?
o.q.days | Which days must both of us come? | किन दिनों दोनों का आना ज़रूरी है?
o.q.know | What will your calls and messages say? | आपके फ़ोन और संदेश में क्या कहा जाएगा?
o.tests | Tests you may both be offered | दोनों को बताई जा सकने वाली जाँचें
o.cost | Sample cost of one cycle | एक चक्र का नमूना ख़र्च
o.law | The law on age | उम्र का क़ानून
o.law.t | In India, clinics may treat women over 21 and under 50, and men over 21 and under 55. | भारत में क्लिनिक 21 से ऊपर और 50 से कम उम्र की महिलाओं, और 21 से ऊपर और 55 से कम उम्र के पुरुषों का इलाज कर सकते हैं।
o.law.l | ART Act 2021, section 21 | एआरटी अधिनियम 2021, धारा 21
o.print | Save or print | सहेजें या छापें
o.wa | Send on WhatsApp | व्हाट्सऐप पर भेजें
a.h | Book a first visit | पहली मुलाक़ात तय करें
a.p | One hour with the doctor. You do not have to give your name. | डॉक्टर के साथ एक घंटा। नाम बताना ज़रूरी नहीं है।
a.day | Which day? | कौन सा दिन?
a.time | What time? | किस समय?
a.how | How should we confirm? | हम पक्का कैसे करें?
a.wa | WhatsApp message | व्हाट्सऐप संदेश
a.call | Phone call | फ़ोन कॉल
a.when | When is it safe to call? | फ़ोन करना कब सुरक्षित है?
a.num | Your mobile number | आपका मोबाइल नंबर
a.priv | If someone else picks up, we will not say who is calling. | कोई और फ़ोन उठाए तो हम नहीं बताएँगे कि कौन बोल रहा है।
a.q | A question first, if you like | चाहें तो पहले एक सवाल
a.send | Ask for this visit | यह मुलाक़ात माँगें
a.e.num | Please write a 10-digit mobile number. | कृपया 10 अंकों का मोबाइल नंबर लिखें।
a.ok | Your visit is asked for | मुलाक़ात का अनुरोध हो गया
a.ok.t | {d}, {w}. This is a concept, so it stays in this browser and nobody will contact you. In a real clinic a nurse would confirm the same day. | {d}, {w}। यह नमूना साइट है, इसलिए यह इसी ब्राउज़र में रहेगा और कोई संपर्क नहीं करेगा। असली क्लिनिक में नर्स उसी दिन पक्का करती।
a.see | See what the clinic sees | देखें क्लिनिक को क्या दिखता है
x.where | Sample contact details | नमूना संपर्क
x.addr | Sample address, Civil Lines, Raipur | नमूना पता, सिविल लाइन्स, रायपुर
x.tel | Sample phone: 00000 00000 | नमूना फ़ोन: 00000 00000
x.hours | Monday to Saturday, 9 am to 8 pm. Sunday for egg collection and transfers only. | सोमवार से शनिवार, सुबह 9 से रात 8। रविवार को सिर्फ़ अंडे निकालना और ट्रांसफ़र।
l.next | Next place | अगली जगह
l.first | From the start | शुरू से
r.h | We start with the simplest thing that could work | हम उस सबसे आसान इलाज से शुरू करते हैं जो काम कर सकता है
e.p | A real clinic’s doctors go here, with photos and registration numbers you can check. These places are empty on purpose. | यहाँ असली क्लिनिक के डॉक्टर होंगे, फ़ोटो और जाँचने लायक़ पंजीकरण नंबर के साथ। ये जगहें जानबूझकर ख़ाली हैं।
e.photo | Photo and name of the real person | असली व्यक्ति का फ़ोटो और नाम
u.p | Tick what your doctor has suggested and see the whole sum. | डॉक्टर ने जो कहा है उस पर निशान लगाइए और पूरा जोड़ देखिए।
v.fee | First visit: ₹800, a sample price | पहली मुलाक़ात: ₹800, नमूना दाम
z.at | Wants to come {d}, {w} | आना चाहते हैं: {d}, {w}
z.noq | No question written | कोई सवाल नहीं लिखा
"""
out = {}
for l in W.strip().split("\n"):
    k, en, hi = [x.strip() for x in l.split(" | ")]
    assert k not in out, k
    out[k] = {"en": en, "hi": hi}
json.dump(out, open("src/data/words.json", "w", encoding="utf8"), ensure_ascii=False, indent=1); print(len(out), "phrases")
