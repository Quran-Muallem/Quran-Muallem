# Quran Muallem 1.25.0 – Release Notes (versionCode 65)

Play Console → Release → „Versionshinweise“ (je Sprache max. 500 Zeichen). Block komplett einfügen.

**Hinweise:**
- Hifdh-Korrektur: `src/lib/hifdhCorrection.ts` (gemeinsam für `HandsFreeHifdhService.ts` und `SalatPrayerTracker.ts`): vergessenes Wort / übersprungene Āya (sofort), falsche Wörter / Stocken (nach 1 s, einstellbar 1–6 s) → immer die ganze Āya, danach Neubewertung ab dieser Āya ohne Begrenzung.
- رفيق الصلاة: auch die Fātiḥa wird begleitet; keine Einhilfe in Rukūʿ/Sujūd/Tashahhud und nach «Āmīn».
- Einstellung „Länge der Erinnerung“ entfernt; alte gespeicherte Verzögerungen werden einmalig auf 1 s gesetzt.
- Neu: `.github/workflows/ios-ipa.yml` + `docs/ios-ipa.md` (iOS-.ipa per GitHub Actions; unsigniert oder signiert über Secrets).
- Datenschutz geprüft: keine neuen Daten, Server oder Berechtigungen; Rechtstexte neu erzeugt (unverändert).

```
<en-US>
New in Quran Muallem 1.25:
• Hands-free review and Salat companion now check your memorisation: forgot a word or stalled inside a verse – the Sheikh recites the whole verse; skipped a verse or could not go on – he recites that verse.
• The Sheikh steps in after 1 second (adjustable), then listens again at once and helps again until the verse sits.
• In prayer, al-Fatihah is helped too – never in rukuʿ or sujud.
</en-US>

<de-DE>
Neu in Quran Muallem 1.25:
• Freies Wiederholen und Gebetsbegleiter prüfen jetzt dein Auswendiggelerntes: Wort vergessen oder in der Āya gestockt – der Scheich rezitiert die ganze Āya; Āya übersprungen oder kein Weiterkommen – er rezitiert diese Āya.
• Er greift nach 1 Sekunde ein (einstellbar), hört danach sofort wieder zu und hilft erneut, bis es sitzt.
• Im Gebet hilft er jetzt auch in der Fātiḥa – nie in Rukūʿ oder Sujūd.
</de-DE>

<ar>
جديد في معلم القرآن 1.25:
• المراجعة الحرة ورفيق الصلاة يتابعان حفظك الآن: إذا نسيت كلمة أو توقفت داخل الآية قرأ الشيخ الآية كاملة، وإذا تخطيت آية أو لم تستطع المتابعة قرأ تلك الآية.
• يتدخل الشيخ بعد ثانية واحدة (قابلة للتعديل)، ثم يستمع إليك فورًا ويساعدك من جديد حتى تتقنها.
• في الصلاة يساعدك أيضًا في الفاتحة، ولا يتدخل أبدًا في الركوع أو السجود.
</ar>

<fr-FR>
Nouveau dans Quran Muallem 1.25 :
• La révision mains libres et le compagnon de prière vérifient votre mémorisation : mot oublié ou arrêt dans un verset – le Cheikh récite tout le verset ; verset sauté ou blocage – il récite ce verset.
• Il intervient après 1 seconde (réglable), puis écoute aussitôt et aide de nouveau jusqu'à ce que ce soit acquis.
• Dans la prière, al-Fatiha est aussi aidée – jamais en rukuʿ ni en sujud.
</fr-FR>

<tr-TR>
Quran Muallem 1.25'te yeni:
• Serbest tekrar ve namaz yardımcısı artık ezberinizi takip ediyor: bir kelimeyi unutur ya da ayetin ortasında durursanız Şeyh ayetin tamamını okur; bir ayeti atlar ya da devam edemezseniz o ayeti okur.
• 1 saniye sonra (ayarlanabilir) devreye girer, ardından hemen yeniden dinler ve oturana kadar tekrar yardım eder.
• Namazda Fatiha'da da yardım eder – rükû ve secdede asla.
</tr-TR>

<ur>
معلم القرآن 1.25 میں نیا:
• آزاد دہرائی اور نماز کا ساتھی اب آپ کے حفظ کو جانچتے ہیں: کوئی لفظ بھول جائیں یا آیت میں رک جائیں تو شیخ پوری آیت پڑھتے ہیں؛ آیت چھوٹ جائے یا آگے نہ بڑھ سکیں تو وہی آیت پڑھتے ہیں۔
• شیخ 1 سیکنڈ بعد (قابلِ تبدیل) مدد کرتے ہیں، پھر فوراً سنتے ہیں اور پکا ہونے تک دوبارہ مدد کرتے ہیں۔
• نماز میں فاتحہ میں بھی مدد – رکوع یا سجدے میں کبھی نہیں۔
</ur>

<id>
Baru di Quran Muallem 1.25:
• Murajaah bebas dan pendamping salat kini memeriksa hafalan Anda: lupa satu kata atau berhenti di tengah ayat – Syekh membaca seluruh ayat; melompati ayat atau tidak bisa lanjut – ia membaca ayat itu.
• Syekh membantu setelah 1 detik (dapat diatur), lalu langsung mendengarkan lagi dan membantu lagi sampai hafal.
• Dalam salat, al-Fatihah juga dibantu – tidak pernah saat rukuk atau sujud.
</id>

<ms>
Baharu dalam Quran Muallem 1.25:
• Ulang kaji bebas dan peneman solat kini menyemak hafazan anda: terlupa perkataan atau terhenti dalam ayat – Syeikh membaca seluruh ayat; terlangkau ayat atau tidak dapat meneruskan – dia membaca ayat itu.
• Syeikh membantu selepas 1 saat (boleh dilaraskan), kemudian terus mendengar semula dan membantu lagi sehingga mantap.
• Dalam solat, al-Fatihah juga dibantu – tidak sekali-kali semasa rukuk atau sujud.
</ms>

<es-ES>
Novedades de Quran Muallem 1.25:
• El repaso manos libres y el compañero de oración revisan tu memorización: si olvidas una palabra o te detienes en una aleya, el Sheij recita la aleya completa; si saltas una aleya o no puedes seguir, recita esa aleya.
• Interviene tras 1 segundo (ajustable), vuelve a escuchar al instante y ayuda de nuevo hasta que lo domines.
• En la oración también ayuda en al-Fátiha, nunca en el rukuʿ ni en el suyud.
</es-ES>

<ru-RU>
Новое в Quran Muallem 1.25:
• Свободное повторение и помощник в намазе теперь проверяют заученное: забыли слово или остановились в аяте – шейх читает весь аят; пропустили аят или не можете продолжить – он читает этот аят.
• Помощь через 1 секунду (настраивается), затем сразу снова слушает и помогает, пока не закрепится.
• В намазе помогает и в аль-Фатихе – никогда в руку или суджуде.
</ru-RU>

<bn-BD>
কুরআন মুয়াল্লিম 1.25-এ নতুন:
• ফ্রি রিভিউ ও নামাজের সঙ্গী এখন আপনার হিফজ যাচাই করে: কোনো শব্দ ভুলে গেলে বা আয়াতের মাঝে থেমে গেলে শাইখ পুরো আয়াত পড়েন; আয়াত বাদ পড়লে বা এগোতে না পারলে সেই আয়াত পড়েন।
• ১ সেকেন্ড পরে (পরিবর্তনযোগ্য) সাহায্য করেন, তারপর সঙ্গে সঙ্গে আবার শোনেন এবং ঠিক না হওয়া পর্যন্ত সাহায্য করেন।
• নামাজে ফাতিহাতেও সাহায্য – রুকু বা সিজদায় কখনো নয়।
</bn-BD>

<sq>
E re në Quran Muallem 1.25:
• Përsëritja e lirë dhe shoqëruesi i namazit tani kontrollojnë memorizimin: harrove një fjalë ose u ndale në ajet – Shejhu lexon gjithë ajetin; kapërceve një ajet ose nuk vazhdove dot – ai lexon atë ajet.
• Ndërhyn pas 1 sekonde (e rregullueshme), pastaj dëgjon menjëherë dhe ndihmon përsëri derisa të ngulitet.
• Në namaz ndihmon edhe në el-Fatiha – kurrë në ruku apo sexhde.
</sq>
```

Bosnisch (Website / Social Media):

```
Novo u Quran Muallem 1.25:
• Slobodno ponavljanje i pratilac namaza sada provjeravaju vaše znanje napamet: zaboravljena riječ ili zastoj u ajetu – šejh uči cijeli ajet; preskočen ajet ili ne možete dalje – uči taj ajet.
• Pomaže nakon 1 sekunde (podesivo), zatim odmah ponovo sluša i pomaže dok ne zapamtite.
• U namazu pomaže i u el-Fatihi – nikad na ruku'u ili sedždi.
```
