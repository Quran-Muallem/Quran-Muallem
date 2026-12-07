# Quran Muallem 1.25.1 – Release Notes (versionCode 66)

Play Console → Release → „Versionshinweise“ (je Sprache max. 500 Zeichen). Block komplett einfügen.

**Hinweise:**
- „Neu starten“ (Mushaf + Rezitieren): `store.clearVerses(...)` löscht die Wortfarben aller Verse der Seite / des Abschnitts endgültig (auch in IndexedDB). Vorher wurden sie nur ausgeblendet und kamen über `mergeLive` beim nächsten Rezitieren bzw. nach Seitenwechsel zurück. Auswendig-Verse sind danach wieder verdeckt; Cursor, Timer, Genauigkeit zurückgesetzt.
- Live-Fehler: immer `instantLiveMistakes` – ein Wort wird rot/orange, sobald der Cursor daran vorbei ist (nicht erst am Āya-Ende). Das Erkennungsfenster am Anfang („Sure wird erkannt …“) hält Rot weiterhin kurz zurück.
- `instantCorrection` (Unterbrechung + Vorsprechen durch den Scheich) ist jetzt standardmäßig `false`; Schalter unter Einstellungen → Rezitation. Gespeicherte Nutzerwahl bleibt erhalten.
- Datenschutz geprüft: keine neuen Daten, Server oder Berechtigungen; Rechtstexte neu erzeugt (unverändert).

```
<en-US>
New in Quran Muallem 1.25.1:
• "Start over" now really starts fresh: all red and orange marks on the page are cleared, memorised verses are hidden again, and timer and accuracy reset.
• Mistakes turn red right away while you recite – no waiting for the end of the verse.
• The Sheikh's immediate correction is now off by default. Turn it on in Settings → Recitation.
</en-US>

<de-DE>
Neu in Quran Muallem 1.25.1:
• „Neu starten“ beginnt jetzt wirklich von vorn: alle roten und orangen Markierungen der Seite verschwinden, Auswendig-Verse werden wieder verdeckt, Timer und Genauigkeit starten neu.
• Fehler werden sofort beim Rezitieren rot – ohne auf das Ende der Āya zu warten.
• Die Sofortkorrektur durch den Scheich ist jetzt standardmäßig aus. Einschalten unter Einstellungen → Rezitation.
</de-DE>

<ar>
جديد في معلم القرآن 1.25.1:
• زر «ابدأ من جديد» يبدأ الآن فعلًا من البداية: تُمسح كل العلامات الحمراء والبرتقالية في الصفحة، وتُخفى آيات الحفظ من جديد، ويُعاد ضبط المؤقت والدقة.
• تظهر الأخطاء باللون الأحمر فورًا أثناء التلاوة دون انتظار نهاية الآية.
• تصحيح الشيخ الفوري أصبح مُطفأً افتراضيًا، ويمكن تشغيله من الإعدادات ← التلاوة.
</ar>

<fr-FR>
Nouveau dans Quran Muallem 1.25.1 :
• « Recommencer » repart vraiment de zéro : toutes les marques rouges et orange de la page disparaissent, les versets mémorisés sont de nouveau masqués, chrono et précision sont remis à zéro.
• Les erreurs deviennent rouges aussitôt pendant la récitation, sans attendre la fin du verset.
• La correction immédiate du Cheikh est désormais désactivée par défaut (Réglages → Récitation).
</fr-FR>

<tr-TR>
Quran Muallem 1.25.1'de yeni:
• "Yeniden başla" artık gerçekten sıfırdan başlıyor: sayfadaki tüm kırmızı ve turuncu işaretler silinir, ezber ayetleri yeniden gizlenir, süre ve doğruluk sıfırlanır.
• Hatalar okurken hemen kırmızı olur – ayetin sonu beklenmez.
• Şeyh'in anında düzeltmesi artık varsayılan olarak kapalı. Ayarlar → Tilavet'ten açabilirsiniz.
</tr-TR>

<ur>
معلم القرآن 1.25.1 میں نیا:
• «دوبارہ شروع کریں» اب واقعی نئے سرے سے شروع کرتا ہے: صفحے کے تمام سرخ اور نارنجی نشان مٹ جاتے ہیں، حفظ کی آیات پھر سے چھپ جاتی ہیں، ٹائمر اور درستگی دوبارہ صفر۔
• تلاوت کے دوران غلطیاں فوراً سرخ ہو جاتی ہیں – آیت کے آخر کا انتظار نہیں۔
• شیخ کی فوری تصحیح اب پہلے سے بند ہے۔ ترتیبات ← تلاوت میں آن کریں۔
</ur>

<id>
Baru di Quran Muallem 1.25.1:
• "Mulai ulang" kini benar-benar mulai dari awal: semua tanda merah dan oranye di halaman dihapus, ayat hafalan disembunyikan lagi, waktu dan akurasi diatur ulang.
• Kesalahan langsung berwarna merah saat membaca – tanpa menunggu akhir ayat.
• Koreksi langsung Syekh kini mati secara bawaan. Aktifkan di Pengaturan → Tilawah.
</id>

<ms>
Baharu dalam Quran Muallem 1.25.1:
• "Mula semula" kini benar-benar bermula dari awal: semua tanda merah dan oren pada halaman dipadam, ayat hafazan disembunyikan semula, masa dan ketepatan ditetapkan semula.
• Kesilapan terus menjadi merah semasa membaca – tanpa menunggu hujung ayat.
• Pembetulan segera Syeikh kini dimatikan secara lalai. Hidupkan di Tetapan → Bacaan.
</ms>

<es-ES>
Novedades en Quran Muallem 1.25.1:
• «Empezar de nuevo» ahora empieza de verdad desde cero: se borran todas las marcas rojas y naranjas de la página, los versículos memorizados se ocultan otra vez y se reinician tiempo y precisión.
• Los errores se ponen en rojo al instante mientras recitas, sin esperar al final de la aleya.
• La corrección inmediata del Jeque ahora está desactivada por defecto (Ajustes → Recitación).
</es-ES>

<ru-RU>
Новое в Quran Muallem 1.25.1:
• «Начать заново» теперь действительно начинает с чистого листа: все красные и оранжевые отметки на странице удаляются, выученные аяты снова скрыты, таймер и точность сбрасываются.
• Ошибки краснеют сразу во время чтения – без ожидания конца аята.
• Мгновенная поправка шейха теперь по умолчанию выключена. Включить: Настройки → Чтение.
</ru-RU>

<bn-BD>
Quran Muallem 1.25.1-এ নতুন:
• "আবার শুরু করুন" এখন সত্যিই নতুন করে শুরু করে: পৃষ্ঠার সব লাল ও কমলা চিহ্ন মুছে যায়, মুখস্থের আয়াত আবার লুকানো হয়, সময় ও নির্ভুলতা নতুন করে শুরু হয়।
• তিলাওয়াতের সময় ভুল সঙ্গে সঙ্গে লাল হয় – আয়াতের শেষ পর্যন্ত অপেক্ষা নেই।
• শায়খের তাৎক্ষণিক সংশোধন এখন ডিফল্টভাবে বন্ধ। সেটিংস → তিলাওয়াতে চালু করুন।
</bn-BD>

<sq>
E re në Quran Muallem 1.25.1:
• "Rifillo" tani nis vërtet nga e para: fshihen të gjitha shenjat e kuqe dhe portokalli të faqes, ajetet e memorizuara fshihen sërish, koha dhe saktësia rinisen.
• Gabimet bëhen të kuqe menjëherë gjatë leximit – pa pritur fundin e ajetit.
• Korrigjimi i menjëhershëm i Shejhut tani është i fikur si parazgjedhje. Aktivizoje te Cilësimet → Leximi.
</sq>
```

Bosnisch (Website / Social Media):

```
Novo u Quran Muallem 1.25.1:
• "Počni ponovo" sada zaista počinje ispočetka: brišu se sve crvene i narandžaste oznake na stranici, ajeti napamet ponovo su skriveni, vrijeme i tačnost se resetuju.
• Greške odmah postaju crvene dok učite – bez čekanja kraja ajeta.
• Šejhova trenutna ispravka je sada podrazumijevano isključena. Uključite je u Postavke → Učenje.
```
