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
t.home | Dheer Fertility: IVF and fertility care in Raipur | धीर फ़र्टिलिटी: रायपुर में आईवीएफ़ और प्रजनन इलाज
d.home | Start with what worries you most. Honest chances, full costs, and how your samples are kept safe. A concept site in Hindi and English. | उस बात से शुरू करें जो सबसे ज़्यादा परेशान करती है। सच्ची संभावना, पूरा ख़र्च, और नमूनों की सुरक्षा। हिन्दी और अंग्रेज़ी में नमूना साइट।
h1 | IVF and fertility care in Raipur, explained honestly | रायपुर में आईवीएफ़ और प्रजनन इलाज, ईमानदारी से समझाया हुआ
h.go | What is worrying you most? | आपको सबसे ज़्यादा क्या परेशान कर रहा है?
o.h | Pick one, and we begin there | एक चुनिए, हम वहीं से शुरू करेंगे
q.chance | Will it work? | क्या यह सफल होगा?
q.cost | What will it really cost? | असल में ख़र्च कितना होगा?
q.mix | Could our samples be mixed up? | क्या हमारे नमूने बदल सकते हैं?
q.fault | Whose fault is it? | कमी किसमें है?
q.days | How many days off work? | काम से कितनी छुट्टी?
q.know | Who will know? | किस-किस को पता चलेगा?
next | Next: {q} | आगे: {q}
c.h | Will it work? | क्या यह सफल होगा?
c.p | Nobody can promise you that. Here is what happened to every 100 embryos that were transferred, by the age of the woman. | इसका वादा कोई नहीं कर सकता। देखिए, महिला की उम्र के हिसाब से 100 भ्रूण ट्रांसफ़र में क्या हुआ।
c.a34 | Age 18 to 34 | उम्र 18 से 34
c.all | All ages | सभी उम्र
c.a44 | Age 43 to 44 | उम्र 43 से 44
c.out | {n} of 100 led to a birth | 100 में से {n} में बच्चे का जन्म हुआ
c.src | National figures for the UK, 2024, using the woman’s own eggs. They are early figures and are not this clinic’s results. | यूके के राष्ट्रीय आँकड़े, 2024, महिला के अपने अंडों के साथ। ये शुरुआती आँकड़े हैं और इस क्लिनिक के नतीजे नहीं हैं।
c.link | Source: HFEA, the UK fertility regulator | स्रोत: एचएफ़ईए, यूके की प्रजनन नियामक संस्था
c.ask | Ask every clinic one thing: does your number count births, or only positive tests? Not every positive test ends in a birth. | हर क्लिनिक से एक बात पूछिए: आपका आँकड़ा जन्म गिनता है या सिर्फ़ पॉज़िटिव टेस्ट? हर पॉज़िटिव टेस्ट जन्म तक नहीं पहुँचता।
k.h | What will it really cost? | असल में ख़र्च कितना होगा?
k.p | This is the kind of quote most couples are shown first. | ज़्यादातर जोड़ों को पहले ऐसा ही अनुमान दिखाया जाता है।
k.title | One IVF cycle | आईवीएफ़ का एक चक्र
k.more | Show what is usually left out | जो अक्सर छूट जाता है, वह दिखाएँ
k.less | Back to the short quote | छोटा अनुमान फिर दिखाएँ
k.sum | With everything added | सब जोड़कर
k.sum0 | The quote says | अनुमान में लिखा है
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
l.next | Next place | अगली जगह
l.first | From the start | शुरू से
l.of | {n} of 5 | 5 में से {n}
l.wrong | Bring a wrong tube near | ग़लत ट्यूब पास लाएँ
l.right | Take it away | उसे हटाएँ
l.stop | Everything stops | सब रुक जाता है
l.stop.t | The marks do not match. Nothing is opened until two people agree which one is right, and it is written down. | निशान नहीं मिलते। जब तक दो लोग सही ट्यूब पर सहमत न हों और लिखा न जाए, कुछ नहीं खुलता।
m.why | You are not odd for asking. In a study of 408 patients, 9 in 10 were worried about this. | यह पूछना अजीब नहीं है। 408 मरीज़ों के एक अध्ययन में 10 में से 9 को यही चिंता थी।
m.link | Read the study | अध्ययन पढ़ें
f.h | Whose fault is it? | कमी किसमें है?
f.p | Nobody’s. The reason can be with her, with him, with both, or never found. So both of you are tested, in the same week. | किसी की नहीं। कारण महिला में, पुरुष में या दोनों में हो सकता है, और कभी-कभी पता ही नहीं चलता। इसलिए दोनों की जाँच होती है, एक ही हफ़्ते में।
f.her | Her tests | महिला की जाँच
f.him | His tests | पुरुष की जाँच
f.h1 | A talk with the doctor | डॉक्टर से बातचीत
f.h2 | Blood tests | ख़ून की जाँच
f.h3 | A scan | सोनोग्राफ़ी
f.h4 | A check that the tubes are open | नलियाँ खुली हैं या नहीं
f.m3 | A semen test | वीर्य की जाँच
f.m4 | The same test again, if the first is low | पहली कम आए तो वही जाँच फिर
f.fam | If your family asks, you may say: the doctor is testing us both. | परिवार पूछे तो कह सकते हैं: डॉक्टर हम दोनों की जाँच कर रहे हैं।
d.h | How many days off work? | काम से कितनी छुट्टी?
d.p | For most people: one whole day, one half day, and a few early mornings. | ज़्यादातर लोगों के लिए: एक पूरा दिन, एक आधा दिन, और कुछ सुबहें।
d.from | If it began on | अगर शुरुआत हो
d.scan | Scan, 30 minutes, early morning | सोनोग्राफ़ी, 30 मिनट, सुबह जल्दी
d.start | First scan and blood test, 1 hour | पहली सोनोग्राफ़ी और ख़ून की जाँच, 1 घंटा
d.egg | Egg collection, take the whole day | अंडे निकालना, पूरे दिन की छुट्टी
d.move | Transfer, half a day | ट्रांसफ़र, आधा दिन
d.test | Blood test for the result, 15 minutes | नतीजे के लिए ख़ून की जाँच, 15 मिनट
d.none | No visit | आना नहीं है
d.note | A usual plan. Your doctor sets the real dates from your scans, and they can move by a few days. | यह आम योजना है। असली तारीख़ें डॉक्टर आपकी जाँच देखकर तय करते हैं, और कुछ दिन आगे-पीछे हो सकती हैं।
d.sum | {n} visits in {w} weeks | {w} हफ़्तों में {n} बार आना
p.h | Who will know? | किस-किस को पता चलेगा?
p.p | Only the people you choose. Decide now how we may reach you. | सिर्फ़ वे, जिन्हें आप चुनें। तय कीजिए कि हम आपसे कैसे संपर्क करें।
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
a.h | Ask one question first | पहले एक सवाल पूछिए
a.p | You do not have to give your name. | नाम बताना ज़रूरी नहीं है।
a.q | Your question | आपका सवाल
a.ex | For example: we have tried for three years, what should we bring? | जैसे: हम तीन साल से कोशिश कर रहे हैं, साथ क्या लाएँ?
a.how | How should we answer? | हम जवाब कैसे दें?
a.wa | WhatsApp message | व्हाट्सऐप संदेश
a.call | Phone call | फ़ोन कॉल
a.when | When is it safe to call? | फ़ोन करना कब सुरक्षित है?
w.am | Morning, 9 to 12 | सुबह, 9 से 12
w.pm | Afternoon, 12 to 4 | दोपहर, 12 से 4
w.eve | Evening, 4 to 8 | शाम, 4 से 8
a.num | Your phone number | आपका फ़ोन नंबर
a.priv | We will not say who is calling if someone else picks up. | कोई और फ़ोन उठाए तो हम नहीं बताएँगे कि कौन बोल रहा है।
a.send | Send my question | सवाल भेजें
a.e.q | Please write your question. | कृपया अपना सवाल लिखें।
a.e.num | Please write a 10-digit mobile number. | कृपया 10 अंकों का मोबाइल नंबर लिखें।
a.ok | We have your question | आपका सवाल मिल गया
a.ok.t | This is a concept, so it stays in this browser and nobody will contact you. In a real clinic a nurse would answer the same day. | यह नमूना साइट है, इसलिए सवाल इसी ब्राउज़र में रहेगा और कोई संपर्क नहीं करेगा। असली क्लिनिक में नर्स उसी दिन जवाब देती।
a.see | See what the clinic sees | देखें क्लिनिक को क्या दिखता है
t.treat | Treatments | इलाज
r.h | We start with the simplest thing that could work | हम उस सबसे आसान इलाज से शुरू करते हैं जो काम कर सकता है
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
e.p | These are sample profiles. A real clinic shows real people, with registration numbers you can check. | ये नमूना परिचय हैं। असली क्लिनिक असली लोगों को दिखाता है, जाँचे जा सकने वाले पंजीकरण नंबर के साथ।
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
u.p | Tick what your doctor has suggested and see the whole sum. | डॉक्टर ने जो कहा है उस पर निशान लगाइए और पूरा जोड़ देखिए।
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
v.fee | First visit: ₹800, sample price | पहली मुलाक़ात: ₹800, नमूना दाम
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
"""
out = {}
for l in W.strip().split("\n"):
    k, en, hi = [x.strip() for x in l.split(" | ")]
    assert k not in out, k
    out[k] = {"en": en, "hi": hi}
json.dump(out, open("src/data/words.json", "w", encoding="utf8"), ensure_ascii=False, indent=1); print(len(out), "phrases")
