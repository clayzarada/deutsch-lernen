// Turkish translations of the app's English text. See static/js/i18n.js for how keys work:

// a key is the English text of one piece of text on screen; "{}" matches anything, {1}, {2} put it back.

// German words (case names, planet names, "Hallo!", "Richtig!") are left as they are on purpose.

const KINDS = {

  'Text message': 'Kısa mesaj (SMS)',

  'Informal email': 'Gayriresmî e-posta', 'Short formal message': 'Kısa resmî mesaj', 'Forum post': 'Forum gönderisi',

  'Formal letter': 'Resmî mektup', 'Argumentative essay': 'Tartışmacı deneme', 'Opinion piece': 'Görüş yazısı',

};

const kindEntries = {};

for (const [en, tr] of Object.entries(KINDS)) {

  kindEntries[en] = tr;

  kindEntries[`{} ${en}`] = `{1} ${tr}`;

  kindEntries[`{} ${en} · {} min in the exam`] = `{1} ${tr} · sınavda {2} dk`;

  kindEntries[`{} · {} · ${en}`] = `{1} · {2} · ${tr}`;

  kindEntries[`${en} · about {} words`] = `${tr} · yaklaşık {1} kelime`;  // the task list

}



export default {

  ...kindEntries,



  // ---------- Grammar: Verbs course (Alexander's march) ----------

  'Grammar': 'Dilbilgisi',

  "I don't know": 'Bilmiyorum',

  'for the next one. This comes back soon.': 'ile sonrakine geçin. Bu yakında tekrar gelecek.',

  'fast': 'hızlı',

  'Word order': 'Kelime sırası',

  'Put the words in order': 'Kelimeleri doğru sıraya koyun',

  'Rules': 'Kurallar',

  'All rules': 'Bütün kurallar',

  'Your weakest rules come up most': 'En zayıf kurallarınız daha sık gelir',

  'place a word': 'kelime yerleştir',

  'place a word ·': 'kelime yerleştir ·',

  'take it back ·': 'geri al ·',

  'take it back': 'geri al',

  'Next': 'Sonraki',

  '{} mixed questions. Get {} right to unlock the next region.': '{1} karışık soru. Sonraki bölgeyi açmak için {2} doğru gerekir.',

  'to test out and unlock the next region.': 'geçip kendinizi test edin ve sonraki bölgeyi açın.',

  'Add a Claude API key in Settings to get freshly written texts.': 'Yeni yazılmış metinler için Ayarlar\'a bir Claude API anahtarı ekleyin.',

  'Open the Verbs map': 'Fiiller haritasını aç',

  'Verbs · {} of {} regions': 'Fiiller · {2} bölgeden {1} tanesi',

  'None of these can be drilled in the grammar trainers': 'Bunların hiçbiri dilbilgisi alıştırmalarında çalışılamaz',

  'Free drills from the grammar trainers, no AI needed': 'Dilbilgisi alıştırmalarından ücretsiz çalışmalar, yapay zekâ gerekmez',

  '{} of these mistakes are about cases, endings or verb forms.': 'Bu hatalardan {1} tanesi hâller, ekler veya fiil biçimleriyle ilgili.',

  '{} of these mistake is about cases, endings or verb forms.': 'Bu hatalardan {1} tanesi hâller, ekler veya fiil biçimleriyle ilgili.',

  'Drill them for free in the grammar trainers. Each one is marked learned once you get it right on {} separate days.': 'Dilbilgisi alıştırmalarında ücretsiz çalışın. Her biri {1} ayrı günde doğru yaptığınızda öğrenildi olarak işaretlenir.',

  'Verbs: forms': 'Fiiller: biçimler',

  'Verbs: sentences': 'Fiiller: cümleler',

  'Verbs: perfekt': 'Fiiller: Perfekt',

  'Verbs: strong verbs': 'Fiiller: güçlü fiiller',

  'Verbs': 'Fiiller',

  'Mission: master the verbs': 'Görev: fiillerde ustalaş',

  'Tenses': 'Zamanlar',

  'Keep at least one tense on': 'En az bir zamanı açık bırakın',

  'Strong verbs by pattern': 'Kalıba göre güçlü fiiller',

  'Type the verb form': 'Fiil biçimini yazın',

  'Type the missing verb form': 'Eksik fiil biçimini yazın',

  'Type the modal verb': 'Modal fiili yazın',

  'Type the Partizip II': 'Partizip II\'yi yazın',

  'Type the Präteritum and the Perfekt': 'Präteritum ve Perfekt biçimini yazın',

  'The march is complete! Every region is yours.': 'Sefer tamamlandı! Bütün bölgeler sizin.',

  'March in': 'Sefere çık',

  'Visit Babylon': "Babil'i ziyaret et",

  'Region complete': 'Bölge tamamlandı',

  'unlock the next region': 'sonraki bölgeyi açın',

  'That was the last stop. The whole road from Macedon to the Indus is yours. Wunderbar!': "Bu son duraktı. Makedonya'dan İndus'a kadar bütün yol sizin. Wunderbar!",

  'The road to {} is open. Next up: {}.': '{1} yolu açıldı. Sıradaki: {2}.',

  'March on to the next region': 'Sonraki bölgeye ilerle',

  'Back to the region': 'Bölgeye dön',

  'Claude writes a new one for this region. Uses a little API credit.': 'Claude bu bölge için yenisini yazar. Biraz API kredisi kullanır.',

  'Claude writes a new one for this planet. Uses a little API credit.': 'Claude bu gezegen için yenisini yazar. Biraz API kredisi kullanır.',

  "Map of Alexander's march": "İskender'in seferinin haritası",

  'Next stop: {}, {}': 'Sıradaki durak: {1}, {2}',

  'HELLAS': 'HELLAS',



  // ---------- Declensions > Free practice > Tables > Match the case ----------

  'Match the case': 'Hâli eşleştir',

  'Tap a word, then the case it always takes. Keys 1-{} work too.': 'Bir kelimeye, sonra her zaman aldığı hâle dokunun. 1-{1} tuşları da çalışır.',

  'Both': 'İkisi de',

  'Prepositions': 'Edatlar',

  'Verbs': 'Fiiller',

  'Two-way': 'İki yönlü',

  'All sorted. Check your answers.': 'Hepsi yerleştirildi. Cevaplarınızı kontrol edin.',

  '{} of {} sorted': '{2} kelimeden {1} tanesi yerleştirildi',

  'New round': 'Yeni tur',

  '{} of {} words right': '{2} kelimeden {1} doğru',

  'Tap to take it back': 'Geri almak için dokunun',

  '→ Two-way.': '→ İki yönlü.',

  'Loading...': 'Yükleniyor...',

  'Fill in each gap. Gray words in the boxes are hints; small boxes want just an ending.':

    'Her boşluğu doldurun. Kutulardaki gri kelimeler ipucudur; küçük kutulara yalnızca ek yazılır.',



  // ---------- update notice ----------

  'Version {} is available': '{1} sürümü çıktı',

  'Version {} is available.': '{1} sürümü çıktı.',

  'You have {}. Your progress, cards and keys are kept when you update.': 'Sizdeki sürüm: {1}. Güncellediğinizde ilerlemeniz, kartlarınız ve anahtarlarınız korunur.',

  "What's new": 'Yenilikler',

  'Download update': 'Güncellemeyi indir',

  'Update now': 'Şimdi güncelle',

  'Downloading... {}%': 'İndiriliyor... %{1}',

  'Unpacking...': 'Açılıyor...',

  'Updating...': 'Güncelleniyor...',

  'Installing new components...': 'Yeni bileşenler kuruluyor...',

  'Restarting... the app opens again in a few seconds.': 'Yeniden başlatılıyor... uygulama birkaç saniye içinde tekrar açılacak.',

  'Updating to {}': '{1} sürümüne güncelleniyor',

  'The app closes and opens again by itself in a few seconds.': 'Uygulama kapanıp birkaç saniye içinde kendiliğinden tekrar açılacak.',

  'Version {} is ready. The app restarts to finish.': '{1} sürümü hazır. Bitirmek için uygulama yeniden başlıyor.',

  'Updated to {}. Close the app window and open it again to finish.': '{1} sürümüne güncellendi. Bitirmek için uygulama penceresini kapatıp tekrar açın.',

  "There's no newer version to install.": 'Kurulacak daha yeni bir sürüm yok.',

  "This copy can't update itself. Download the new version instead.": 'Bu kopya kendini güncelleyemiyor. Bunun yerine yeni sürümü indirin.',

  "The update couldn't be downloaded ({}). Try again later, or download it from the website.": 'Güncelleme indirilemedi ({1}). Daha sonra tekrar deneyin ya da web sitesinden indirin.',

  "The update couldn't be installed: {}": 'Güncelleme kurulamadı: {1}',

  'Later': 'Sonra',

  'Check for updates': 'Güncellemeleri denetle',

  "Couldn't reach the update server. Check your internet connection.": 'Güncelleme sunucusuna ulaşılamadı. İnternet bağlantınızı kontrol edin.',

  'You have the newest version ({}).': 'En yeni sürüm sizde ({1}).',



  // ---------- credits ----------

  'About': 'Hakkında',

  'Made by': 'Yapımcı:',

  'by {}': 'Yapımcı: {1}',

  '© {} {}. All rights reserved.': '© {1} {2}. Tüm hakları saklıdır.',

  'Personal, non-commercial use only. Copying, changing, redistributing or selling the app requires written permission.':

    'Yalnızca kişisel, ticari olmayan kullanım içindir. Uygulamayı kopyalamak, değiştirmek, dağıtmak veya satmak yazılı izin gerektirir.',



  // ---------- added after the first screen-by-screen check ----------

  '{} Up next: {}.': '{1} Sıradaki: {2}.',

  '{} of {} steps': '{2} adımdan {1} tanesi',

  '{} mixed questions. Get {} right to unlock the next planet.': '{1} karışık soru. Sonraki gezegeni açmak için {2} doğru gerekir.',

  '{} mixed questions. Get {} right to pass.': '{1} karışık soru. Geçmek için {2} doğru gerekir.',

  'Flip through {} key rules.': '{1} temel kurala göz atın.',

  'Already know this? Go straight to the': 'Bunu zaten biliyor musunuz? Doğrudan',

  'checkpoint': 'kontrol noktasına',

  'to test out and unlock the next planet.': 'geçip kendinizi test edin ve sonraki gezegeni açın.',

  'Pass mark: {}': 'Geçme sınırı: {1}',

  'You need {} to pass.': 'Geçmek için {1} gerekiyor.',

  'Type just the ending, like -en.': 'Yalnızca eki yazın, ör. -en.',

  'Declensions: articles': 'Çekimler: artikeller',

  'Declensions: adjective endings': 'Çekimler: sıfat ekleri',

  'Declensions: pronouns': 'Çekimler: zamirler',

  'Declensions: case triggers': 'Çekimler: hâli belirleyenler',

  'Declensions: nouns': 'Çekimler: isimler',

  'Declensions: combinations': 'Çekimler: birleşimler',

  'Minutes': 'Dakika',

  'Accuracy': 'Doğruluk',

  'Cards reviewed': 'Tekrar edilen kart',

  'Study days': 'Çalışma günü',

  '{} min': '{1} dk',

  '{}: {} min': '{1}: {2} dk',

  '{} of 7': '7 günün {1} günü',

  '{} day streak ·': '{1} günlük seri ·',

  '{} days streak ·': '{1} günlük seri ·',

  'Declensions: {} of {} planets, now on {} · bars show the last 8 weeks': 'Çekimler: {2} gezegenden {1} tanesi, şu an {3} · çubuklar son 8 haftayı gösterir',

  "Hallo! I'm your study coach. I can see your reading, practice results and flashcards, so ask me anything. For a full session plan, press": 'Hallo! Ben çalışma koçunuzum. Okumalarınızı, alıştırma sonuçlarınızı ve kartlarınızı görebiliyorum; bana her şeyi sorabilirsiniz. Tam bir oturum planı için şuna basın:',

  'Next stop: {}': 'Sıradaki durak: {1}',

  'Land here': 'İniş yap',

  'Continue': 'Devam et',

  'Visit home': 'Ana gezegene git',

  '{} (locked)': '{1} (kilitli)',

  'next: {}': 'sıradaki: {1}',

  'less': 'az',

  'e.g. ordering food': 'ör. yemek siparişi',

  'My own topic': 'Kendi konum',

  'Write about anything': 'İstediğiniz her şey hakkında yazın',

  'Your writing': 'Yazılarınız',

  'Free writing': 'Serbest yazma',

  'words of about {}': 'kelime (hedef yaklaşık {1})',

  'Your draft is saved as you type.': 'Taslağınız siz yazdıkça kaydedilir.',

  'Check my writing': 'Yazımı kontrol et',

  'of': '/',

  'Free courses A1-C1 from Deutsche Welle, including the Nicos Weg video series.': "Deutsche Welle'den A1-C1 ücretsiz kurslar, Nicos Weg video dizisi dahil.",

  'Clear grammar explanations with exercises.': 'Alıştırmalı, açık dilbilgisi anlatımları.',

  'Street interviews with German + English subtitles. Good for listening at A2-B2.': 'Almanca + İngilizce altyazılı sokak röportajları. A2-B2 dinleme için iyi.',

  'Daily backup · {} MB': 'Günlük yedek · {1} MB',

  'Made by hand · {} MB': 'Elle yapıldı · {1} MB',

  'Before a restore · {} MB': 'Geri yüklemeden önce · {1} MB',



  // ---------- navigation ----------

  'Today': 'Bugün',

  'Coach': 'Koç',

  'Read': 'Okuma',

  'Library': 'Kitaplık',

  'Reader': 'Okuyucu',

  'Practice': 'Alıştırmalar',

  'Declensions': 'Çekimler',

  'Writing': 'Yazma',

  'Flashcards': 'Kartlar',

  'Listening': 'Dinleme',

  'Mistakes': 'Hatalar',

  'More': 'Diğer',

  'Resources': 'Kaynaklar',

  'Settings': 'Ayarlar',

  'AI ready': 'Yapay zekâ hazır',

  'Add API key': 'API anahtarı ekle',

  'App version': 'Uygulama sürümü',

  'Switch day / night mode': 'Gündüz / gece modunu değiştir',

  'Switch to day mode': 'Gündüz moduna geç',

  'Switch to night mode': 'Gece moduna geç',

  '{} day streak': '{1} günlük seri',

  '{} days streak': '{1} günlük seri',

  'day streak': 'günlük seri',

  'days streak': 'günlük seri',



  // ---------- common ----------

  'Save': 'Kaydet',

  'Saved': 'Kaydedildi',

  'Saving': 'Kaydediliyor',

  'Cancel': 'İptal',

  'Close': 'Kapat',

  'Delete': 'Sil',

  'Edit': 'Düzenle',

  'Remove': 'Kaldır',

  'Rename': 'Yeniden adlandır',

  'Add': 'Ekle',

  'Back': 'Geri',

  'Start': 'Başla',

  'Skip': 'Atla',

  'Done': 'Bitti',

  'Undo': 'Geri al',

  'Copy': 'Kopyala',

  'Copied': 'Kopyalandı',
  "Couldn't copy. Select the text and copy it yourself.": 'Kopyalanamadı. Metni seçip kendiniz kopyalayın.',
  '⌥U then U': '⌥U, sonra U',

  'Clear': 'Temizle',

  'Send': 'Gönder',

  'Import': 'İçe aktar',

  'Imported': 'İçe aktarıldı',

  'Restore': 'Geri yükle',

  'OK': 'Tamam',

  'Got it': 'Anladım',

  'Try again': 'Tekrar dene',

  'Go again': 'Bir daha',

  'Check': 'Kontrol et',

  'Checking...': 'Kontrol ediliyor...',

  'Untitled': 'Adsız',

  'New': 'Yeni',

  'Title': 'Başlık',

  'Title (optional)': 'Başlık (isteğe bağlı)',

  'Chapter': 'Bölüm',

  'Chapters': 'Bölümler',

  'Book': 'Kitap',

  'Topics': 'Konular',

  'All topics': 'Tüm konular',

  'Nothing here yet.': 'Henüz burada bir şey yok.',

  'Get started': 'Başlayın',

  'Space': 'Boşluk',

  'Enter': 'Enter',

  'Uploading...': 'Yükleniyor...',

  'Adding...': 'Ekleniyor...',

  'Writing...': 'Yazılıyor...',

  'Sending...': 'Gönderiliyor...',

  'this week': 'bu hafta',

  'this chapter': 'bu bölüm',

  'now': 'şimdi',

  'today': 'bugün',

  'Could not reach the app server. Is the start.bat window still open? {}': 'Uygulama sunucusuna ulaşılamadı. start.bat penceresi hâlâ açık mı? {1}',



  // ---------- today ----------

  "Today's plan": 'Bugünün planı',

  'Your coach builds a session from your progress, weak spots and flashcards.': 'Koçunuz ilerlemenize, zayıf noktalarınıza ve kartlarınıza göre bir çalışma oturumu hazırlar.',

  'Plan my day': 'Günümü planla',

  'New plan': 'Yeni plan',

  'Planning...': 'Planlanıyor...',

  'Time available': 'Ayrılabilecek süre',

  'min': 'dk',

  'Anything special today? e.g. tired, exam Friday, want more speaking': 'Bugün özel bir durum var mı? ör. yorgunum, cuma sınav var, daha çok konuşmak istiyorum',

  'This week': 'Bu hafta',

  'Last 12 weeks': 'Son 12 hafta',

  'Weak spots': 'Zayıf noktalar',

  'Topics you get wrong most (last 30 days)': 'En çok yanlış yaptığınız konular (son 30 gün)',

  'Add your Claude API key': 'Claude API anahtarınızı ekleyin',

  'Turns on practice sets, flashcards, marking and the coach.': 'Alıştırma setlerini, kartları, değerlendirmeyi ve koçu etkinleştirir.',

  'Open Settings': 'Ayarları aç',

  'Import a textbook': 'Bir ders kitabı içe aktarın',

  'Any PDF. Chapters are detected from its bookmarks.': 'Herhangi bir PDF. Bölümler yer imlerinden algılanır.',

  'Go to Library': 'Kitaplığa git',

  'Plan your first day': 'İlk gününüzü planlayın',

  'Use the form below.': 'Aşağıdaki formu kullanın.',

  'minutes studied': 'dakika çalışıldı',

  '{} read · {} practice · {} listen · {} cards': '{1} okuma · {2} alıştırma · {3} dinleme · {4} kart',

  'pages read': 'sayfa okundu',

  'questions answered': 'soru cevaplandı',

  '{}% right': '%{1} doğru',

  'cards waiting': 'kart bekliyor',

  '{} reviewed today': 'bugün {1} tekrar',

  '{} min goal': '{1} dk hedef',

  '{} minutes in the last 7 days': 'son 7 günde {1} dakika',

  '{} min on {}': '{2}: {1} dk',

  'Open the Declensions map': 'Çekimler haritasını aç',

  'Declensions · {} of {} planets': 'Çekimler · {2} gezegenden {1} tanesi',

  '{} study day': '{1} çalışma günü',

  '{} study days': '{1} çalışma günü',

  'goal met': 'hedefe ulaşıldı',

  'See these mistakes': 'Bu hataları gör',

  'Open Mistake Book →': 'Hata Defterini aç →',

  'Answer some questions and the topics you struggle with show up here.': 'Birkaç soru cevaplayın; zorlandığınız konular burada görünür.',

  '{} pages': '{1} sayfa',

  '{} questions': '{1} soru',

  '{} cards': '{1} kart',

  'Mark done': 'Bitti olarak işaretle',

  'All its targets were reached, so it was ticked off for you': 'Tüm hedeflerine ulaşıldığı için sizin yerinize işaretlendi',

  'No plan yet today. Set your time and press': 'Bugün için henüz plan yok. Sürenizi girip şuna basın:',

  '{} min · {} of {} done': '{1} dk · {3} bloktan {2} tanesi bitti',

  "Today's plan is done. Sehr gut!": 'Bugünün planı tamamlandı. Sehr gut!',

  's plan is done. Sehr gut!': ' planı tamamlandı. Sehr gut!',

  'From your plan': 'Planınızdan',

  'Your coach is looking at your progress and planning today. This can take up to a minute...': 'Koçunuz ilerlemenize bakıp bugünü planlıyor. Bu bir dakika kadar sürebilir...',

  'Textbook': 'Ders kitabı',

  'Activity': 'Etkinlik',

  'Speaking': 'Konuşma',



  // ---------- library ----------

  'Your textbooks': 'Ders kitaplarınız',

  'Import document': 'Belge içe aktar',

  'Import PDF': 'PDF içe aktar',

  'Drag files onto this page to import them. PDFs work best; HTML, Markdown and text files (like a Google Takeout export from Gemini Notebook) are turned into PDFs.': 'Dosyaları içe aktarmak için bu sayfaya sürükleyin. En iyi PDF ile çalışır; HTML, Markdown ve metin dosyaları (ör. Gemini Notebook\'tan Google Takeout dışa aktarımı) PDF\'e dönüştürülür.',

  'No books yet': 'Henüz kitap yok',

  'Press': 'Şuna basın:',

  'or drag a PDF here to add your first textbook.': 'ya da ilk ders kitabınızı eklemek için buraya bir PDF sürükleyin.',

  'Open in reader': 'Okuyucuda aç',

  '{}% read': '%{1} okundu',

  'Continue on page {}': '{1}. sayfadan devam et',

  'Start reading': 'Okumaya başla',

  'Edit chapters': 'Bölümleri düzenle',

  'Send to / import from Gemini Notebook': "Gemini Notebook'a gönder / oradan içe aktar",

  'Download with your answers written in': 'Cevaplarınız yazılı olarak indir',

  'Rename book': 'Kitabı yeniden adlandır',

  'Delete "{}"?': '"{1}" silinsin mi?',

  'Your writing on it and its practice sets are deleted too. Flashcards are kept.': 'Üzerine yazdıklarınız ve alıştırma setleri de silinir. Kartlar korunur.',

  'Book deleted': 'Kitap silindi',

  "Can't import {}: use PDF, HTML, Markdown or text": '{1} içe aktarılamıyor: PDF, HTML, Markdown veya metin kullanın',

  'Importing...': 'İçe aktarılıyor...',

  'Imported "{}" with {} chapter(s)': '"{1}" {2} bölümle içe aktarıldı',

  'Used for practice sets, flashcards and planning. Use PDF page numbers (the ones in the reader), not the printed ones.': 'Alıştırma setleri, kartlar ve planlama için kullanılır. Basılı sayfa numaralarını değil, PDF sayfa numaralarını (okuyucudakileri) kullanın.',

  'From': 'Başlangıç',

  'To': 'Bitiş',

  'Add chapter': 'Bölüm ekle',

  'Save chapters': 'Bölümleri kaydet',

  'Chapter title': 'Bölüm başlığı',

  'Chapters saved': 'Bölümler kaydedildi',

  'Import a book first': 'Önce bir kitap içe aktarın',



  // ---------- reader ----------

  'Type': 'Yaz',

  'Pen': 'Kalem',

  'Mark': 'İşaretle',

  'Erase': 'Sil',

  'Check my work': 'Çalışmamı kontrol et',

  'Write your answers on the page with': 'Cevaplarınızı sayfaya şununla yazın:',

  ', then let the AI mark them.': ', sonra yapay zekâ değerlendirsin.',

  'Check this page': 'Bu sayfayı kontrol et',

  'Assistant': 'Asistan',

  'In': 'Şu modda:',

  'mode, double-click a word or select a sentence to look it up, get it explained, or turn it into a flashcard.': ' bir kelimeye çift tıklayın veya bir cümle seçin; anlamına bakın, açıklatın ya da karta dönüştürün.',

  'This chapter': 'Bu bölüm',

  'Practice set': 'Alıştırma seti',

  'Hear it': 'Dinle',

  'Look up': 'Anlamına bak',

  'Explain': 'Açıkla',

  'Make card': 'Kart yap',

  'Jump to chapter': 'Bölüme git',

  'Previous page (←)': 'Önceki sayfa (←)',

  'Next page (→)': 'Sonraki sayfa (→)',

  'Read (R): select words to look them up': 'Oku (R): anlamına bakmak için kelime seçin',

  'Type (T): click on the page to type an answer': 'Yaz (T): cevap yazmak için sayfaya tıklayın',

  'Pen (P): write by hand with mouse, touch or stylus': 'Kalem (P): fare, dokunma veya kalemle elle yazın',

  'Highlighter (H)': 'Fosforlu kalem (H)',

  'Eraser (E): click writing to delete it': 'Silgi (E): silmek için yazıya tıklayın',

  'Ink color': 'Mürekkep rengi',

  'Zoom out': 'Uzaklaştır',

  'Zoom in': 'Yakınlaştır',

  'Fit to width': 'Genişliğe sığdır',

  'Download this PDF with your answers written in': 'Bu PDF\'i cevaplarınız yazılı olarak indirin',

  'Show or hide the side panel': 'Yan paneli göster veya gizle',

  'Drag to move': 'Taşımak için sürükleyin',

  'Nothing to read yet': 'Henüz okunacak bir şey yok',

  'Import a PDF': 'Bir PDF içe aktarın',

  'to get started.': 've başlayın.',

  'No chapter covers this page. Edit chapters in the Library.': 'Bu sayfa hiçbir bölüme ait değil. Bölümleri Kitaplık\'ta düzenleyin.',

  "Couldn't save your writing: {}": 'Yazdıklarınız kaydedilemedi: {1}',

  'Looking up “{}”...': '“{1}” aranıyor...',

  'Explaining...': 'Açıklanıyor...',

  'Write some answers on this page first (Type or Pen)': 'Önce bu sayfaya birkaç cevap yazın (Yaz veya Kalem)',

  'Marking your answers...': 'Cevaplarınız değerlendiriliyor...',

  '{}/{} correct': '{1}/{2} doğru',

  'You wrote:': 'Yazdığınız:',

  'No answers found on this page.': 'Bu sayfada cevap bulunamadı.',



  // ---------- practice ----------

  'AI-written exercises per chapter': 'Her bölüm için yapay zekânın yazdığı alıştırmalar',

  'New practice set': 'Yeni alıştırma seti',

  'Focus (optional)': 'Odak (isteğe bağlı)',

  'e.g. dative, Perfekt': 'ör. Dativ, Perfekt',

  'Count': 'Adet',

  'Generate exercises': 'Alıştırma oluştur',

  'Your sets': 'Setleriniz',

  'Fill the gap': 'Boşluğu doldur',

  'Multiple choice': 'Çoktan seçmeli',

  'Translate into German': 'Almancaya çevir',

  'Translate': 'Çevir',

  'Conjugation': 'Fiil çekimi',

  'Word order': 'Kelime sırası',

  'Short answer': 'Kısa cevap',

  'Pick a chapter and generate a set': 'Bir bölüm seçip bir set oluşturun',

  "Claude writes fresh exercises that match the chapter's vocabulary and grammar, then grades your answers with explanations.": 'Claude bölümün kelime ve dilbilgisine uygun yeni alıştırmalar yazar, sonra cevaplarınızı açıklamalarla değerlendirir.',

  'Delete set': 'Seti sil',

  'No sets yet.': 'Henüz set yok.',

  'Delete this practice set?': 'Bu alıştırma seti silinsin mi?',

  'Your answers in it are removed too.': 'İçindeki cevaplarınız da silinir.',

  'Writing new exercises for this chapter. This takes 20-60 seconds...': 'Bu bölüm için yeni alıştırmalar yazılıyor. 20-60 saniye sürer...',

  'Writing exercises...': 'Alıştırmalar yazılıyor...',

  '{}/{} answered · {} right': '{1}/{2} cevaplandı · {3} doğru',

  'Check answers': 'Cevapları kontrol et',

  'Start over': 'Baştan başla',

  'correct. Try the {} you missed again?': 'doğru. Kaçırdığınız {1} soruyu tekrar denemek ister misiniz?',

  'Perfekt! Every answer right.': 'Perfekt! Tüm cevaplar doğru.',

  'Retry wrong ones': 'Yanlışları tekrar dene',

  '{} mistake saved to your Mistake Book': '{1} hata Hata Defterinize kaydedildi',

  '{} mistakes saved to your Mistake Book': '{1} hata Hata Defterinize kaydedildi',
  // Mistake Book: Re-check (spaced re-checks of each mistake's original question)
  'Re-check': 'Tekrar kontrol',
  'Re-check ({} due)': 'Tekrar kontrol ({1} bekliyor)',
  "Re-check asks each mistake's original question again: a day later, then three days later. Right on three separate days and it counts as learned. A wrong answer starts it over.": 'Tekrar kontrol, her hatanın asıl sorusunu yeniden sorar: bir gün sonra, sonra üç gün sonra. Üç ayrı günde doğru cevaplarsanız öğrenilmiş sayılır. Yanlış bir cevap onu baştan başlatır.',
  'Right on {} of 3 separate days in Re-check': 'Tekrar kontrolde 3 ayrı günün {1} gününde doğru',
  '{}/3 re-checks': '{1}/3 tekrar kontrol',
  'learned in re-checks': 'tekrar kontrolde öğrenildi',
  '{} learned this week': 'bu hafta {1} öğrenildi',
  'Right on {} of {} separate days': '{2} ayrı günün {1} gününde doğru',
  'Correct this:': 'Bunu düzeltin:',
  'All re-checks done for today': 'Bugünün tekrar kontrolleri bitti',
  '{} of {} right · {} learned': '{2} sorudan {1} doğru · {3} öğrenildi',
  'Nothing to re-check today': 'Bugün tekrar kontrol edilecek bir şey yok',
  'Each mistake comes back here a day after you make it, then again a few days later.': 'Her hata, yaptığınızdan bir gün sonra burada tekrar karşınıza çıkar, birkaç gün sonra bir kez daha.',
  'Type the whole sentence': 'Cümlenin tamamını yazın',
  'Press Enter to check': 'Kontrol etmek için Enter’a basın',
  'Press Enter for the next one': 'Sonraki için Enter’a basın',
  'Press 1 or 2': '1 veya 2’ye basın',
  'Learned! It moves to your learned list.': 'Öğrenildi! Öğrenilenler listenize geçiyor.',
  'Right! It still comes back on its planned day, since spacing it out is what makes it stick.': 'Doğru! Yine de planlanan gününde geri gelecek, çünkü aralıklı tekrar kalıcı öğrenmeyi sağlar.',
  'Already counted today. A right answer counts once a day.': 'Bugün zaten sayıldı. Doğru cevap günde bir kez sayılır.',
  'It comes back tomorrow.': 'Yarın tekrar gelecek.',
  'Next re-check tomorrow.': 'Sonraki tekrar kontrol yarın.',
  'Next re-check in {} days.': 'Sonraki tekrar kontrol {1} gün sonra.',
  'Model answer:': 'Örnek cevap:',
  'Differences:': 'Farklar:',
  'Mine was right too': 'Benimki de doğruydu',
  'I got it wrong': 'Yanlış yaptım',
  'Not quite.': 'Tam değil.',
  'You first wrote:': 'İlk yazdığınız:',
  '{} mistakes to re-check': 'Tekrar kontrol edilecek {1} hata',
  '{} mistake to re-check': 'Tekrar kontrol edilecek {1} hata',
  // Doing it right where you are: cards from wrong answers and corrections, editing a card in review, one re-check
  'Edit this card': 'Bu kartı düzenle',
  'Fix a typo, reword it or add a hint, without leaving the review': 'Tekrardan çıkmadan bir yazım hatasını düzeltin, kartı yeniden yazın ya da ipucu ekleyin',
  'Edit card': 'Kartı düzenle',
  'Front': 'Ön yüz',
  'Extra (example, note or hint)': 'Ek (örnek, not ya da ipucu)',
  'saves ·': 'kaydeder ·',
  'cancels': 'iptal eder',
  'Card saved': 'Kart kaydedildi',
  'Show {} more': '{1} tane daha göster',
  '{} of {} shown': '{2} karttan {1} tanesi gösteriliyor',
  'Flashcard made': 'Kart yapıldı',
  'Already a flashcard': 'Zaten kartı var',
  'The question on the front, the right answer on the back': 'Ön yüzde soru, arka yüzde doğru cevap',
  'Making...': 'Yapılıyor...',
  'Carry on, or make a new set': 'Devam edin ya da yeni bir set yapın',
  'Continue “{}” ({}/{})': '“{1}” ile devam et ({2}/{3})',
  'Pick an episode to listen to': 'Dinlemek için bir bölüm seçin',
  'Choose one from your audio, or make a new one from a chapter.': 'Ses dosyalarınızdan birini seçin ya da bir bölümden yenisini yapın.',
  'Card': 'Kart',
  'Make a flashcard: the sentence with the mistake on the front, the correction on the back': 'Kart yap: ön yüzde hatalı cümle, arka yüzde düzeltme',
  'Make flashcards from all {} corrections': '{1} düzeltmenin hepsinden kart yap',
  'Card made': 'Kart yapıldı',
  'Already a card': 'Zaten kart var',
  'Re-check now': 'Şimdi tekrar kontrol et',
  'Answer its question again now, from memory': 'Sorusunu şimdi ezberden yeniden cevaplayın',
  'Make a card': 'Kart yap',
  'Make a flashcard of this mistake': 'Bu hatadan bir kart yap',
  "Flashcard made. It's in your review now.": 'Kart yapıldı. Artık tekrarlarınızda.',
  'This one already has a flashcard': 'Bunun zaten bir kartı var',
  'Right this time': 'Bu sefer doğru',
  'Not yet': 'Henüz değil',
  'Learned! It moved to your learned list.': 'Öğrenildi! Öğrenilenler listenize geçti.',
  'It stays in your Mistake Book and comes back in Re-check.': 'Hata Defterinizde kalıyor ve tekrar kontrolde yeniden karşınıza çıkacak.',
  'Back to the list': 'Listeye dön',
  'Add a ready-made deck (no book or AI needed), make cards from a chapter under Browse & create, or turn words into cards in the Reader.': 'Hazır bir deste ekleyin (kitap ya da yapay zekâ gerekmez), Gözat ve oluştur bölümünde bir bölümden kart yapın ya da Okuyucu’da kelimeleri karta dönüştürün.',
  'Add one by hand above, or take a ready-made deck: no book or AI needed.': 'Yukarıdan elle bir kart ekleyin ya da hazır bir deste alın: kitap ya da yapay zekâ gerekmez.',
  "Practice sets are written from your textbook's chapters. Add a PDF in the Library.": 'Alıştırma setleri ders kitabınızın bölümlerinden yazılır. Kütüphane’ye bir PDF ekleyin.',
  'Gap-fills use real sentences from your textbook. Add a PDF in the Library.': 'Boşluk doldurma, ders kitabınızdaki gerçek cümleleri kullanır. Kütüphane’ye bir PDF ekleyin.',
  'Go to the Library': 'Kütüphane’ye git',
  'Free drill or AI drill': 'Ücretsiz alıştırma ya da yapay zekâ alıştırması',
  'Free drill': 'Ücretsiz alıştırma',
  'AI drill': 'Yapay zekâ alıştırması',
  'Only a wrong answer can become a flashcard here.': 'Burada yalnızca yanlış bir cevap karta dönüşebilir.',
  'There is no such correction.': 'Böyle bir düzeltme yok.',
  "That exercise doesn't exist any more.": 'Bu alıştırma artık yok.',
  'Mistake Book · about {} min': 'Hata Defteri · yaklaşık {1} dk',
  '{} mistakes moved up in Re-check': '{1} hata tekrar kontrolde bir basamak ilerledi',
  '{} mistake moved up in Re-check': '{1} hata tekrar kontrolde bir basamak ilerledi',
  'Mistake Book: re-check {}': 'Hata Defteri: {1} tekrar kontrol',
  'Answer the original questions of {} past mistakes again. Each one is learned once you get it right on 3 separate days.': 'Geçmişteki {1} hatanın asıl sorularını yeniden cevaplayın. Her biri 3 ayrı günde doğru cevaplandığında öğrenilmiş sayılır.',
  'Coming back to a mistake a few days later is what makes the fix stick.': 'Bir hataya birkaç gün sonra geri dönmek, düzeltmenin kalıcı olmasını sağlar.',

  'Answer at least one question first': 'Önce en az bir soruyu cevaplayın',



  // ---------- writing ----------

  'Marked like the Goethe writing paper': 'Goethe yazma sınavı gibi değerlendirilir',

  'Choose a task': 'Bir görev seçin',

  '{} · about {} words': '{1} · yaklaşık {2} kelime',

  'Topic for a new task (optional)': 'Yeni görev için konu (isteğe bağlı)',

  'New task': 'Yeni görev',

  '{} · {} · {} words': '{1} · {2} · {3} kelime',

  'Nothing yet. Your marked texts will appear here.': 'Henüz bir şey yok. Değerlendirilen metinleriniz burada görünür.',

  'What are you writing about? (optional)': 'Ne hakkında yazıyorsunuz? (isteğe bağlı)',

  'Task': 'Görev',

  '· {} min in the exam': '· sınavda {1} dk',

  'Would pass {}': '{1} sınavını geçerdi',

  'Not a pass at {} yet': '{1} için henüz yeterli değil',

  'No mistakes found. Sehr gut!': 'Hata bulunamadı. Sehr gut!',

  'Next time': 'Bir dahaki sefere',

  'Delete this text': 'Bu metni sil',

  'Writing a task...': 'Görev yazılıyor...',

  'Improved version': 'Geliştirilmiş hâli',

  '{} words': '{1} kelime',



  // ---------- flashcards ----------

  'Spaced repetition': 'Aralıklı tekrar',

  'Review': 'Tekrar',

  'Browse & create': 'Göz at ve oluştur',

  'Anki': 'Anki',

  'show answer': 'cevabı göster',

  'Show answer': 'Cevabı göster',

  'Again': 'Yine',

  'Hard': 'Zor',

  'Good': 'İyi',

  'Easy': 'Kolay',

  'Generate from the selected chapter': 'Seçili bölümden oluştur',

  'Generate cards': 'Kart oluştur',

  'Add a card by hand': 'Elle kart ekle',

  'Export to Anki': "Anki'ye aktar",

  'Which cards': 'Hangi kartlar',

  'Download .apkg file': '.apkg dosyasını indir',

  'Send straight to Anki': "Doğrudan Anki'ye gönder",

  '.apkg file:': '.apkg dosyası:',

  'double-click the downloaded file and Anki imports it. Decks are named': 'indirilen dosyaya çift tıklayın, Anki içe aktarır. Desteler şöyle adlandırılır:',

  '. Exporting again updates cards instead of duplicating them.': '. Tekrar dışa aktarmak kartları kopyalamaz, günceller.',

  'Send straight to Anki:': "Doğrudan Anki'ye gönder:",

  'needs Anki open with the AnkiConnect add-on (Tools → Add-ons → Get Add-ons → code': "Anki'nin AnkiConnect eklentisiyle açık olması gerekir (Tools → Add-ons → Get Add-ons → kod",

  'Search cards': 'Kartlarda ara',

  'How many cards': 'Kaç kart',

  'in {} min': '{1} dk sonra',

  'in {} h': '{1} sa sonra',

  'in {} days': '{1} gün sonra',

  "Practice mode: your answers here don't change when cards come back": 'Pratik modu: buradaki cevaplarınız kartların ne zaman geri geleceğini değiştirmez',

  'Back to scheduled review': 'Planlı tekrara dön',

  'No cards here yet': 'Burada henüz kart yok',

  'Make some under': 'Şuradan oluşturun:',

  '(pick a chapter and press Generate), or turn words into cards from the Reader.': '(bir bölüm seçip Oluştur\'a basın) ya da Okuyucu\'da kelimeleri karta dönüştürün.',

  'Make cards': 'Kart yap',

  'Session complete: {} card{} reviewed': 'Oturum tamamlandı: {1} kart tekrar edildi',

  'All caught up for now': 'Şimdilik hepsi tamam',

  "You've reached today's limit of {} new cards.": 'Bugünkü {1} yeni kart sınırına ulaştınız.',

  '{} more new card{} waiting. (You can change the limit in Settings.)': '{1} yeni kart daha bekliyor. (Sınırı Ayarlar\'dan değiştirebilirsiniz.)',

  'more new card waiting. (You can change the limit in Settings.)': 'yeni kart daha bekliyor. (Sınırı Ayarlar\'dan değiştirebilirsiniz.)',

  'more new cards waiting. (You can change the limit in Settings.)': 'yeni kart daha bekliyor. (Sınırı Ayarlar\'dan değiştirebilirsiniz.)',

  'Learn 10 more new cards now': 'Şimdi 10 yeni kart daha öğren',

  'card will come back for review. The next one is due': 'kart tekrar için geri gelecek. Sıradaki:',

  'cards will come back for review. The next one is due': 'kart tekrar için geri gelecek. Sıradaki:',

  'Practice all {} cards now': 'Şimdi {1} kartın hepsiyle pratik yap',

  'see it again': 'tekrar gör',

  'next card': 'sonraki kart',

  '{} left in this session': 'bu oturumda {1} kaldı',

  'practice': 'pratik',

  'Consider rewording it or adding a hint (Browse & create → edit)': 'Yeniden yazmayı veya ipucu eklemeyi düşünün (Göz at ve oluştur → düzenle)',

  'Show which grammar point this card is about ({})': 'Bu kartın hangi dilbilgisi konusuyla ilgili olduğunu göster ({1})',

  'You typed: {}': 'Yazdığınız: {1}',

  'Type your answer (optional), then Enter': 'Cevabınızı yazın (isteğe bağlı), sonra Enter',

  'Undo last grade': 'Son notu geri al',

  'Grade undone': 'Not geri alındı',

  'Coming up': 'Yaklaşanlar',

  'Reviews due over the next two weeks': 'Önümüzdeki iki haftadaki tekrarlar',

  '{} learning · {} well known · {} new': '{1} öğreniliyor · {2} iyi biliniyor · {3} yeni',

  'Due now': 'Şimdi tekrar edilecek',

  'All cards': 'Tüm kartlar',

  '{} card{} in {}:': '{3} içinde {1} kart:',

  '{} new': '{1} yeni',

  '{} due now': '{1} şimdi tekrar edilecek',

  '{} scheduled later': '{1} sonraya planlı',

  'Practice all': 'Hepsiyle pratik yap',

  "Showing only tricky cards: ones you've missed {} or more times. Rewording them or adding a hint usually helps more than repeating them.": 'Yalnızca zorlu kartlar gösteriliyor: {1} veya daha fazla kez kaçırdıklarınız. Bunları yeniden yazmak veya ipucu eklemek genelde tekrar etmekten daha çok işe yarar.',

  'Show all cards': 'Tüm kartları göster',

  'No tricky cards': 'Zorlu kart yok',

  'Pick a chapter above and press': 'Yukarıdan bir bölüm seçip şuna basın:',

  ', or add one by hand.': ' ya da elle bir kart ekleyin.',

  'Missed {} times': '{1} kez kaçırıldı',

  'Delete this card?': 'Bu kart silinsin mi?',

  'Extra': 'Ek',

  'Vocab': 'Kelime',

  'Verb': 'Fiil',

  'Phrase': 'İfade',

  'Cloze': 'Boşluk doldurma',

  'Fix the mistake': 'Hatayı düzelt',

  'Pick a single chapter in the list first': 'Önce listeden tek bir bölüm seçin',

  'Making cards...': 'Kartlar yapılıyor...',

  "Sent {} cards to Anki": "{1} kart Anki'ye gönderildi",

  "Sent {} cards to Anki{}": "{1} kart Anki'ye gönderildi{2}",

  'Make a flashcard': 'Kart yap',

  'Front, e.g. der Tisch, -e': 'Ön yüz, ör. der Tisch, -e',

  'Back, e.g. table': 'Arka yüz, ör. masa',

  'Extra: example sentence, notes (optional)': 'Ek: örnek cümle, notlar (isteğe bağlı)',

  'Fill in the front and back first': 'Önce ön ve arka yüzü doldurun',

  'Card added': 'Kart eklendi',

  // quick add (Ctrl/Cmd+K, static/js/quickadd.js)

  'New card': 'Yeni kart',

  'New flashcard': 'Yeni kart',

  'New flashcard ({})': 'Yeni kart ({1})',

  'Close (Esc)': 'Kapat (Esc)',

  'Front (German)': 'Ön yüz (Almanca)',

  'A German word to look up, or der Tisch, -e': 'Aranacak bir Almanca kelime ya da der Tisch, -e',

  'Back (meaning)': 'Arka yüz (anlamı)',

  'e.g. table': 'ör. masa',

  'Extra (optional)': 'Ek (isteğe bağlı)',

  'Example sentence, forms, notes': 'Örnek cümle, biçimler, notlar',

  'Card type': 'Kart türü',

  'Ask the AI for the meaning, forms and an example': 'Anlamı, biçimleri ve bir örneği yapay zekâya sorun',

  'AI fill': 'Yapay zekâ ile doldur',

  'Add card': 'Kartı ekle',

  'next field': 'sonraki alan',

  'save': 'kaydet',

  'close': 'kapat',

  'Saved with {}: {}': 'Şununla kaydedilir: {1}: {2}',

  'Filled in from the built-in dictionary.': 'Yerleşik sözlükten dolduruldu.',

  '“{}” is a form of {}.': '“{1}”, {2} kelimesinin bir biçimi.',

  'A compound: gender and plural come from its last part.': 'Birleşik kelime: cinsiyeti ve çoğulu son parçasından gelir.',

  'Press Tab or Enter to use “{}” as the front.': 'Ön yüzde “{1}” kullanmak için Tab ya da Enter tuşuna basın.',

  'Not in the offline dictionary: write the meaning yourself.': 'Çevrimdışı sözlükte yok: anlamını kendiniz yazın.',

  'Not in the offline dictionary: write the meaning yourself, or press AI fill.': 'Çevrimdışı sözlükte yok: anlamını kendiniz yazın ya da Yapay zekâ ile doldur düğmesine basın.',

  'You already have a card for this word:': 'Bu kelime için zaten bir kartınız var:',

  'Open it': 'Aç',

  'Add anyway': 'Yine de ekle',

  'Write a word or phrase first': 'Önce bir kelime ya da ifade yazın',

  'Check it before you save: AI can make mistakes.': 'Kaydetmeden önce kontrol edin: yapay zekâ hata yapabilir.',

  '{} due {}': '{1} tekrar · {2}',

  '{} due today': 'bugün {1} tekrar',

  '{} due on {}': '{2}: {1} tekrar',



  // ---------- flashcards: own cards first, sorting new cards, suspended cards ----------
  'New flashcards come': 'Yeni kartların sırası',
  'Your own cards first': 'Önce kendi kartlarınız',
  'In the order they were added': 'Eklendikleri sırayla',
  'New imported cards per day': 'Günde yeni içe aktarılan kart',
  'no cap': 'sınır yok',
  'Your own cards first: cards you made, from your book, the course and the Mistake Book start before ready-made decks, and those before imported decks such as Anki. New imported cards per day: leave it empty for no limit of their own.': 'Önce kendi kartlarınız: kendi yaptığınız kartlar ve kitabınızdan, kurstan ve Hata Defteri\'nden gelenler hazır destelerden önce, onlar da Anki gibi içe aktarılan destelerden önce başlar. Günde yeni içe aktarılan kart: ayrı bir sınır istemiyorsanız boş bırakın.',
  'Sort': 'Ayıkla',
  'Source': 'Kaynak',
  'All sources': 'Tüm kaynaklar',
  'Imported decks (Anki)': 'İçe aktarılan desteler (Anki)',
  'Your own cards': 'Kendi kartlarınız',
  'Done sorting': 'Ayıklamayı bitir',
  "Go fast: only the front is shown. If you'd understand the word when you met it, you know it. Known cards come back once in a month or two to make sure; skipped cards never come up (you can bring them back under Browse & create).": 'Hızlı gidin: yalnızca ön yüz gösterilir. Kelimeyle karşılaştığınızda anlayacaksanız onu biliyorsunuz demektir. Bilinen kartlar emin olmak için bir iki ay içinde bir kez geri gelir; atlanan kartlar hiç gelmez (Göz at ve oluştur bölümünden geri getirebilirsiniz).',
  'Know it': 'Biliyorum',
  'Learn it': 'Öğreneceğim',
  'undo': 'geri al',
  '{} new cards are waiting. Already know many of them?': '{1} yeni kart bekliyor. Çoğunu zaten biliyor musunuz?',
  'Sort new cards': 'Yeni kartları ayıkla',
  'Suspended': 'Askıda',
  '{} suspended': '{1} askıda',
  'Front only: mark the ones you already know, keep the rest': 'Yalnızca ön yüz: bildiklerinizi işaretleyin, gerisini tutun',
  'Unsuspend': 'Askıdan al',
  'Bring it back into your reviews': 'Tekrarlarınıza geri getirin',
  'Suspend: never show this card': 'Askıya al: bu kartı hiç gösterme',
  'Finding new cards...': 'Yeni kartlar aranıyor...',
  '{} known · {} to learn · {} skipped': '{1} biliniyor · {2} öğrenilecek · {3} atlandı',
  'All sorted': 'Hepsi ayıklandı',
  'No new cards to sort here': 'Burada ayıklanacak yeni kart yok',
  'Start reviewing': 'Tekrara başla',
  '{} new cards left to sort': 'Ayıklanacak {1} yeni kart kaldı',
  '{} new card left to sort': 'Ayıklanacak {1} yeni kart kaldı',
  'Quick check: what does it mean?': 'Kısa kontrol: anlamı ne?',
  'Type the meaning, then Enter': 'Anlamını yazın, sonra Enter',
  'Enter checks it · Esc goes back': 'Enter kontrol eder · Esc geri döner',
  'Not quite: {}. It stays with your new cards.': 'Tam değil: {1}. Yeni kartlarınızın arasında kalıyor.',
  'Send a card id and an action': 'Bir kart kimliği ve bir işlem gönderin',
  "That card isn't new any more": 'O kart artık yeni değil',
  'Unknown action': 'Bilinmeyen işlem',
  'Nothing to undo': 'Geri alınacak bir şey yok',

  // ---------- listening ----------

  'Audio made from your chapters': 'Bölümlerinizden yapılan sesler',

  'Add audio file': 'Ses dosyası ekle',

  'New episode': 'Yeni bölüm',

  'Style': 'Tarz',

  'Dialogue': 'Diyalog',

  'Podcast': 'Podcast',

  'Story': 'Hikâye',

  'Length': 'Uzunluk',

  '2 min': '2 dk',

  '3 min': '3 dk',

  '5 min': '5 dk',

  '8 min': '8 dk',

  'Make episode': 'Bölüm yap',

  'Claude writes a script from the chapter at your level; Google Gemini voices it.': 'Claude bölümden seviyenize uygun bir metin yazar; Google Gemini seslendirir.',

  'Your audio': 'Sesleriniz',

  'Make your first episode': 'İlk bölümünüzü yapın',

  'Pick a chapter and a style. You get a German dialogue, podcast or story at your level, voiced by two natural speakers, with a transcript, translation and vocabulary list.': 'Bir bölüm ve tarz seçin. Seviyenize uygun, iki doğal sesle seslendirilmiş Almanca bir diyalog, podcast veya hikâye alırsınız; metni, çevirisi ve kelime listesiyle.',

  'No audio yet.': 'Henüz ses yok.',

  'Pick a chapter first': 'Önce bir bölüm seçin',

  'Add a Google Gemini API key in Settings first (it voices the episode)': 'Önce Ayarlar\'a bir Google Gemini API anahtarı ekleyin (bölümü o seslendirir)',

  'Writing the script and recording it. A {}-minute episode takes about {}-{} minutes...': 'Metin yazılıp kaydediliyor. {1} dakikalık bir bölüm yaklaşık {2}-{3} dakika sürer...',

  'Making episode...': 'Bölüm yapılıyor...',

  'Episode ready': 'Bölüm hazır',

  'This audio has no transcript.': 'Bu sesin metni yok.',

  'Rename audio': 'Sesi yeniden adlandır',

  'The audio file is removed from the app.': 'Ses dosyası uygulamadan kaldırılır.',

  'Nice listening! Try it again with the transcript, or shadow the speakers.': 'Güzel dinleme! Metinle tekrar deneyin ya da konuşmacıları taklit ederek tekrarlayın.',

  'Add a Google Gemini API key in Settings to hear pronunciation': 'Telaffuzu dinlemek için Ayarlar\'a bir Google Gemini API anahtarı ekleyin',

  'Transcript': 'Metin',

  'Translation': 'Çeviri',

  'Vocabulary': 'Kelimeler',



  // ---------- mistakes ----------

  'Fehlerheft: every mistake in one place': 'Fehlerheft: tüm hatalar tek yerde',

  'Mistake Book': 'Hata Defteri',

  'To learn': 'Öğrenilecek',

  'Learned': 'Öğrenildi',

  'How it works': 'Nasıl çalışır',

  "Wrong answers from practice sets and checked textbook pages land here automatically. When you make the same mistake again it's counted, so the top of the list shows your real weak spots.": 'Alıştırma setlerindeki ve kontrol edilen kitap sayfalarındaki yanlış cevaplar otomatik olarak buraya gelir. Aynı hatayı tekrar yaptığınızda sayılır; böylece listenin en üstü gerçek zayıf noktalarınızı gösterir.',

  'Select mistakes, then': 'Hataları seçin, sonra',

  'Drill them': 'Çalışın',

  'for fresh exercises on the same rules, or turn them into flashcards. Mark them': 'ile aynı kurallar üzerine yeni alıştırmalar alın ya da onları karta dönüştürün. Artık tekrarlamadığınızda',

  'once they stop happening.': 'olarak işaretleyin.',

  'Textbook page': 'Kitap sayfası',

  'Select all': 'Tümünü seç',

  '{} to learn · {} learned': '{1} öğrenilecek · {2} öğrenildi',

  'Free drills from the declension engine, no AI needed': 'Çekim motorundan ücretsiz alıştırmalar, yapay zekâ gerekmez',

  'Delete selected': 'Seçilenleri sil',

  'Mark learned': 'Öğrenildi olarak işaretle',

  'Drill all {}': '{1} tanesinin hepsini çalış',

  'Right on {} of {} days in the free drill': 'Ücretsiz alıştırmada {2} günün {1} gününde doğru',

  'Nothing marked as learned yet': 'Henüz öğrenildi olarak işaretlenen yok',

  'No mistakes to learn': 'Öğrenilecek hata yok',

  'Mistakes from practice sets and checked textbook pages show up here automatically.': 'Alıştırma setlerindeki ve kontrol edilen kitap sayfalarındaki hatalar otomatik olarak burada görünür.',

  'None of these can be drilled in the declension trainer': 'Bunların hiçbiri çekim alıştırmasında çalışılamaz',

  'Writing a drill...': 'Alıştırma yazılıyor...',

  "They're in your review now.": 'Artık tekrarlarınızda.',

  'These already have flashcards': 'Bunların zaten kartları var',

  'Delete {} mistake{}?': '{1} hata silinsin mi?',

  'Use "Mark learned" instead if you just want them out of the way.': 'Sadece gözden kaldırmak istiyorsanız bunun yerine "Öğrenildi olarak işaretle"yi kullanın.',

  'Nice! {} mistake{} marked as learned': 'Güzel! {1} hata öğrenildi olarak işaretlendi',

  '{} of these mistake{} about cases and endings.': 'Bu hatalardan {1} tanesi hâller ve eklerle ilgili.',

  '{} of these mistakes are about cases and endings.': 'Bu hatalardan {1} tanesi hâller ve eklerle ilgili.',

  '{} of these mistake is about cases and endings.': 'Bu hatalardan {1} tanesi hâller ve eklerle ilgili.',

  'Drill them for free in the declension trainer. Each one is marked learned once you get it right on {} separate days.': 'Çekim alıştırmasında ücretsiz çalışın. Her biri {1} ayrı günde doğru yaptığınızda öğrenildi olarak işaretlenir.',

  'Made {} flashcard{}': '{1} kart yapıldı',

  'Made {} flashcard{}{}': '{1} kart yapıldı{3}',

  'Made {} flashcard{}{}. They\'re in your review now.': '{1} kart yapıldı{3}. Artık tekrarlarınızda.',



  // ---------- coach ----------

  'Sees all your progress': 'Tüm ilerlemenizi görür',

  'Clear chat': 'Sohbeti temizle',

  'Your progress': 'İlerlemeniz',

  'What the coach remembers about you': 'Koçun sizinle ilgili hatırladıkları',

  'Updated each time the coach plans your day. You can edit it.': 'Koç gününüzü her planladığında güncellenir. Düzenleyebilirsiniz.',

  'Save notes': 'Notları kaydet',

  'Notes saved': 'Notlar kaydedildi',

  "Ask about your progress, what to focus on, a video for this week's grammar...": 'İlerlemenizi, neye odaklanmanız gerektiğini, bu haftanın dilbilgisi için bir video sorun...',

  'How did my week go?': 'Haftam nasıl geçti?',

  'What should I focus on this week?': 'Bu hafta neye odaklanmalıyım?',

  "Find me a good video on this chapter's grammar": 'Bu bölümün dilbilgisi için iyi bir video bul',

  'Make a plan to reach my goal': 'Hedefime ulaşmak için bir plan yap',

  "Hallo! I'm your study coach. I can see your reading, practice results and flashcards, so ask me anything. For a full session plan, press **Plan my day** on the Today page.": "Hallo! Ben çalışma koçunuzum. Okumalarınızı, alıştırma sonuçlarınızı ve kartlarınızı görebiliyorum; bana her şeyi sorabilirsiniz. Tam bir oturum planı için Bugün sayfasında **Günümü planla**'ya basın.",

  "I'm your study coach. I can see your reading, practice results and flashcards, so ask me anything. For a full session plan, press": 'Ben çalışma koçunuzum. Okumalarınızı, alıştırma sonuçlarınızı ve kartlarınızı görebiliyorum; bana her şeyi sorabilirsiniz. Tam bir oturum planı için şuna basın:',

  'on the Today page.': '(Bugün sayfasında).',

  'Clear the chat?': 'Sohbet temizlensin mi?',

  "The coach's notes about you are kept.": 'Koçun sizinle ilgili notları korunur.',

  'Week of {}: {}': '{1} haftası: {2}',

  'nothing yet': 'henüz yok',



  // ---------- resources ----------

  'Used by the coach for outside practice': 'Koç bunları uygulama dışı pratik için kullanır',

  'Video': 'Video',

  'Course': 'Kurs',

  'Reading': 'Okuma',

  'App': 'Uygulama',

  'Other': 'Diğer',

  'Name, e.g. Easy German': 'Ad, ör. Easy German',

  'Link (optional)': 'Bağlantı (isteğe bağlı)',

  "Notes: level, what it's good for": 'Notlar: seviye, ne işe yaradığı',

  'No resources yet': 'Henüz kaynak yok',

  'Add channels, podcasts and sites you like.': 'Sevdiğiniz kanalları, podcast\'leri ve siteleri ekleyin.',

  'Resource added': 'Kaynak eklendi',



  // ---------- settings ----------

  'Preferences': 'Tercihler',

  'App language': 'Uygulama dili',

  'Claude API': 'Claude API',

  'API key': 'API anahtarı',

  'Stored only on this computer, in the': 'Yalnızca bu bilgisayarda, uygulama klasöründeki',

  'file in the app folder.': 'dosyasında saklanır.',

  'Model': 'Model',

  'Opus 5.5 · best quality, about twice the cost': 'Opus 5.5 · en iyi kalite, yaklaşık iki kat maliyet',

  'Sonnet 5.5 · recommended': 'Sonnet 5.5 · önerilen',

  'Haiku 5.5 · cheapest': 'Haiku 5.5 · en ucuz',

  'Model for quick tasks': 'Hızlı işler için model',

  'Haiku 5.5 · much cheaper (recommended)': 'Haiku 5.5 · çok daha ucuz (önerilen)',

  'Same as the model above': 'Yukarıdaki modelle aynı',

  'Quick tasks: word look-ups, explanations, marking typed answers, flashcards, mistake drills, imports, linking mistakes, daily plans and short readings. Practice sets, essays, listening scripts, the coach and checking scanned pages always use the model above.': 'Hızlı işler: kelime arama, açıklamalar, yazılan cevapları değerlendirme, kartlar, hata alıştırmaları, içe aktarmalar, hataları bağlama, günlük planlar ve kısa okumalar. Alıştırma setleri, kompozisyonlar, dinleme metinleri, koç ve taranmış sayfaları kontrol etme her zaman yukarıdaki modeli kullanır.',

  '1 answer hadn’t changed since your last check and kept its mark.': '1 cevap son kontrolünüzden beri değişmedi ve notunu korudu.',

  '{} answers hadn’t changed since your last check and kept their marks.': '{1} cevap son kontrolünüzden beri değişmedi ve notlarını korudu.',

  'Nothing has changed since your last check, so here are the same marks.': 'Son kontrolünüzden beri hiçbir şey değişmedi; notlar aynı.',

  'Checking textbook pages (typed answers)': 'Ders kitabı sayfalarını kontrol etme (yazılan cevaplar)',

  'Double-checking mistakes': 'Hataları yeniden kontrol etme',

  'Thinking effort': 'Düşünme düzeyi',

  'Low · fastest': 'Düşük · en hızlı',

  'Medium': 'Orta',

  'High · most careful': 'Yüksek · en dikkatli',

  'Let the coach search the web for real videos and articles': 'Koç gerçek videolar ve makaleler için web\'de arama yapabilsin',

  'Google Gemini': 'Google Gemini',

  '(listening episodes and pronunciation)': '(dinleme bölümleri ve telaffuz)',

  'Gemini API key': 'Gemini API anahtarı',

  'Free to create at': 'Ücretsiz oluşturun:',

  'Google AI Studio': 'Google AI Studio',

  '. Stored only in the': '. Yalnızca',

  'file, like the Claude key.': 'dosyasında saklanır, Claude anahtarı gibi.',

  'Voice model': 'Ses modeli',

  'Gemini 3.8 Flash TTS · best': 'Gemini 3.8 Flash TTS · en iyi',

  'Gemini 3.8 Flash-Lite TTS · cheaper': 'Gemini 3.8 Flash-Lite TTS · daha ucuz',

  'Voice 1': 'Ses 1',

  'Voice 2': 'Ses 2',

  'Test voice 1': 'Ses 1\'i dene',
  'Test Gemini voice 1': "Gemini'nin 1. sesini dene",
  // Pronunciation ("Hear it") with the computer's own voice
  'Pronunciation': 'Telaffuz',
  '(the “Hear it” buttons)': '(“Dinle” düğmeleri)',
  'Words and sentences are read aloud by your computer’s own German voice: instant, free and offline. Nothing to set up.': 'Kelimeler ve cümleler bilgisayarınızın kendi Almanca sesiyle okunur: anında, ücretsiz ve çevrimdışı. Hiçbir kurulum gerekmez.',
  'Normal': 'Normal',
  'Slow': 'Yavaş',
  'Test': 'Dene',
  'Use the Google Gemini voice for “Hear it” instead (needs a Gemini key; slower, online)': '“Dinle” için bunun yerine Google Gemini sesini kullan (Gemini anahtarı gerekir; daha yavaş, çevrimiçi)',
  '(optional: podcast-style listening episodes)': '(isteğe bağlı: podcast tarzı dinleme bölümleri)',
  'Only needed for listening episodes, which Google’s voices read like a podcast. Free to create at': "Yalnızca Google'ın seslerinin podcast gibi okuduğu dinleme bölümleri için gerekir. Ücretsiz oluşturun:",
  'Automatic (the best one)': 'Otomatik (en iyisi)',
  'Automatic': 'Otomatik',
  'Automatic uses {}.': 'Otomatik seçim: {1}.',
  'No German voice found on this computer yet.': 'Bu bilgisayarda henüz Almanca bir ses bulunamadı.',
  'Add a Gemini API key first.': 'Önce bir Gemini API anahtarı ekleyin.',
  "{} Using the computer's voice instead.": '{1} Bunun yerine bilgisayarın sesi kullanılıyor.',
  'No German voice is available on this computer.': 'Bu bilgisayarda kullanılabilir Almanca bir ses yok.',
  'The audio could not be played.': 'Ses çalınamadı.',
  'This computer has no built-in voice the app can use.': 'Bu bilgisayarda uygulamanın kullanabileceği yerleşik bir ses yok.',
  "The computer's voice didn't work: {}": 'Bilgisayarın sesi çalışmadı: {1}',
  'No German voice is installed on this computer. On a Mac: System Settings → Accessibility → Spoken Content → System voice → Manage Voices → German. On Windows: Settings → Time & language → Speech → Add voices → Deutsch (Deutschland).': "Bu bilgisayarda Almanca ses yüklü değil. Mac'te: Sistem Ayarları → Erişilebilirlik → Sesli İçerik → Sistem sesi → Sesleri Yönet → Almanca. Windows'ta: Ayarlar → Saat ve dil → Konuşma → Ses ekle → Deutsch (Deutschland).",
  'No Google Gemini API key yet. Add one under Settings to make listening episodes.': "Henüz Google Gemini API anahtarı yok. Dinleme bölümleri yapmak için Ayarlar'dan ekleyin.",

  'About you': 'Hakkınızda',

  'Level': 'Seviye',

  'Native language': 'Ana dil',

  'Usual minutes per day': 'Günlük ortalama dakika',

  'New flashcards per day': 'Günlük yeni kart',

  'Goal': 'Hedef',

  'e.g. pass Goethe B1, move to Berlin, read novels': "ör. Goethe B1'i geçmek, Berlin'e taşınmak, roman okumak",

  'Exam or deadline (optional)': 'Sınav veya son tarih (isteğe bağlı)',

  'AI costs': 'Yapay zekâ maliyetleri',

  'Monthly budget in US$ (optional)': 'Aylık bütçe, ABD doları (isteğe bağlı)',

  'No limit': 'Sınır yok',

  "When this month's estimated spending reaches the budget, Claude features pause until the 1st. Save settings to apply.": 'Bu ayın tahmini harcaması bütçeye ulaştığında Claude özellikleri ayın 1\'ine kadar durur. Uygulamak için ayarları kaydedin.',

  'Backups': 'Yedekler',

  'The app backs up your progress automatically once a day and keeps the last 14. Restoring first backs up what you have now, so it can be undone.': 'Uygulama ilerlemenizi her gün otomatik olarak yedekler ve son 14 yedeği saklar. Geri yükleme önce mevcut durumu yedekler, böylece geri alınabilir.',

  'Save settings': 'Ayarları kaydet',

  'Remove API key': 'API anahtarını kaldır',

  'Paste your key from console.anthropic.com': 'Anahtarınızı console.anthropic.com\'dan yapıştırın',

  'Paste your key from aistudio.google.com/apikey': 'Anahtarınızı aistudio.google.com/apikey adresinden yapıştırın',

  'Saved. Paste a new key to replace it.': 'Kaydedildi. Değiştirmek için yeni bir anahtar yapıştırın.',

  'saved': 'kaydedildi',

  'not set': 'ayarlanmadı',

  'Settings saved': 'Ayarlar kaydedildi',

  'Remove the saved Claude API key?': 'Kayıtlı Claude API anahtarı kaldırılsın mı?',

  'AI features stop working until you add a key again.': 'Tekrar anahtar ekleyene kadar yapay zekâ özellikleri çalışmaz.',

  'this month': 'bu ay',

  '{} this month': 'bu ay {1}',

  '{} today': 'bugün {1}',

  'No AI calls this month yet.': 'Bu ay henüz yapay zekâ kullanımı yok.',

  "Estimated from Anthropic's list prices": "Anthropic'in liste fiyatlarından tahmin edilmiştir",

  "Estimated from Anthropic's list prices{}. Your actual bill is at console.anthropic.com, and includes anyone else using the same key.": "Anthropic'in liste fiyatlarından tahmin edilmiştir{1}. Gerçek faturanız console.anthropic.com'dadır ve aynı anahtarı kullanan herkesi kapsar.",

  'Daily backup': 'Günlük yedek',

  'Made by hand': 'Elle yapıldı',

  'Before a restore': 'Geri yüklemeden önce',

  'No backups yet.': 'Henüz yedek yok.',

  'Back up now': 'Şimdi yedekle',

  'Backup made': 'Yedek alındı',

  'Restore the backup from {}?': '{1} tarihli yedek geri yüklensin mi?',

  'Everything since then (answers, cards, progress) is replaced by the backup. What you have now is backed up first, so you can switch back.': 'O tarihten sonraki her şey (cevaplar, kartlar, ilerleme) yedekle değiştirilir. Mevcut durumunuz önce yedeklenir, böylece geri dönebilirsiniz.',

  'Backup restored. Reloading...': 'Yedek geri yüklendi. Yeniden yükleniyor...',

  'Backup file': 'Yedek dosyası',

  // ----- built-in dictionary, gap-fills, chapter words, nouns and numbers -----

  'Exercises from your textbook': 'Ders kitabınızdan alıştırmalar',

  'AI practice sets': 'Yapay zekâ alıştırma setleri', 'Gap-fills from the book': 'Kitaptan boşluk doldurma',

  'Gap-fills': 'Boşluk doldurma', 'Real sentences from the chapter with one word taken out. Free: no AI needed.': 'Bölümden, bir kelimesi çıkarılmış gerçek cümleler. Ücretsiz: yapay zekâ gerekmez.',

  'Mixed': 'Karışık', 'Articles': 'Artikeller', 'Adjective endings': 'Sıfat ekleri', 'Verb forms': 'Fiil biçimleri',

  'New sheet': 'Yeni sayfa', 'Practice with your own book': 'Kendi kitabınızla çalışın',

  'Pick a chapter and press New sheet. You get real sentences from it with an article, an adjective ending or a verb form to fill in. Marked instantly, as often as you like.': 'Bir bölüm seçip Yeni sayfa düğmesine basın. Bölümden, doldurmanız gereken bir artikel, sıfat eki ya da fiil biçimi olan gerçek cümleler gelir. Hemen değerlendirilir, istediğiniz kadar tekrar edebilirsiniz.',

  'Finding sentences...': 'Cümleler aranıyor...', 'No sentences for this': 'Buna uygun cümle yok',

  'This chapter has none of this kind. Try Mixed or another kind.': 'Bu bölümde bu türden yok. Karışık seçeneğini ya da başka bir türü deneyin.',

  'This chapter has no German sentences the app can use, for example when it is mostly English explanations or pictures.': 'Bu bölümde uygulamanın kullanabileceği Almanca cümle yok; örneğin çoğunlukla İngilizce açıklamalar ya da resimler varsa.',

  'Fill in the gaps': 'Boşlukları doldurun', 'Article': 'Artikel', 'Adjective ending': 'Sıfat eki', 'Verb form': 'Fiil biçimi',

  'The book says:': 'Kitapta yazan:',

  'Words from the chapter (free)': 'Bölümdeki kelimeler (ücretsiz)', 'Reading the chapter...': 'Bölüm okunuyor...',

  '{} words in this chapter': 'Bu bölümde {1} kelime',

  '{} not in your cards yet · in the order they appear · very common words left out': 'Kartlarınızda olmayan: {1} · göründükleri sırayla · çok yaygın kelimeler hariç',

  'have it': 'var', 'Add the selected as cards': 'Seçilenleri kart olarak ekle',

  'Meanings come from Wiktionary, in English. Example sentences come from your book.': 'Anlamlar Wiktionary kaynağından, İngilizce olarak gelir. Örnek cümleler kitabınızdan alınır.',

  'Tick some words first': 'Önce birkaç kelime işaretleyin',

  '1 card added': '1 kart eklendi', '{} cards added': '{1} kart eklendi',

  'No German words found in this chapter (it may be mostly English explanations or pictures).': 'Bu bölümde Almanca kelime bulunamadı (çoğunlukla İngilizce açıklamalar ya da resimler olabilir).',

  'Explain it in this sentence': 'Bu cümlede açıkla', 'From the built-in dictionary (Wiktionary), free and offline.': 'Yerleşik sözlükten (Wiktionary), ücretsiz ve çevrimdışı.',

  '“{}” is a form of this word.': '“{1}” bu kelimenin bir biçimidir.',

  'Compound: {} + {}. The last part decides the gender.': 'Birleşik kelime: {1} + {2}. Cinsiyeti son parça belirler.',

  'Nouns': 'İsimler', 'Numbers': 'Sayılar',

  'der, die, das and plurals for the most common German nouns, from the built-in dictionary. New nouns come in a few at a time, most common first.': 'En yaygın Almanca isimler için der, die, das ve çoğullar, yerleşik sözlükten. Yeni isimler birkaçar birkaçar, en yaygınından başlayarak gelir.',

  'Both': 'İkisi de', 'Which nouns': 'Hangi isimler',

  '{}/{} solid · {} seen': '{1}/{2} sağlam · {3} görüldü', '{}/{} solid': '{1}/{2} sağlam',

  'The dictionary is missing from this copy of the app.': 'Uygulamanın bu kopyasında sözlük eksik.',

  'Numbers & time': 'Sayılar ve saat', 'Numbers, clock times, dates, prices and years, read and written out.': 'Sayılar, saatler, tarihler, fiyatlar ve yıllar; okuma ve yazıyla yazma.',

  'Clock times': 'Saatler', 'Dates': 'Tarihler', 'Prices': 'Fiyatlar', 'Years': 'Yıllar', 'Skills': 'Beceriler',

  "Listen instead of reading, where you write digits (uses your computer's German voice)": 'Rakam yazdığınız sorularda okumak yerine dinleyin (bilgisayarınızın Almanca sesini kullanır)',

  'Listen again': 'Tekrar dinle', 'Keep at least one on': 'En az birini açık bırakın',

  'No German voice is installed on this computer. Add one in your system settings (Windows: Time & language > Speech), then try again.': 'Bu bilgisayarda Almanca ses yüklü değil. Sistem ayarlarından ekleyin (Windows: Saat ve dil > Konuşma), sonra tekrar deneyin.',

  'Dictionary: Wiktionary (CC BY-SA), via kaikki.org. Word frequencies: FrequencyWords (CC BY-SA).': 'Sözlük: Wiktionary (CC BY-SA), kaikki.org aracılığıyla. Kelime sıklıkları: FrequencyWords (CC BY-SA).',

  'Everything in one file (progress, cards, answers, books and audio) to keep somewhere safe or move to another computer. Your API keys aren\'t included.': 'Her şey tek bir dosyada (ilerleme, kartlar, cevaplar, kitaplar ve sesler): güvenli bir yerde saklamak ya da başka bir bilgisayara taşımak için. API anahtarlarınız dahil değildir.',

  'Save backup file': 'Yedek dosyasını kaydet',

  'Load backup file': 'Yedek dosyasını yükle',

  'Load this backup file?': 'Bu yedek dosyası yüklensin mi?',

  'Your progress, cards and answers are replaced by the ones in the file, and its books and audio are added. What you have now is backed up first, so you can switch back under Backups.': 'İlerlemeniz, kartlarınız ve cevaplarınız dosyadakilerle değiştirilir; dosyadaki kitaplar ve sesler eklenir. Mevcut durumunuz önce yedeklenir, böylece Yedekler bölümünden geri dönebilirsiniz.',

  'Load backup': 'Yedeği yükle',

  'Loading the backup...': 'Yedek yükleniyor...',

  'Backup loaded. Reloading...': 'Yedek yüklendi. Yeniden yükleniyor...',



  // ---------- Gemini Notebook ----------

  'Gemini Notebook': 'Gemini Notebook',

  'Send the chapter': 'Bölümü gönderin',

  'Download the chapter, then in Gemini Notebook create a notebook and add the PDF as a source.': "Bölümü indirin, sonra Gemini Notebook'ta bir not defteri oluşturup PDF'i kaynak olarak ekleyin.",

  'Download chapter PDF': 'Bölüm PDF\'ini indir',

  'Open Gemini Notebook': "Gemini Notebook'u aç",

  'Ask it for study material': 'Ondan çalışma materyali isteyin',

  'Copy a prompt into Gemini Notebook\'s chat, or into the "Customize" box of an Audio Overview.': 'Bir istemi Gemini Notebook sohbetine ya da bir Audio Overview\'ün "Customize" kutusuna kopyalayın.',

  'Bring the results back': 'Sonuçları geri getirin',

  'Practice questions': 'Alıştırma soruları',

  'Audio': 'Ses',

  'Or choose a file': 'Ya da bir dosya seçin',

  'Paste what Gemini Notebook gave you': "Gemini Notebook'un verdiğini yapıştırın",

  'Paste a quiz or list of questions. Claude turns it into a practice set you can answer and get graded on here.': 'Bir test veya soru listesi yapıştırın. Claude bunu burada cevaplayıp değerlendirilebileceğiniz bir alıştırma setine dönüştürür.',

  "In Gemini Notebook, open the Audio Overview's ⋮ menu and choose Download. Then choose that file here.": "Gemini Notebook'ta Audio Overview'ün ⋮ menüsünü açıp Download'u seçin. Sonra o dosyayı burada seçin.",

  'Paste the answer into step 3 as Flashcards': 'Cevabı 3. adıma Kartlar olarak yapıştırın',

  'Practice quiz': 'Alıştırma testi',

  'Paste the answer into step 3 as Practice questions': 'Cevabı 3. adıma Alıştırma soruları olarak yapıştırın',

  'Audio Overview (Customize box)': 'Audio Overview (Customize kutusu)',

  'Set the output language to Deutsch first, then download the audio and import it in step 3': 'Önce çıktı dilini Deutsch yapın, sonra sesi indirip 3. adımda içe aktarın',

  'Study guide': 'Çalışma kılavuzu',

  'Read it in Gemini Notebook, or paste it into step 3 as Flashcards': "Gemini Notebook'ta okuyun ya da 3. adıma Kartlar olarak yapıştırın",

  'Choose an audio file first': 'Önce bir ses dosyası seçin',

  'Paste something or choose a file first': 'Önce bir şey yapıştırın veya bir dosya seçin',

  'Added {} flashcards': '{1} kart eklendi',

  'Open flashcards': 'Kartları aç',

  'Added a practice set with {} questions': '{1} soruluk bir alıştırma seti eklendi',

  'Open practice set': 'Alıştırma setini aç',

  'Audio added': 'Ses eklendi',

  'Open in Listening': "Dinleme'de aç",



  // ---------- declensions ----------

  'Mission: master the endings': 'Görev: ekleri ustalıkla öğren',

  'Journey': 'Yolculuk',

  'Free practice': 'Serbest alıştırma',

  'Drill': 'Alıştırma',

  'Tables': 'Tablolar',

  '60-second sprint': '60 saniyelik hız turu',

  'Type the article': 'Artikeli yazın',

  'Type the word with its ending': 'Kelimeyi ekiyle yazın',

  'Type the possessive with its ending': 'İyelik zamirini ekiyle yazın',

  'Type the adjective ending': 'Sıfat ekini yazın',

  'Type the pronoun': 'Zamiri yazın',

  'Type the reflexive pronoun': 'Dönüşlü zamiri yazın',

  'Type the relative pronoun': 'İlgi zamirini yazın',

  'Type the question word': 'Soru kelimesini yazın',

  'Which case?': 'Hangi hâl?',

  'Which article?': 'Hangi artikel?',

  'Type the plural': 'Çoğulunu yazın',

  'Type the noun with its ending': 'İsmi ekiyle yazın',

  'Type the whole phrase in this case': 'İfadenin tamamını bu hâlde yazın',

  'Type the missing phrase in the right case': 'Eksik ifadeyi doğru hâlde yazın',

  'Show the gender ({})': 'Cinsiyeti göster ({1})',

  'Show the gender': 'Cinsiyeti göster',

  'Your answer': 'Cevabınız',

  'to answer': 'cevaplamak için',

  'to check': 'kontrol için',

  'Fast enough to count toward mastery': 'Ustalığa sayılacak kadar hızlı',

  'Mission complete! Every planet is yours.': 'Görev tamamlandı! Tüm gezegenler sizin.',

  'Keep your skills solid with free practice, and collect the last stars.': 'Becerilerinizi serbest alıştırmayla sağlam tutun ve son yıldızları toplayın.',

  'Up next: {}.': 'Sıradaki: {1}.',

  'Stars: 1 for the checkpoint, 2 for every step, 3 for keeping the skills solid over time': 'Yıldızlar: kontrol noktası için 1, her adım için 2, becerileri zamanla sağlam tutmak için 3',

  'Map of the declension planets': 'Çekim gezegenleri haritası',

  'Locked. Pass the checkpoint on {} first.': 'Kilitli. Önce {1} kontrol noktasını geçin.',

  'Back to the map': 'Haritaya dön',

  '{}/{} skills solid': '{1}/{2} beceri sağlam',

  'Planet complete': 'Gezegen tamamlandı',

  'unlock the next planet': 'sonraki gezegeni açın',

  'Briefing': 'Brifing',

  'Charts': 'Tablolar',

  'Charts complete!': 'Tablolar tamamlandı!',

  'All {} boxes right, from memory.': '{1} kutunun hepsi ezberden doğru.',

  '{} of {} right. Fill in the rest to finish.': '{2} kutudan {1} tanesi doğru. Bitirmek için kalanları doldurun.',

  '{} of {} right. The correct forms are shown in green: try those boxes again.': '{2} kutudan {1} tanesi doğru. Doğru biçimler yeşil gösterildi: o kutuları tekrar deneyin.',

  'Checkpoint': 'Kontrol noktası',

  'Question {} of {} · {} right to pass': 'Soru {1}/{2} · geçmek için {3} doğru',

  'Worth another look': 'Bir daha bakmaya değer',

  '{} complete!': '{1} tamamlandı!',

  'The way to {} is open. Next up: {}.': '{1} yolu açıldı. Sıradaki: {2}.',

  'That was the last planet. You have crossed the whole system. Wunderbar!': 'Bu son gezegendi. Tüm sistemi geçtiniz. Wunderbar!',

  'Fly to the next planet': 'Sonraki gezegene uç',

  'Checkpoint passed again!': 'Kontrol noktası yine geçildi!',

  'Drill passed!': 'Alıştırma geçildi!',

  'Not quite yet': 'Henüz tam değil',

  'Nice work. Speed comes with repetition.': 'Güzel iş. Hız tekrarla gelir.',

  'You need {} right. {}': '{1} doğru gerekiyor. {2}',

  'jumps to the next gap.': 'sonraki boşluğa geçer.',

  'Want a different text?': 'Farklı bir metin ister misiniz?',

  'Topic (optional), e.g. the gym': 'Konu (isteğe bağlı), ör. spor salonu',

  'Fill in the gaps first': 'Önce boşlukları doldurun',

  '{} of {} right.': '{2} sorudan {1} doğru.',

  'Reading passed!': 'Okuma geçildi!',

  'Back to the planet': 'Gezegene dön',

  'Next: {}': 'Sıradaki: {1}',

  'Do it again': 'Tekrar yap',

  'rule · {} to go': 'kural · {1} kaldı',

  'Rules reviewed!': 'Kurallar tekrar edildi!',

  'These cards are already in your Flashcards deck, so they will come back on schedule.': 'Bu kartlar zaten destenizde, bu yüzden planlandığı gibi geri gelecekler.',

  'Add them to your Flashcards deck and spaced repetition will bring them back just before you forget.': 'Bunları destenize ekleyin; aralıklı tekrar onları tam unutmadan önce geri getirir.',

  'Add {} cards to my Flashcards': '{1} kartı desteme ekle',

  'Briefing done': 'Brifing tamamlandı',

  'Added {} cards to your Flashcards': '{1} kart destenize eklendi',

  '· {} in a row': '· arka arkaya {1}',

  'Drilling': 'Çalışılıyor:',

  'from your Mistake Book. Each mistake is marked learned after 3 days of right answers.': '(Hata Defterinizden). Her hata 3 gün doğru cevaptan sonra öğrenildi olarak işaretlenir.',

  'Back to normal practice': 'Normal alıştırmaya dön',

  'Mistake learned: {}': 'Hata öğrenildi: {1}',

  '{} mistakes marked learned': '{1} hata öğrenildi olarak işaretlendi',

  'Adjective endings': 'Sıfat ekleri',

  'Case triggers': 'Hâli belirleyenler',

  'Combinations': 'Birleşimler',

  'What to drill': 'Ne çalışılsın',

  'Smart mix': 'Akıllı karışım',

  'Your weakest and due skills from everything': 'Her şeyden en zayıf ve tekrar zamanı gelen becerileriniz',

  'Cases': 'Hâller',

  'Keep at least one case on': 'En az bir hâli açık bırakın',

  'Stop sprint': 'Hız turunu durdur',

  '{}-second sprint': '{1} saniyelik hız turu',

  '{} seconds': '{1} saniye',

  '{} answered': '{1} cevaplandı',

  'Back to the drill': 'Alıştırmaya dön',

  'Weak': 'Zayıf',

  'Learning': 'Öğreniliyor',

  'Solid': 'Sağlam',

  'Mastered': 'Ustalaşıldı',

  'Colors show how well you know each one.': 'Renkler her birini ne kadar iyi bildiğinizi gösterir.',

  'Drill these': 'Bunları çalış',

  'Test me': 'Beni test et',

  'Show the table': 'Tabloyu göster',

  'Drill this': 'Bunu çalış',

  'Clear wrong ones': 'Yanlışları temizle',

  '{} of {} right': '{2} kutudan {1} doğru',

  'moves down a column.': 'bir sütun aşağı iner.',

  'Fill in at least one cell first': 'Önce en az bir hücreyi doldurun',

  'Masculine': 'Eril',

  'Feminine': 'Dişil',

  'Neuter': 'Nötr',

  'Plural': 'Çoğul',



  // ---------- server messages ----------

  'No Claude API key yet. Add one under Settings.': 'Henüz Claude API anahtarı yok. Ayarlar\'dan ekleyin.',

  "Couldn't read the AI's response. Please try again.": 'Yapay zekânın cevabı okunamadı. Lütfen tekrar deneyin.',

  'The API key was rejected. Check it under Settings.': 'API anahtarı reddedildi. Ayarlar\'dan kontrol edin.',

  'Permission denied by the API: {}': 'API izin vermedi: {1}',

  "Model '{}' wasn't found. Pick another model under Settings.": "'{1}' modeli bulunamadı. Ayarlar'dan başka bir model seçin.",

  'Rate limited by the API. Wait a minute and try again.': 'API istek sınırına ulaşıldı. Bir dakika bekleyip tekrar deneyin.',

  'The API rejected the request: {}': 'API isteği reddetti: {1}',

  'API error {}: {}': 'API hatası {1}: {2}',

  "Couldn't reach the Claude API. Check your internet connection.": "Claude API'ye ulaşılamadı. İnternet bağlantınızı kontrol edin.",

  'Claude declined this request.': 'Claude bu isteği reddetti.',

  'The response was too long and got cut off. Try asking for fewer items.': 'Cevap çok uzun olduğu için kesildi. Daha az öğe istemeyi deneyin.',

  "That isn't a backup file.": 'Bu bir yedek dosyası değil.',

  "That backup doesn't exist any more.": 'Bu yedek artık mevcut değil.',

  "That file isn't a readable backup.": 'Bu dosya okunabilir bir yedek değil.',

  "That file doesn't look like a backup of this app.": 'Bu dosya bu uygulamanın yedeği gibi görünmüyor.',

  'That file isn\'t a Deutsch lernen backup (it should be a .zip made with "Save backup file").': 'Bu dosya bir Deutsch lernen yedeği değil ("Yedek dosyasını kaydet" ile oluşturulmuş bir .zip olmalı).',

  "That backup file contains things it shouldn't, so it wasn't used.": 'Bu yedek dosyası içermemesi gereken şeyler içeriyor, bu yüzden kullanılmadı.',

  'This planet is still locked.': 'Bu gezegen hâlâ kilitli.',

  'None of these mistakes can be drilled here.': 'Bu hataların hiçbiri burada çalışılamaz.',

  'Book not found': 'Kitap bulunamadı',

  'Chapter not found': 'Bölüm bulunamadı',

  'Please choose a PDF, HTML, Markdown or text file.': 'Lütfen bir PDF, HTML, Markdown veya metin dosyası seçin.',

  "That file couldn't be opened.": 'Dosya açılamadı.',

  "Chapter '{}' has invalid pages ({}-{}).": "'{1}' bölümünün sayfaları geçersiz ({2}-{3}).",

  'Practice set not found': 'Alıştırma seti bulunamadı',

  'Card not found': 'Kart bulunamadı',

  "That review can't be undone any more": 'Bu tekrar artık geri alınamaz',

  'No cards to export.': 'Dışa aktarılacak kart yok.',

  'No cards to send.': 'Gönderilecek kart yok.',

  'Audio not found': 'Ses bulunamadı',

  'The episode script came back empty. Please try again.': 'Bölüm metni boş geldi. Lütfen tekrar deneyin.',

  'Nothing to read.': 'Okunacak bir şey yok.',

  'Pick some mistakes first.': 'Önce birkaç hata seçin.',

  'Choose an audio file.': 'Bir ses dosyası seçin.',

  "That audio format isn't supported. Use MP3, M4A, WAV, OGG or WebM.": 'Bu ses biçimi desteklenmiyor. MP3, M4A, WAV, OGG veya WebM kullanın.',

  'Paste some text or choose a file first.': 'Önce biraz metin yapıştırın veya bir dosya seçin.',

  "That's a lot of text. Import it in smaller pieces.": 'Bu çok fazla metin. Daha küçük parçalar hâlinde içe aktarın.',

  'The text came back without gaps. Please try again.': 'Metin boşluksuz geldi. Lütfen tekrar deneyin.',

  'This chapter is very long. Split it into smaller chapters in the Library first.': 'Bu bölüm çok uzun. Önce Kitaplık\'ta daha küçük bölümlere ayırın.',

  'No Google Gemini API key yet. Add one under Settings to use audio features.': 'Henüz Google Gemini API anahtarı yok. Ses özelliklerini kullanmak için Ayarlar\'dan ekleyin.',

  'Gemini rejected the API key. Check it under Settings.': 'Gemini API anahtarını reddetti. Ayarlar\'dan kontrol edin.',

  'Gemini rate limit reached. Wait a minute and try again.': 'Gemini istek sınırına ulaşıldı. Bir dakika bekleyip tekrar deneyin.',

  'Gemini rejected the request: {}': 'Gemini isteği reddetti: {1}',

  'Gemini error: {}': 'Gemini hatası: {1}',

  "Couldn't reach Gemini: {}": "Gemini'ye ulaşılamadı: {1}",

  "This month's AI budget of ${} has been reached, so AI features are paused until next month.": 'Bu ayın {1} $ yapay zekâ bütçesine ulaşıldı; yapay zekâ özellikleri gelecek aya kadar durduruldu.',

  'Write at least a few sentences (15 words or more) before checking.': 'Kontrol etmeden önce en az birkaç cümle (15 kelime veya daha fazla) yazın.',

  "That piece of writing doesn't exist.": 'Bu yazı mevcut değil.',

  // 2.2: pack library, Anki import, quick plan

  'By topic': 'Konulara göre', 'See all': 'Tümünü gör', 'Hide': 'Gizle',

  'In your deck': 'Destenizde', 'Add {}': '{1} ekle', '{} cards · {} in your deck': '{1} kart · {2} tanesi destenizde',

  '{} cards · you have {}': '{1} kart · {2} tanesi sizde var', 'Opening the library...': 'Kitaplık açılıyor...',

  "Ready-made decks that need no book and no AI. A pack's cards go in behind your other new cards, so your daily new-card limit still applies. Cards you already have are skipped.":

    'Kitap ve yapay zekâ gerektirmeyen hazır desteler. Bir paketin kartları diğer yeni kartlarınızın arkasına eklenir, yani günlük yeni kart sınırınız geçerli kalır. Zaten sahip olduğunuz kartlar atlanır.',

  'Added {} cards. They come up a few a day, after your other new cards.': '{1} kart eklendi. Diğer yeni kartlarınızdan sonra günde birkaç tane gelir.',

  'Removed {} cards': '{1} kart kaldırıldı', 'Remove this pack?': 'Bu paket kaldırılsın mı?', 'Remove all': 'Tümünü kaldır',

  "Removes all of the pack's cards from your deck, including their review history. Press Cancel to remove only the ones you haven't studied yet.":

    'Paketin tüm kartlarını tekrar geçmişiyle birlikte destenizden kaldırır. Yalnızca henüz çalışmadıklarınızı kaldırmak için İptal’e basın.',

  "Remove only the cards you haven't studied?": 'Yalnızca çalışmadığınız kartlar kaldırılsın mı?',

  "Cards you've already reviewed stay in your deck.": 'Tekrar ettiğiniz kartlar destenizde kalır.', 'Remove unstudied cards': 'Çalışılmamış kartları kaldır',

  'Everyday phrases': 'Günlük ifadeler', 'Most common nouns 1': 'En sık isimler 1', 'Most common nouns 2': 'En sık isimler 2',

  'Core verbs': 'Temel fiiller', 'Core adjectives': 'Temel sıfatlar', 'False friends': 'Yalancı eşdeğerler',

  'Family and people': 'Aile ve insanlar', 'Food and drink': 'Yiyecek ve içecek', 'At home': 'Evde', 'Town and travel': 'Şehir ve seyahat',

  'Body and health': 'Vücut ve sağlık', 'Work and school': 'İş ve okul', 'Days, months and seasons': 'Günler, aylar ve mevsimler',

  'Clothes': 'Giysiler', 'Nature and weather': 'Doğa ve hava', 'Feelings': 'Duygular', 'Irregular verbs': 'Düzensiz fiiller',

  'Verbs with the dative': 'Datif alan fiiller', 'Verbs with prepositions': 'Edatlı fiiller', 'Prepositions and their case': 'Edatlar ve halleri',

  'Nouns with their article and plural.': 'Artikelleri ve çoğullarıyla isimler.',

  'Greetings, thanks, asking for help, at the café: the phrases you need first.': 'Selamlaşma, teşekkür, yardım isteme, kafede: önce ihtiyacınız olan ifadeler.',

  'The 300 most common nouns, with der/die/das and the plural. Meanings from Wiktionary.': 'der/die/das ve çoğullarıyla en sık 300 isim. Anlamlar Wiktionary’den.',

  'The next 700 most common nouns.': 'Sonraki en sık 700 isim.',

  "About 160 verbs you'll meet all the time, each with its forms (er geht, ging, ist gegangen).": 'Sürekli karşılaşacağınız yaklaşık 160 fiil, biçimleriyle (er geht, ging, ist gegangen).',

  'About 110 common adjectives, with comparative and superlative.': 'Karşılaştırma ve üstünlük dereceleriyle yaygın sıfatlar.',

  'Strong and mixed verbs: from the infinitive, say the er-form, Präteritum and Perfekt.': 'Güçlü ve karma fiiller: mastardan er-biçimini, Präteritum’u ve Perfekt’i söyleyin.',

  'helfen, danken, gefallen... the verbs whose object is in the dative.': 'helfen, danken, gefallen... nesnesi datif olan fiiller.',

  'warten auf + Akk., Angst haben vor + Dat.: which preposition and which case.': 'warten auf + Akk., Angst haben vor + Dat.: hangi edat ve hangi hal.',

  'Accusative, dative, two-way and genitive prepositions, with examples.': 'Akuzatif, datif, iki yönlü ve genitif edatlar, örnekleriyle.',

  "German words that look English but aren't: bekommen, Gift, Handy...": 'İngilizce gibi görünen ama öyle olmayan Almanca kelimeler: bekommen, Gift, Handy...',

  'Import from Anki': "Anki'den içe aktar", 'Choose a file...': 'Dosya seçin...', 'Importing...': 'İçe aktarılıyor...',

  'Reading {}...': '{1} okunuyor...', 'Tick at least one deck.': 'En az bir deste işaretleyin.',

  "An Anki deck (.apkg), a whole collection (.colpkg), or Anki's Notes in Plain Text export (.txt, also .csv). Text, cloze cards and review progress come across; pictures and sounds don't.":

    "Bir Anki destesi (.apkg), bütün bir koleksiyon (.colpkg) veya Anki'nin düz metin dışa aktarımı (.txt, ayrıca .csv). Metin, boşluk doldurma kartları ve tekrar ilerlemesi aktarılır; resimler ve sesler aktarılmaz.",

  'Imported {} cards.': '{1} kart içe aktarıldı.', 'Imported {} card.': '{1} kart içe aktarıldı.',

  'Quick plan (free)': 'Hızlı plan (ücretsiz)', 'Quick plan · no AI': 'Hızlı plan · yapay zekâsız',

  'Read on: {}, page {}': 'Okumaya devam: {1}, sayfa {2}', 'Mistake Book: {}': 'Hata Defteri: {1}',

  'Nouns: der, die, das and plurals': 'İsimler: der, die, das ve çoğullar', 'Numbers, times and dates': 'Sayılar, saatler ve tarihler',

  'Gap-fills: {}': 'Boşluk doldurma: {1}', 'Declensions: free practice': 'Çekimler: serbest alıştırma', 'Verbs: free practice': 'Fiiller: serbest alıştırma',

  "Reviews done on the day they're due take the least time.": 'Zamanı gelen gün yapılan tekrarlar en az zaman alır.',

  'Fixing a repeated mistake now stops it from setting in.': 'Tekrarlanan bir hatayı şimdi düzeltmek yerleşmesini önler.',

  'Endings and verb forms only become automatic with a little practice every day.': 'Ekler ve fiil biçimleri ancak her gün biraz alıştırmayla otomatikleşir.',

  'A few minutes a day is enough for these to stick.': 'Bunların akılda kalması için günde birkaç dakika yeter.',

  'Working through the book in order keeps everything else connected.': 'Kitabı sırayla çalışmak her şeyi birbirine bağlı tutar.',

  'Grammar in sentences from your own book.': 'Kendi kitabınızdaki cümlelerde dilbilgisi.',

  "Read where you left off and do the exercises on the page. Check them when you're done.": 'Kaldığınız yerden okuyun ve sayfadaki alıştırmaları yapın. Bitince kontrol ettirin.',

  '{} cards are due and {} new ones are waiting. Due cards come first.': '{1} kartın zamanı geldi ve {2} yeni kart bekliyor. Zamanı gelenler önce gelir.',

  // 2.3: five sections and the new Home

  'Home': 'Ana sayfa', 'Learn': 'Öğren', 'Exercises': 'Alıştırmalar', 'Books': 'Kitaplar',

  'AI is on': 'Yapay zekâ açık', 'Turn on AI features': 'Yapay zekâ özelliklerini aç',

  'Today in numbers': 'Bugün rakamlarla', 'Practice more': 'Daha fazla çalış',

  "Start today's session": 'Bugünkü çalışmayı başlat',

  'A plan is put together from your flashcards, mistakes, book and courses.': 'Kartlarınızdan, hatalarınızdan, kitabınızdan ve kurslarınızdan bir plan hazırlanır.',

  "Today's plan is done and your goal is met.": 'Bugünün planı bitti ve hedefinize ulaştınız.',

  "Today's plan is done. Anything extra is a bonus.": 'Bugünün planı bitti. Fazlası artı puan.',

  'Today · {} of {} minutes': 'Bugün · {2} dakikanın {1} dakikası',

  'Today · {} of {} minutes · step {} of {}': 'Bugün · {2} dakikanın {1} dakikası · adım {3}/{4}',

  '{} cards waiting': '{1} kart bekliyor', 'About {} min': 'Yaklaşık {1} dk', 'Nothing due right now': 'Şu anda zamanı gelen yok',

  'Add a pack from the Library tab': 'Kitaplık sekmesinden bir paket ekleyin',

  'Declensions · step {} of {}': 'Çekimler · adım {1}/{2}', 'Course finished · free practice': 'Kurs bitti · serbest alıştırma',

  'Read on from page {}': '{1}. sayfadan okumaya devam', 'Add a textbook': 'Ders kitabı ekle',

  'Any PDF, read and practice inside the app': 'Herhangi bir PDF; uygulamanın içinde okuyun ve çalışın',

  'A session built from your progress, weak spots and flashcards.': 'İlerlemenizden, zayıf noktalarınızdan ve kartlarınızdan oluşturulan bir çalışma.',

  'With Plus, the app picks the models for you: Claude Sonnet for practice sets, marking essays, the coach and scanned pages, and the faster Haiku for everything else.': 'Plus ile modelleri uygulama seçer: alıştırma setleri, kompozisyon değerlendirme, koç ve taranmış sayfalar için Claude Sonnet, diğer her şey için daha hızlı Haiku.',

  'Navigation layout': 'Gezinme düzeni',

  'Pages listed under each section in the sidebar': 'Sayfalar kenar çubuğunda her bölümün altında',

  'Pages as tabs across the top': 'Sayfalar üstte sekmeler olarak',

  'Quick question': 'Kısa bir soru',

  'Share weekly usage numbers to help improve the app': 'Uygulamanın gelişmesine yardım için haftalık kullanım sayılarını paylaş',

  "Days studied, minutes, cards reviewed, exercises answered and lessons finished, once a week. Never your answers, notes or books. Linked to your account only if you're signed in.": 'Çalışılan günler, dakikalar, tekrar edilen kartlar, cevaplanan alıştırmalar ve bitirilen dersler; haftada bir. Cevaplarınız, notlarınız veya kitaplarınız asla gönderilmez. Yalnızca oturum açtıysanız hesabınıza bağlanır.',

  'Anything else? (optional)': 'Eklemek istediğiniz bir şey var mı? (isteğe bağlı)',

  'Thanks for answering!': 'Cevabınız için teşekkürler!',



  'Click an option to see it in the app behind this box.': 'Uygulamada bu kutunun arkasında görmek için bir seçeneğe tıklayın.',

  'Ready-made decks': 'Hazır desteler',
  'Add a ready-made deck': 'Hazır bir deste ekleyin',
  'Plan with AI': 'Yapay zekâyla planla',
  'Could not reach the app. Close Deutsch lernen and open it again. ': "Uygulamaya ulaşılamadı. Deutsch lernen'i kapatıp yeniden açın. ",
  'Add a free Google Gemini key in Settings to hear pronunciation': "Telaffuzu duymak için Ayarlar'a ücretsiz bir Google Gemini anahtarı ekleyin",
  'This needs AI': 'Bunun için yapay zekâ gerekir',
  'The coach is an AI feature: it reads your progress and answers your questions.': 'Koç bir yapay zekâ özelliğidir: ilerlemenizi okur ve sorularınızı yanıtlar.',
  'Listening episodes are written by AI from your chapters, then read aloud using a free Google Gemini key.': 'Dinleme bölümleri bölümlerinizden yapay zekâ ile yazılır, ardından ücretsiz bir Google Gemini anahtarıyla seslendirilir.',
  'AI practice sets are written by AI. The Gap-fills tab is free and works without it.': 'Yapay zekâ alıştırma setlerini yapay zekâ yazar. Boşluk doldurma sekmesi ücretsizdir ve onsuz çalışır.',
  'Help improve the app: share how much I study each week (numbers only, never my answers or notes). You can change this in Settings.': "Uygulamanın gelişmesine yardım edin: her hafta ne kadar çalıştığımı paylaş (yalnızca sayılar; cevaplarım veya notlarım asla). Bunu Ayarlar'dan değiştirebilirsiniz.",
  // account, Plus and cloud backup
  'Account & Plus': 'Hesap ve Plus',
  '(optional with Plus)': '(Plus ile isteğe bağlı)',
  'Loading…': 'Yükleniyor…',
  'Sign in to use Plus: AI features without an API key of your own. Free features never need an account.': "Plus'ı kullanmak için giriş yapın: kendi API anahtarınız olmadan yapay zekâ özellikleri. Ücretsiz özellikler için hiçbir zaman hesap gerekmez.",
  'you@example.com': 'siz@ornek.com',
  'Send again': 'Tekrar gönder',
  'Email me a sign-in link': 'Bana giriş bağlantısı gönder',
  'Code from the email': 'E-postadaki kod',
  'Sign in': 'Giriş yap',
  'We emailed {}. Click the link in the email on this computer, or type the code if the email has one. It may take a minute; check spam too.': '{1} adresine e-posta gönderdik. E-postadaki bağlantıya bu bilgisayarda tıklayın ya da e-postada kod varsa onu yazın. Gelmesi bir dakika sürebilir; istenmeyen e-postalar klasörüne de bakın.',
  'Signed in as': 'Giriş yapılan hesap:',
  'Free': 'Ücretsiz',
  "{}% of this month's AI allowance used": 'Bu ayki yapay zekâ hakkının %{1} kadarı kullanıldı',
  'Your own API key is saved, so the app uses it instead of Plus. Use “Remove API key” at the bottom of Settings to switch to Plus.': "Kendi API anahtarınız kayıtlı olduğu için uygulama Plus yerine onu kullanır. Plus'a geçmek için Ayarlar'ın en altındaki “API anahtarını kaldır” düğmesini kullanın.",
  'AI features run through Plus. No API key needed.': 'Yapay zekâ özellikleri Plus üzerinden çalışır. API anahtarı gerekmez.',
  'Plus is coming soon:': 'Plus yakında geliyor:',
  "AI features with no API key of your own, plus cloud backup. You'll be able to upgrade right here.": 'kendi API anahtarınız olmadan yapay zekâ özellikleri ve bulut yedekleme. Yükseltmeyi doğrudan buradan yapabileceksiniz.',
  'Get Plus for AI features with no API key of your own. Cancel any time.': "Kendi API anahtarınız olmadan yapay zekâ özellikleri için Plus'a geçin. İstediğiniz zaman iptal edebilirsiniz.",
  'Upgrade: $79 / year': 'Yükselt: 79 $ / yıl',
  '$9.99 / month': '9,99 $ / ay',
  "Checkout opens in your browser. When you're done, come back and press Refresh.": "Ödeme sayfası tarayıcınızda açılır. Bitirince buraya dönüp Yenile'ye basın.",
  'Offline: showing the last known status.': 'Çevrimdışı: bilinen son durum gösteriliyor.',
  'Manage subscription': 'Aboneliği yönet',
  'Refresh': 'Yenile',
  'Sign out': 'Çıkış yap',
  'Delete account': 'Hesabı sil',
  'Email sent': 'E-posta gönderildi',
  'Signed in': 'Giriş yapıldı',
  'Signed out': 'Çıkış yapıldı',
  'Account deleted': 'Hesap silindi',
  'Plus is active. Thank you!': 'Plus etkin. Teşekkürler!',
  'Delete your account?': 'Hesabınız silinsin mi?',
  'This cancels any Plus subscription right away and removes your sign-in, Plus status, usage records and cloud backups from our server. Your study data on this computer is not touched.': 'Bu işlem Plus aboneliğinizi hemen iptal eder; giriş bilgilerinizi, Plus durumunuzu, kullanım kayıtlarınızı ve bulut yedeklerinizi sunucumuzdan kaldırır. Bu bilgisayardaki çalışma verilerinize dokunulmaz.',
  'Loading cloud backup…': 'Bulut yedeği yükleniyor…',
  'Cloud backup': 'Bulut yedekleme',
  'Back up my study data to the cloud every day': 'Çalışma verilerimi her gün buluta yedekle',
  'Your progress, flashcards, answers and notes, kept safe on our server and restorable on any computer where you sign in. Book files (PDFs) stay on this computer. The newest {} backups are kept.': "İlerlemeniz, kartlarınız, cevaplarınız ve notlarınız sunucumuzda güvenle saklanır ve giriş yaptığınız her bilgisayarda geri yüklenebilir. Kitap dosyaları (PDF'ler) bu bilgisayarda kalır. En yeni {1} yedek saklanır.",
  'No cloud backups yet.': 'Henüz bulut yedeği yok.',
  'Daily cloud backup is on': 'Günlük bulut yedekleme açık',
  'Daily cloud backup is off': 'Günlük bulut yedekleme kapalı',
  'Backing up…': 'Yedekleniyor…',
  'Backed up to the cloud': 'Buluta yedeklendi',
  'Restore the cloud backup from {}?': '{1} tarihli bulut yedeği geri yüklensin mi?',
  'Your study data on this computer (answers, cards, progress) is replaced by the backup. What you have now is backed up on this computer first, so you can switch back under Backups.': 'Bu bilgisayardaki çalışma verileriniz (cevaplar, kartlar, ilerleme) yedekteki verilerle değiştirilir. Şu anki verileriniz önce bu bilgisayarda yedeklenir; böylece Yedekler bölümünden geri dönebilirsiniz.',
  'Cloud backup restored. Reloading...': 'Bulut yedeği geri yüklendi. Yeniden yükleniyor...',
  'Get Plus under Settings → Account & Plus, or add your own Claude API key.': "Plus'ı Ayarlar → Hesap ve Plus bölümünden alın ya da kendi Claude API anahtarınızı ekleyin.",
  'Plus (coming soon) will include it with nothing to set up. Until then you can add your own Claude API key.': 'Plus (yakında) bunu hiçbir kurulum gerektirmeden içerecek. O zamana kadar kendi Claude API anahtarınızı ekleyebilirsiniz.',
  'Enter a valid email address.': 'Geçerli bir e-posta adresi girin.',
  "Couldn't reach the account server. Check your internet connection.": 'Hesap sunucusuna ulaşılamadı. İnternet bağlantınızı kontrol edin.',
  'Too many sign-in emails just now. Wait a minute and try again.': 'Az önce çok fazla giriş e-postası gönderildi. Bir dakika bekleyip tekrar deneyin.',
  "Couldn't send the code: {}": 'Kod gönderilemedi: {1}',
  'Enter the code from the email.': 'E-postadaki kodu girin.',
  "That code didn't work or has expired. Request a new one.": 'Bu kod çalışmadı ya da süresi doldu. Yeni bir kod isteyin.',
  'The sign-in link was incomplete. Request a new one.': 'Giriş bağlantısı eksikti. Yeni bir bağlantı isteyin.',
  'That sign-in link has expired. Request a new one.': 'Bu giriş bağlantısının süresi doldu. Yeni bir bağlantı isteyin.',
  "This sign-in link wasn't requested from this app. Ask for a new one under Settings → Account & Plus.": 'Bu giriş bağlantısı bu uygulamadan istenmedi. Ayarlar → Hesap ve Plus bölümünden yeni bir bağlantı isteyin.',
  'Sign in first.': 'Önce giriş yapın.',
  "You're not signed in.": 'Giriş yapmadınız.',
  "Couldn't open subscription settings. Try again later.": 'Abonelik ayarları açılamadı. Daha sonra tekrar deneyin.',
  "Couldn't reach the account server, so the account wasn't deleted. Check your internet connection.": 'Hesap sunucusuna ulaşılamadığı için hesap silinmedi. İnternet bağlantınızı kontrol edin.',
  "Couldn't cancel your subscription, so the account wasn't deleted. Try again later.": 'Aboneliğiniz iptal edilemediği için hesap silinmedi. Daha sonra tekrar deneyin.',
  "Couldn't remove your cloud backups, so the account wasn't deleted: {}": 'Bulut yedekleriniz kaldırılamadığı için hesap silinmedi: {1}',
  "Couldn't reach the account server. Your subscription is canceled and your cloud backups are deleted; try Delete account again to finish.": "Hesap sunucusuna ulaşılamadı. Aboneliğiniz iptal edildi ve bulut yedekleriniz silindi; işlemi bitirmek için Hesabı sil'i tekrar deneyin.",
  "Couldn't delete the account: {}": 'Hesap silinemedi: {1}',
  'Sign in under Settings → Account & Plus to use cloud backup.': 'Bulut yedeklemeyi kullanmak için Ayarlar → Hesap ve Plus bölümünden giriş yapın.',
  "Couldn't reach the backup server. Check your internet connection.": 'Yedekleme sunucusuna ulaşılamadı. İnternet bağlantınızı kontrol edin.',
  "That isn't a cloud backup.": 'Bu bir bulut yedeği değil.',
  "That cloud backup is damaged and wasn't used.": 'Bu bulut yedeği bozuk olduğu için kullanılmadı.',
  'AI features need Deutsch lernen Plus or your own Claude API key. Both are under Settings.': "Yapay zekâ özellikleri için Deutsch lernen Plus ya da kendi Claude API anahtarınız gerekir. İkisi de Ayarlar'da.",
  'Your sign-in has expired. Sign in again under Settings → Account.': 'Girişinizin süresi doldu. Ayarlar → Hesap ve Plus bölümünden tekrar giriş yapın.',
  'AI features need Deutsch lernen Plus, or your own Claude API key under Settings.': "Yapay zekâ özellikleri için Deutsch lernen Plus ya da Ayarlar'da kendi Claude API anahtarınız gerekir.",
  "You've reached this month's AI limit for Plus. AI features come back at the start of next month; everything else keeps working.": "Plus'ın bu ayki yapay zekâ sınırına ulaştınız. Yapay zekâ özellikleri gelecek ayın başında geri gelir; diğer her şey çalışmaya devam eder.",
  'The AI service is having trouble. Please try again later.': 'Yapay zekâ hizmetinde bir sorun var. Lütfen daha sonra tekrar deneyin.',
  "Couldn't list your cloud backups: cloud backup is part of Plus.": "Bulut yedekleriniz listelenemedi: bulut yedekleme Plus'ın bir parçasıdır.",
  "Couldn't list your cloud backups ({}). Try again later.": 'Bulut yedekleriniz listelenemedi ({1}). Daha sonra tekrar deneyin.',
  "Couldn't remove old cloud backups: cloud backup is part of Plus.": "Eski bulut yedekleri kaldırılamadı: bulut yedekleme Plus'ın bir parçasıdır.",
  "Couldn't remove old cloud backups ({}). Try again later.": 'Eski bulut yedekleri kaldırılamadı ({1}). Daha sonra tekrar deneyin.',
  "Couldn't save the cloud backup: cloud backup is part of Plus.": "Bulut yedeği kaydedilemedi: bulut yedekleme Plus'ın bir parçasıdır.",
  "Couldn't save the cloud backup ({}). Try again later.": 'Bulut yedeği kaydedilemedi ({1}). Daha sonra tekrar deneyin.',
  "Couldn't download that cloud backup: cloud backup is part of Plus.": "Bu bulut yedeği indirilemedi: bulut yedekleme Plus'ın bir parçasıdır.",
  "Couldn't download that cloud backup ({}). Try again later.": 'Bu bulut yedeği indirilemedi ({1}). Daha sonra tekrar deneyin.',

  // ---- Plus payments through Stripe: messages from the billing server ----
  "Couldn't open checkout. Try again later.": 'Ödeme sayfası açılamadı. Daha sonra tekrar deneyin.',
  "Checkout isn't available yet. Try again later.": 'Ödeme henüz kullanılamıyor. Daha sonra tekrar deneyin.',
  'You already have Plus. Use Manage subscription to change or cancel it.': "Zaten Plus'a sahipsiniz. Değiştirmek veya iptal etmek için Aboneliği yönet'i kullanın.",
  "There's no subscription on this account yet.": 'Bu hesapta henüz bir abonelik yok.',
  "Couldn't cancel the subscription. Try again, or cancel it from Manage subscription.": "Abonelik iptal edilemedi. Tekrar deneyin ya da Aboneliği yönet'ten iptal edin.",
  'Sign in again.': 'Tekrar giriş yapın.',
  // ---------- Trust: AI-written labels, flashcard retention (FSRS), "Export all my data" ----------
  'AI-written': 'Yapay zekâ yazdı',
  'Written by AI. It may contain mistakes.': 'Bunu yapay zekâ yazdı. Hatalar içerebilir.',
  'Core lessons and drills are written by people and checked by rules. AI is optional, and anything it writes is labeled “AI-written”.': 'Temel dersler ve alıştırmalar insanlar tarafından yazılır ve kurallarla denetlenir. Yapay zekâ isteğe bağlıdır; yazdığı her şey “Yapay zekâ yazdı” etiketini taşır.',
  'Flashcard retention': 'Kartlarda hatırlama hedefi',
  '80% · fewer reviews': '%80 · daha az tekrar',
  '90% · recommended': '%90 · önerilen',
  '95% · more reviews': '%95 · daha çok tekrar',
  'Flashcard retention: how sure you want to be of remembering a card when it comes back. Higher means more reviews.': 'Kart hatırlama oranı: bir kart yeniden karşınıza çıktığında onu ne kadar kesin hatırlamak istediğiniz. Daha yüksek değer, daha çok tekrar demektir.',
  'Export all my data': 'Tüm verilerimi dışa aktar',
  'A .zip you can open anywhere: a copy of your study database, spreadsheets (CSV) of your flashcards, known words, writing, mistakes and study history, and your imported books and audio. Your API keys are never included.': 'Her yerde açabileceğiniz bir .zip dosyası: çalışma veritabanınızın bir kopyası; kartlarınızın, bildiğiniz kelimelerin, yazılarınızın, hatalarınızın ve çalışma geçmişinizin tabloları (CSV); içe aktardığınız kitaplar ve sesler. API anahtarlarınız asla dahil edilmez.',
  'Preparing your data. With many books this can take a moment...': 'Verileriniz hazırlanıyor. Çok sayıda kitap varsa bu biraz sürebilir...',
  // ----- Progress page: honest measurement, weekly goal, level check -----
  'Progress': 'İlerleme',
  'What you can really do, measured': 'Gerçekte neler yapabildiğiniz, ölçülmüş hâliyle',
  '{} of {} days this week': 'Bu hafta {1} / {2} gün',
  'Where you stand': 'Neredesiniz',
  "The evidence says you're ready for {}.": 'Kanıtlar {1} seviyesine hazır olduğunuzu gösteriyor.',
  'Set my level to {}': 'Seviyemi {1} yap',
  "What's holding you back most:": 'Sizi en çok geride tutan:',
  'Not enough evidence yet for an overall picture. It fills in as you study, or take the level check below.': 'Genel bir tablo için henüz yeterli kanıt yok. Çalıştıkça dolacak; isterseniz aşağıdaki seviye kontrolünü de yapabilirsiniz.',
  'Your level setting: {}': 'Seviye ayarınız: {1}',
  'Not enough data yet': 'Henüz yeterli veri yok',
  'Below A1': "A1'in altında",
  'Not enough data yet: fewer than 30 words known or being learned. Flashcards, lessons and reading add words here.': 'Henüz yeterli veri yok: bilinen veya öğrenilmekte olan kelime sayısı 30’dan az. Kartlar, dersler ve okuma buraya kelime ekler.',
  'From your level check on {}.': '{1} tarihli seviye kontrolünüze göre.',
  '{} known and {} being learned of the {} most common German words ({}%).': 'En yaygın {3} Almanca kelimeden {1} tanesini biliyorsunuz, {2} tanesini öğreniyorsunuz (%{4}).',
  'Not enough data yet: fewer than 30 declension and verb answers in the last {} days.': 'Henüz yeterli veri yok: son {1} günde çekim ve fiil alıştırmalarında 30’dan az cevap var.',
  'Based on {} declension and verb answers in the last {} days. An area counts as solid at 80% right over 10 or more answers.': 'Son {2} gündeki {1} çekim ve fiil cevabına dayanıyor. Bir konu, en az 10 cevapta %80 doğruyla sağlam sayılır.',
  'No texts yet. Texts you write on the Writing page (marked by AI) are counted here.': 'Henüz metin yok. Yazma sayfasında yazdığınız (yapay zekâ tarafından değerlendirilen) metinler burada sayılır.',
  '{} of {} texts passed at its level (marked by AI). One text is a first sign, not proof.': '{2} metinden {1} tanesi kendi seviyesinde geçti (yapay zekâ değerlendirdi). Tek bir metin kanıt değil, ilk işarettir.',
  '{} of {} texts passed at their level (marked by AI).': '{2} metinden {1} tanesi kendi seviyesinde geçti (yapay zekâ değerlendirdi).',
  '{} of {} texts read with 90% or more of the words known.': '{2} metinden {1} tanesi kelimelerinin %90 veya fazlası bilinerek okundu.',
  'Not enough data yet: reading is estimated from your vocabulary for now.': 'Henüz yeterli veri yok: okuma şimdilik kelime bilginizden tahmin ediliyor.',
  'Estimated from your vocabulary: comfortable reading is mostly a matter of knowing the words.': 'Kelime bilginizden tahmin edildi: rahat okumak büyük ölçüde kelimeleri bilmeye bağlıdır.',
  'To reach {}: about {} more of the {} most common words.': '{1} için: en yaygın {3} kelimeden yaklaşık {2} tane daha.',
  'You know most of the common words. Reading widely moves you further.': 'Yaygın kelimelerin çoğunu biliyorsunuz. Bol okumak sizi daha ileri taşır.',
  'The drills go up to B2. Writing and reading take it further.': 'Alıştırmalar B2’ye kadar gider. Yazma ve okuma sizi daha ileri taşır.',
  'To reach {}: make these areas solid in Declensions and Verbs.': '{1} için: bu konuları Çekimler ve Fiiller bölümlerinde sağlamlaştırın.',
  'To reach {}: pass two texts at {} on the Writing page.': '{1} için: Yazma sayfasında {2} seviyesinde iki metni geçin.',
  'Read texts a level higher until 90% of their words feel familiar.': 'Kelimelerinin %90’ı tanıdık gelene kadar bir üst seviyedeki metinleri okuyun.',
  'Grows with your vocabulary.': 'Kelime bilginizle birlikte büyür.',
  'Articles: nominative and accusative': 'Artikeller: Nominativ ve Akkusativ',
  'Pronouns: accusative': 'Zamirler: Akkusativ',
  'Present tense': 'Şimdiki zaman (Präsens)',
  'Articles: dative': 'Artikeller: Dativ',
  'Pronouns: dative and reflexive': 'Zamirler: Dativ ve dönüşlü',
  'Prepositions and their cases': 'Edatlar ve hâlleri',
  'Separable verbs': 'Ayrılabilen fiiller',
  'Relative pronouns and wer/wen/wem': 'İlgi zamirleri ve wer/wen/wem',
  'Futur I and Konjunktiv II': 'Futur I ve Konjunktiv II',
  'Genitive': 'Genitiv',
  'Plusquamperfekt and Futur II': 'Plusquamperfekt ve Futur II',
  'Top {}': 'İlk {1}',
  'Accuracy per case appears once you practice declensions.': 'Hâl başına doğruluk, çekim alıştırması yaptıkça görünür.',
  'Accuracy per case': 'Hâl başına doğruluk',
  '{} answers': '{1} cevap',
  'The graph fills in day by day.': 'Grafik gün gün dolacak.',
  'Known words over time: {} now': 'Zaman içinde bilinen kelimeler: şu an {1}',
  'Words you know': 'Bildiğiniz kelimeler',
  'known': 'biliniyor',
  'being learned': 'öğreniliyor',
  'A word counts as known when its flashcard has reached a 21-day interval, or when you mark it known yourself.': 'Bir kelime, kartı 21 günlük aralığa ulaştığında ya da siz onu bilinen olarak işaretlediğinizde bilinen sayılır.',
  'Goal reached for this week. Anything more is a bonus.': 'Bu haftanın hedefine ulaştınız. Fazlası ikramiye.',
  'Rest days are part of learning. Missing a day never resets anything.': 'Dinlenme günleri öğrenmenin bir parçasıdır. Bir günü atlamak hiçbir şeyi sıfırlamaz.',
  'Change the weekly goal in Settings': "Haftalık hedefi Ayarlar'dan değiştirin",
  // Home, Progress, Coach, Settings and the app shell: polish
  'Review flashcards': 'Kartları tekrar et',
  'Read a text': 'Bir metin oku',
  'Practice declensions': 'Çekimleri çalış',
  'Practice verbs': 'Fiilleri çalış',
  'Write a text': 'Bir metin yaz',
  'Weekly goal: {} days': 'Haftalık hedef: {1} gün',
  '{} of {} days': '{2} günlük hedefin {1} günü',
  'Show all {}': 'Tümünü göster ({1})',
  'Click to close': 'Kapatmak için tıklayın',
  'You have unsaved changes': 'Kaydedilmemiş değişiklikleriniz var',
  'Discard': 'Vazgeç',
  'Use ↑ ↓ to choose and Enter to go on': '↑ ↓ ile seçin, Enter ile devam edin',
  'Use ↑ ↓ to move, Space to tick a pack and Enter to start': '↑ ↓ ile gezinin, Boşluk ile paket seçin, Enter ile başlayın',
  'Mon': 'Pzt', 'Tue': 'Sal', 'Wed': 'Çar', 'Thu': 'Per', 'Fri': 'Cum', 'Sat': 'Cmt', 'Sun': 'Paz',
  'Level check': 'Seviye kontrolü',
  "Words, cases and verb forms. The questions get harder when you're right and easier when you're not.": 'Kelimeler, hâller ve fiil biçimleri. Doğru bildikçe sorular zorlaşır, bilemediğinizde kolaylaşır.',
  'Start the level check': 'Seviye kontrolünü başlat',
  'Want to see where you are? The level check takes about 10 minutes. It is optional and uses no AI.': 'Nerede olduğunuzu görmek ister misiniz? Seviye kontrolü yaklaşık 10 dakika sürer. İsteğe bağlıdır ve yapay zekâ kullanmaz.',
  'Your last level check was {} days ago. Take a new one if you like: about 10 minutes, no AI.': 'Son seviye kontrolünüz {1} gün önceydi. İsterseniz yenisini yapabilirsiniz: yaklaşık 10 dakika, yapay zekâ yok.',
  'Last check {} days ago. A new one makes most sense after about a month.': 'Son kontrol {1} gün önce. Yenisi yaklaşık bir ay sonra en anlamlı olur.',
  'Your last check was today. A new one makes most sense after about a month.': 'Son kontrolünüz bugündü. Yenisi yaklaşık bir ay sonra en anlamlı olur.',
  'Overall': 'Genel',
  'Parts': 'Bölümler',
  'Right': 'Doğru',
  'Date': 'Tarih',
  'Question {} of {}': 'Soru {1} / {2}',
  'Cases and articles': 'Hâller ve artikeller',
  'Verb forms': 'Fiil biçimleri',
  'Stop the check': 'Kontrolü bırak',
  'What does this word mean?': 'Bu kelime ne anlama geliyor?',
  'Write the verb form in the {}.': 'Fiili {1} zamanında yazın.',
  'Fill the gap with the words below, in the right form.': 'Boşluğu aşağıdaki kelimelerle, doğru biçimde doldurun.',
  'Right.': 'Doğru.',
  'Not quite. The answer:': 'Tam değil. Cevap:',
  'See the result': 'Sonucu gör',
  'Your result': 'Sonucunuz',
  'Your level setting is {}. This check suggests {}.': 'Seviye ayarınız {1}. Bu kontrol {2} gösteriyor.',
  'Keep {}': '{1} kalsın',
  'Back to Progress': "İlerleme'ye dön",
  '{} of {} right. One check is a snapshot, not a verdict: it is one of several signs on this page.': '{2} sorudan {1} doğru. Tek bir kontrol kesin hüküm değil, anlık bir görüntüdür: bu sayfadaki işaretlerden yalnızca biridir.',
  'Level set to {}': 'Seviye {1} yapıldı',
  'words known': 'bilinen kelime',
  'Weekly goal': 'Haftalık hedef',
  '{} days a week': 'Haftada {1} gün',
  'The weekly goal is the number of days you mean to study. Rest days are normal: missing a day never resets anything. The app never sends reminders.': 'Haftalık hedef, çalışmayı düşündüğünüz gün sayısıdır. Dinlenme günleri normaldir: bir günü atlamak hiçbir şeyi sıfırlamaz. Uygulama asla hatırlatma göndermez.',
  'This level check is already finished.': 'Bu seviye kontrolü zaten bitti.',
  // 3.0: reading room (graded texts, your own texts, AI stories, read aloud)
  'Reading room': 'Okuma odası',
  'Comprehensible input at your level': 'Seviyenize uygun, anlaşılır okumalar',
  'Opening the reading room...': 'Okuma odası açılıyor...',
  'Opening the text...': 'Metin açılıyor...',
  'AI-written': 'Yapay zekâ yazdı',
  'Your text': 'Sizin metniniz',
  'Your texts': 'Metinleriniz',
  'Good next read': 'Sıradaki iyi okuma',
  'Good next reads': 'Sıradaki iyi okumalar',
  'You know 90 to 98% of the words in these.': "Bunlardaki kelimelerin %90 ile %98'ini biliyorsunuz.",
  'You know {}% of the words': 'Kelimelerin %{1} kadarını biliyorsunuz',
  '{} words · about {} min': '{1} kelime · yaklaşık {2} dk',
  'All': 'Tümü',
  'Finished': 'Bitti',
  'You learn most from texts where you already know 90 to 98% of the words: easy enough to enjoy, with a few new words to pick up.': "En çok, kelimelerinin %90 ile %98'ini zaten bildiğiniz metinlerden öğrenirsiniz: keyifle okunacak kadar kolaydırlar ve öğrenilecek birkaç yeni kelime içerirler.",
  "New words are highlighted. Click a word to look it up and mark it as known, learning or ignored. Your choices update every text's numbers.": 'Yeni kelimeler vurgulanır. Bir kelimeye tıklayıp anlamına bakın ve onu bilinen, öğrenilen ya da yok sayılan olarak işaretleyin. Seçimleriniz tüm metinlerin oranlarını günceller.',
  'You have finished {} texts.': '{1} metni bitirdiniz.',
  'Nothing finished yet.': 'Henüz bitirdiğiniz bir metin yok.',
  'Nothing finished yet': 'Henüz bitirilen metin yok',
  'No texts here yet': 'Burada henüz metin yok',
  'Add your own text on the left.': 'Kendi metninizi soldan ekleyin.',
  'Add your own text': 'Kendi metninizi ekleyin',
  'Paste a German text or import a .txt file. It stays on this computer.': 'Almanca bir metin yapıştırın ya da bir .txt dosyası içe aktarın. Metin bu bilgisayarda kalır.',
  'Optional': 'İsteğe bağlı',
  'Not set': 'Belirtilmedi',
  'Text': 'Metin',
  'Topic': 'Konu',
  'Paste your text here': 'Metninizi buraya yapıştırın',
  'Import .txt': '.txt içe aktar',
  '{} / {} characters': '{1} / {2} karakter',
  'Recently finished': 'Son bitirilenler',
  'Write me a story': 'Bana bir hikâye yaz',
  'The AI writes a short story at your level, mostly from words you know or are learning, with a few new ones. It is saved with your texts and labeled AI-written.': 'Yapay zekâ, seviyenize uygun kısa bir hikâye yazar: çoğunlukla bildiğiniz ya da öğrendiğiniz kelimelerle, birkaç da yeni kelimeyle. Hikâye metinlerinizle birlikte kaydedilir ve "Yapay zekâ yazdı" etiketiyle gösterilir.',
  'e.g. a day at the lake, a job interview': 'örn. gölde bir gün, bir iş görüşmesi',
  'With AI turned on (Plus or your own Claude API key), the reading room can also write stories for you from the words you know.': 'Yapay zekâ açıkken (Plus ya da kendi Claude API anahtarınızla) okuma odası, bildiğiniz kelimelerden sizin için hikâyeler de yazabilir.',
  'Paste or import a text first.': 'Önce bir metin yapıştırın ya da içe aktarın.',
  'Saving...': 'Kaydediliyor...',
  'Text saved': 'Metin kaydedildi',
  'Writing your story...': 'Hikâyeniz yazılıyor...',
  'Rename this text': 'Bu metni yeniden adlandırın',
  'Delete this text?': 'Bu metin silinsin mi?',
  'It is removed from your reading room. Words you marked stay marked.': 'Metin okuma odanızdan kaldırılır. İşaretlediğiniz kelimeler işaretli kalır.',
  'Text deleted': 'Metin silindi',
  'This file is too big. Import a text under 20,000 characters.': 'Bu dosya çok büyük. 20.000 karakterden kısa bir metin içe aktarın.',
  'Only the first 20,000 characters were kept.': 'Yalnızca ilk 20.000 karakter alındı.',
  'AI-written. It may contain mistakes, so trust the dictionary over the story if they disagree.': 'Yapay zekâ yazdı. Hata içerebilir; hikâye ile sözlük çelişirse sözlüğe güvenin.',
  'Finished reading?': 'Okumayı bitirdiniz mi?',
  '{} words in this text are still new to you.': 'Bu metindeki {1} kelime sizin için hâlâ yeni.',
  'You know every word in this text.': 'Bu metindeki her kelimeyi biliyorsunuz.',
  "I've finished this text": 'Bu metni bitirdim',
  'Mark the remaining new words as known?': 'Kalan yeni kelimeler bilinen olarak işaretlensin mi?',
  'Only do this if you understood them. You can change any word later by clicking it.': 'Bunu yalnızca onları anladıysanız yapın. Herhangi bir kelimeyi daha sonra üzerine tıklayarak değiştirebilirsiniz.',
  'Mark them as known': 'Bilinen olarak işaretle',
  'Back to the reading room': 'Okuma odasına dön',
  'When I finish a text, mark its remaining new words as known automatically': 'Bir metni bitirdiğimde kalan yeni kelimeleri otomatik olarak bilinen diye işaretle',
  'Well done! Saved as finished.': 'Tebrikler! Bitirildi olarak kaydedildi.',
  '{} words marked as known': '{1} kelime bilinen olarak işaretlendi',
  'new': 'yeni', 'seen': 'görüldü', 'learning': 'öğreniliyor', 'known': 'biliniyor',
  'Keys on a word: K known · L learning · I ignore · F flashcard': 'Kelimedeyken tuşlar: K biliniyor · L öğreniliyor · I yok say · F kart ekle',

  'Click any word to look it up and mark how well you know it. With the keyboard: Tab into the text, then use the arrow keys and Enter.': "Anlamına bakmak ve ne kadar iyi bildiğinizi işaretlemek için herhangi bir kelimeye tıklayın. Klavyeyle: Tab ile metne geçin, sonra ok tuşlarını ve Enter'ı kullanın.",
  'Dictionary form:': 'Sözlük biçimi:',
  'Known': 'Biliniyor',
  'Ignore': 'Yok say',
  'Looking it up...': 'Sözlükte aranıyor...',
  'Add flashcard': 'Kart ekle',
  'Read aloud from here': 'Buradan itibaren sesli oku',
  "This word isn't in the built-in dictionary. Names and rare words often aren't; you can mark it as ignored.": 'Bu kelime yerleşik sözlükte yok. İsimler ve nadir kelimeler çoğu zaman bulunmaz; bu kelimeyi yok sayılan olarak işaretleyebilirsiniz.',
  'In your flashcards': 'Kartlarınızda var',
  'Type the meaning of "{}" for the card': '"{1}" kelimesinin anlamını kart için yazın',
  'No dictionary meaning to put on the card. Make it under Flashcards instead.': 'Karta yazılacak bir sözlük anlamı yok. Kartı bunun yerine Kartlar bölümünde oluşturun.',
  'This word is already in your flashcards': 'Bu kelime zaten kartlarınızda var',
  'Asking the AI...': 'Yapay zekâya soruluyor...',
  'Read aloud': 'Sesli oku',
  'Pause': 'Duraklat',
  'From the start': 'Baştan',
  'Start again from the beginning': 'En baştan yeniden başlat',
  'Speed': 'Hız',
  'Voice': 'Ses',
  'Computer voice (free, offline)': 'Bilgisayarın sesi (ücretsiz, çevrimdışı)',
  'Google Gemini voice (online)': 'Google Gemini sesi (çevrimiçi)',
  'German voice': 'Almanca ses',
  'No German voice is installed on this computer, so it can’t read aloud yet. On Windows: Settings → Time & language → Speech → Add voices → Deutsch (Deutschland). On a Mac: System Settings → Accessibility → Spoken Content → System voice → Manage Voices → German. Then restart the app.': "Bu bilgisayarda Almanca bir ses yüklü olmadığı için henüz sesli okunamıyor. Windows'ta: Ayarlar → Saat ve dil → Konuşma → Ses ekle → Deutsch (Deutschland). Mac'te: Sistem Ayarları → Erişilebilirlik → Sesli İçerik → Sistem sesi → Sesleri Yönet → Almanca. Ardından uygulamayı yeniden başlatın.",
  'This window can’t read text aloud.': 'Bu pencere metni sesli okuyamıyor.',
  'You can use the Google Gemini voice instead.': 'Bunun yerine Google Gemini sesini kullanabilirsiniz.',
  'The voice stopped: {}': 'Ses durdu: {1}',
  "That text wasn't found.": 'Bu metin bulunamadı.',
  'This text is too long. The limit is 20,000 characters (about 3,000 words), so split it into parts.': 'Bu metin çok uzun. Sınır 20.000 karakterdir (yaklaşık 3.000 kelime); metni bölümlere ayırın.',
  'There are no words in this text.': 'Bu metinde hiç kelime yok.',
  "Texts from the built-in library can't be changed.": 'Yerleşik kitaplıktaki metinler değiştirilemez.',
  'Give the text a title.': 'Metne bir başlık verin.',
  'Email': 'E-posta', 'Messages': 'Mesajlar', 'Magazine': 'Dergi yazısı', 'Recipe': 'Tarif', 'Mystery': 'Polisiye',
  'Daily life': 'Günlük yaşam', 'Family': 'Aile', 'Food': 'Yemek', 'Housing': 'Konut', 'Shopping': 'Alışveriş',
  'Free time': 'Boş zaman', 'Cities': 'Şehirler', 'Animals': 'Hayvanlar', 'Weather': 'Hava durumu', 'Travel': 'Seyahat',
  'Health': 'Sağlık', 'Work': 'İş', 'Celebrations': 'Kutlamalar', 'Culture': 'Kültür', 'Environment': 'Çevre',
  'Art': 'Sanat', 'Life stories': 'Hayat hikâyeleri', 'Dreams': 'Hayaller',
  // ---------- Grammar handbook, gender rules, typed word order (grammar.js, declensions.js, mistakes.js) ----------
  'Every rule explained, A1 to B1': 'Her kural açıklamalı, A1–B1',
  'Search a topic or a German word (wegen, dessen)': 'Bir konu ya da Almanca bir kelime arayın (wegen, dessen)',
  'Search the grammar': 'Dilbilgisinde ara',
  'All levels': 'Tüm seviyeler',
  '1 topic': '1 konu',
  '{} topics': '{1} konu',
  'Nothing found. Try a German word (wegen, dessen) or a topic (dative, Perfekt).': 'Hiçbir şey bulunamadı. Almanca bir kelime (wegen, dessen) ya da bir konu (Dativ, Perfekt) deneyin.',
  'Opening...': 'Açılıyor...',
  'This topic could not be opened': 'Bu konu açılamadı',
  'Try it': 'Alıştırma yap',
  'Grammar handbook: {}': 'Dilbilgisi el kitabı: {1}',
  'In the course:': 'Kursta:',
  'Open this topic in the Grammar handbook (Alt+H)': 'Bu konuyu Dilbilgisi el kitabında aç (Alt+H)',
  "Practice this in the app's free drills.": 'Bunu uygulamanın ücretsiz alıştırmalarında çalışın.',
  'Examples': 'Örnekler',
  'Common mistakes': 'Sık yapılan hatalar',
  'For Turkish speakers': 'Türkçe konuşanlar için',
  'Other topics': 'Diğer konular',
  'Explain this': 'Bunu açıkla',
  'Hide the table': 'Tabloyu gizle',
  'Gender rules': 'Cinsiyet kuralları',
  '{} of {} rules mastered': '{2} kuraldan {1} tanesi öğrenildi',
  'After every answer you see the rule that predicts the noun. Pick a rule to practise only its nouns.': 'Her cevaptan sonra ismi öngören kuralı görürsünüz. Yalnızca o kuralın isimlerini çalışmak için bir kural seçin.',
  'Exceptions:': 'İstisnalar:',
  'Back to all nouns': 'Bütün isimlere dön',
  'No rule, learned by heart: {} right': 'Kural yok, ezberden: {1} doğru',
  'All the rules in the Grammar handbook': 'Bütün kurallar Dilbilgisi el kitabında',
  'Answer by': 'Cevaplama biçimi',
  'Tapping tiles': 'Kartlara dokunarak',
  'Typing': 'Yazarak',
  "Typing trains real production: you write the whole sentence yourself. Capitals and punctuation don't matter.": 'Yazmak gerçek üretimi çalıştırır: cümlenin tamamını kendiniz yazarsınız. Büyük harf ve noktalama önemli değildir.',
  'Type the sentence in German': 'Cümleyi Almanca yazın',
  'Start with:': 'Şununla başlayın:',
  'Your sentence': 'Cümleniz',
  'The words': 'Kelimeler',
  'Show the words': 'Kelimeleri göster',
  'Watch the spelling:': 'Yazıma dikkat:',
  'All the right words, but not in the right order.': 'Kelimelerin hepsi doğru, ama sıraları yanlış.',
  'Missing:': 'Eksik:',
  'Not in this sentence:': 'Bu cümlede olmayan:',
  'You wrote: {}': 'Yazdığınız: {1}',
  'Also right:': 'Bu da doğru:',
  "Your verbs are in the right place, so this doesn't count against the rule. The other parts usually go in the order shown above.": 'Fiilleriniz doğru yerde, bu yüzden bu cevap kuralın aleyhine sayılmaz. Diğer öğeler genellikle yukarıda gösterilen sırayla gelir.',

  // ---------- 3.0: the course from A1 to B1 (course.js, Home and the quick plan) ----------
  "Course · {}": "Kurs · {1}",
  "{} of {} lessons done": "{2} dersten {1} tanesi bitti",
  "{}: {} of {} lessons": "{1}: {2}/{3} ders",
  "Level test passed": "Seviye testi geçildi",
  "Level test: best {}/{}": "Seviye testi: en iyi sonuç {1}/{2}",
  "Level test not taken yet": "Seviye testine henüz girilmedi",
  "Best: {}/{}": "En iyi: {1}/{2}",
  "Open": "Aç",
  "A1 test": "A1 testi",
  "A2 test": "A2 testi",
  "B1 test": "B1 testi",
  "Words and grammar from all {} lessons. {}% passes the level.": "Bütün {1} derslerinden kelimeler ve dilbilgisi. %{2} ile seviye geçilir.",
  "Take the test": "Teste gir",
  "Take it again": "Tekrar gir",
  "Each lesson takes about 10 minutes: new words, a short dialogue, one grammar point and a quiz. Open any lesson you like; the next one is marked.": "Her ders yaklaşık 10 dakika sürer: yeni kelimeler, kısa bir diyalog, bir dilbilgisi konusu ve bir test. İstediğiniz dersi açabilirsiniz; sıradaki ders işaretlidir.",
  "Opening the lesson...": "Ders açılıyor...",
  "All lessons": "Bütün dersler",
  "{} · Lesson {} of {}": "{1} · Ders {2}/{3}",
  "Words": "Kelimeler",
  "Quiz": "Test",
  "Start the quiz": "Teste başla",
  "Say each word aloud. Nouns come with der, die or das: learn them as one piece.": "Her kelimeyi yüksek sesle söyleyin. İsimler der, die veya das ile gelir: onları artikelleriyle birlikte öğrenin.",
  "Show the English": "Çeviriyi göster",
  "Read it once without the English and see how much you understand. Then read it aloud.": "Önce çeviriye bakmadan bir kez okuyun ve ne kadarını anladığınızı görün. Sonra yüksek sesle okuyun.",
  "Putting the test together...": "Test hazırlanıyor...",
  "Words and grammar from the {} {} lessons. You need {}% to pass the level.": "{1} {2} dersinden kelimeler ve dilbilgisi. Seviyeyi geçmek için %{3} gerekir.",
  "of {} right ({}%)": "/ {1} doğru (%{2})",
  "You passed the {} test.": "{1} testini geçtiniz.",
  "You need {}% to pass. Go back to the lessons where you were unsure and try again whenever you like.": "Geçmek için %{1} gerekir. Emin olmadığınız derslere geri dönün ve istediğiniz zaman tekrar deneyin.",
  "Go on to {}": "{1} ile devam et",
  "What does it mean?": "Anlamı ne?",
  "Which is the German?": "Almancası hangisi?",
  "Type it in German": "Almancasını yazın",
  "der, die or das? ({})": "der, die veya das? ({1})",
  "Mixed grammar": "Karışık dilbilgisi",
  "{} of {}": "{1}/{2}",
  "Finish": "Bitir",
  "The answer is": "Doğru cevap:",
  "Lesson {} of {} is done.": "{2} seviyesinin {1}. dersi bitti.",
  "You need {}% to finish the lesson. Look through the grammar again and have another go.": "Dersi bitirmek için %{1} gerekir. Dilbilgisine bir daha göz atın ve tekrar deneyin.",
  "That was the last {} lesson. The {} test checks the whole level.": "Bu, son {1} dersiydi. {2} testi bütün seviyeyi ölçer.",
  "Add {} words to my flashcards": "{1} kelimeyi kartlarıma ekle",
  "These words are in your flashcards": "Bu kelimeler kartlarınızda",
  "More on this:": "Daha fazlası:",
  "Open in the Grammar handbook": "Dilbilgisi el kitabında aç",
  "Practice this": "Bunu çalış",
  "Practice this grammar": "Bu dilbilgisini çalış",
  "Take the {} test": "{1} testine gir",
  "Next lesson": "Sonraki ders",
  "Do the quiz again": "Testi tekrar yap",
  "Added {} cards. They show up in Flashcards, a few new ones a day.": "{1} kart eklendi. Kartlar bölümünde her gün birkaç yenisi karşınıza çıkar.",
  "{} · Lesson {}: {}": "{1} · Ders {2}: {3}",
  "Course · {} of {} lessons done": "Kurs · {2} dersten {1} tanesi bitti",
  "{}. New words, a short dialogue, one grammar point and a quiz.": "{1}. Yeni kelimeler, kısa bir diyalog, bir dilbilgisi konusu ve bir test.",
  "One lesson a day keeps the course moving.": "Günde bir ders kursu ilerletir.",
  "First contacts": "İlk tanışma",
  "Numbers and time": "Sayılar ve zaman",
  "People": "İnsanlar",
  "In town": "Şehirde",
  "Education": "Eğitim",
  "Nature": "Doğa",
  "Media": "Medya",
  "Services": "Hizmetler",
  // Settings lines that were never translated
  'Include the built-in beginner course on Home and in quick plans': 'Yerleşik kursu Ana sayfaya ve hızlı planlara dahil et',
  'Run the welcome setup again': 'Karşılama kurulumunu yeniden çalıştır',
  'No plan yet today. Set your time, then press “Quick plan (free)” for an instant one, or “Plan my day” to have AI build it.': 'Bugün için henüz plan yok. Sürenizi girin; anında bir plan için “Hızlı plan (ücretsiz)” düğmesine, yapay zekânın hazırlaması için “Günümü planla” düğmesine basın.',
  'needs a few more reviews': 'birkaç tekrar daha gerekiyor',
  'Upgrade: €79 / year': 'Yükselt: 79 € / yıl',
  '€9.99 / month': '9,99 € / ay',
  // 3.0 polish: Home's first steps, the reading suggestion, consistent page names, the welcome flow
  'Try the course': 'Kursu deneyin',
  'Lessons from A1 to B1, about 10 minutes each: new words, a short dialogue, one grammar point and a quiz.': 'A1’den B1’e dersler, her biri yaklaşık 10 dakika: yeni kelimeler, kısa bir diyalog, bir dilbilgisi konusu ve bir test.',
  'Open the course': 'Kursu aç',
  'Read a short text': 'Kısa bir metin okuyun',
  'The reading room has short texts for every level. Click any word to look it up.': 'Okuma odasında her seviyeye uygun kısa metinler var. Anlamına bakmak için herhangi bir kelimeye tıklayın.',
  'Open the reading room': 'Okuma odasını aç',
  'Bring your own textbook (optional)': 'Kendi ders kitabınızı ekleyin (isteğe bağlı)',
  'Import any PDF, then read it and do its exercises inside the app.': 'Herhangi bir PDF’yi içe aktarın; sonra uygulamanın içinde okuyun ve alıştırmalarını yapın.',
  'Press Start above for a ready-made session, or pick a first step here.': 'Hazır bir çalışma için yukarıdaki Başla’ya basın ya da buradan bir ilk adım seçin.',
  'Press Start and a short session is put together for you. Nothing to set up first.': 'Başla’ya basın, sizin için kısa bir çalışma hazırlansın. Önceden ayarlamanız gereken bir şey yok.',
  'Reading room · {} · you know {}% of the words': 'Okuma odası · {1} · kelimelerin %{2} kadarını biliyorsunuz',
  '{} of {} minutes': '{2} dakikanın {1} dakikası',
  'Built from your flashcards, mistakes, book and courses by simple rules. Instant, no AI.': 'Kartlarınızdan, hatalarınızdan, kitabınızdan ve kurslarınızdan basit kurallarla hazırlanır. Anında, yapay zekâ olmadan.',
  'Adding up your progress...': 'İlerlemeniz hesaplanıyor...',
  'Opening the course...': 'Kurs açılıyor...',
  'From your textbook': 'Ders kitabınızdan',
  'Include the course (A1 to B1) on Home and in quick plans': 'Kursu (A1–B1) Ana sayfaya ve hızlı planlara dahil et',
  'All the rules on the Grammar page': 'Bütün kurallar Dilbilgisi sayfasında',
  'It may contain mistakes, so trust the dictionary over the story if they disagree.': 'Hata içerebilir; hikâye ile sözlük çelişirse sözlüğe güvenin.',
  'Deutsch lernen helps you learn German a little every day: a course from A1 to B1, flashcards, grammar explained and drilled, short texts to read, and your own textbook, in one place.': 'Deutsch lernen her gün biraz Almanca öğrenmenize yardım eder: A1’den B1’e bir kurs, kartlar, açıklamalı ve alıştırmalı dilbilgisi, okunacak kısa metinler ve kendi ders kitabınız, hepsi tek bir yerde.',
  'Four quick questions set it up for you. It takes under a minute.': 'Dört kısa soru uygulamayı size göre ayarlar. Bir dakikadan kısa sürer.',
  "I'm new to German": 'Almancaya yeni başlıyorum',
  'Start from the very first words.': 'En baştaki kelimelerden başlayın.',
  'I know a few basics': 'Birkaç temel şey biliyorum',
  'Greetings, some words, simple sentences.': 'Selamlaşma, birkaç kelime, basit cümleler.',
  'I can get by in simple conversations': 'Basit konuşmalarda idare edebiliyorum',
  'Shopping, directions, talking about myself.': 'Alışveriş, yol tarifi, kendimden bahsetmek.',
  "I'm intermediate or higher": 'Orta seviyedeyim ya da daha iyiyim',
  'I want grammar practice and tools for my own material.': 'Dilbilgisi alıştırması ve kendi materyalim için araçlar istiyorum.',
  'How much German do you know?': 'Ne kadar Almanca biliyorsunuz?',
  'How would you like to learn?': 'Nasıl öğrenmek istersiniz?',
  'With the built-in course': 'Uygulamadaki kursla',
  'Short lessons with words, dialogues, grammar and quizzes. Nothing else needed.': 'Kelimeler, diyaloglar, dilbilgisi ve testlerle kısa dersler. Başka bir şeye gerek yok.',
  'With my own textbook': 'Kendi ders kitabımla',
  'Import a PDF to read it, do its exercises and practice from it inside the app.': 'Bir PDF içe aktarın; uygulamanın içinde okuyun, alıştırmalarını yapın ve onunla çalışın.',
  'The course, plus my own book.': 'Kurs ve ayrıca kendi kitabım.',
  'Pick a daily goal': 'Günlük bir hedef seçin',
  'A small goal you keep beats a big one you skip. You can change it any time.': 'Tuttuğunuz küçük bir hedef, atladığınız büyük bir hedeften iyidir. İstediğiniz zaman değiştirebilirsiniz.',
  'Steady': 'Düzenli', 'Serious': 'Ciddi', 'Intense': 'Yoğun',
  '{} minutes a day': 'Günde {1} dakika',
  'Start with some flashcards?': 'Birkaç kartla başlamak ister misiniz?',
  'Pick any you like. New cards come in a few at a time, and there are more packs under Flashcards.': 'İstediklerinizi seçin. Yeni kartlar birkaçar birkaçar gelir; Kartlar bölümünde daha fazla paket var.',
  '55 cards: greetings, thanks, at the café': '55 kart: selamlaşma, teşekkür, kafede',
  '158 cards, each with its forms': '158 kart, her biri çekimleriyle',
  'Most common nouns': 'En sık kullanılan isimler',
  '300 cards with der, die, das and plurals': 'der, die, das ve çoğullarıyla 300 kart',
  'Skip setup': 'Kurulumu atla',
  "Let's go": 'Başlayalım',
  'Start learning': 'Öğrenmeye başla',
  'Added {} flashcards to get you started.': 'Başlamanız için {1} kart eklendi.',
  // ---------- plan blocks count their own kind of work; leftovers (today.js, quick plan) ----------
  'Left over from yesterday ({})': 'Dünden kalanlar ({1})',
  'Left over from your last plan ({})': 'Son planınızdan kalanlar ({1})',
  'Left over from your last plan.': 'Son planınızdan kalanlar.',
  'Left over from an earlier day': 'Önceki bir günden kaldı',
  'Add to today': 'Bugüne ekle', 'Drop': 'Bırak',
  'Step {} of {} on {}': '{3}: adım {1}/{2}',
  '{}: all {} steps done': '{1}: {2} adımın hepsi tamam',
  '{} text submitted · {} words': '{1} metin gönderildi · {2} kelime',
  '{} texts submitted · {} words': '{1} metin gönderildi · {2} kelime',
  '{}/{} steps': '{1}/{2} adım', '{}/{} submitted': '{1}/{2} gönderildi',
  '{} min · {} step': '{1} dk · {2} adım', '{} min · {} steps': '{1} dk · {2} adım',
  '{} min · {} text': '{1} dk · {2} metin', '{} min · {} texts': '{1} dk · {2} metin',
  'target reached': 'hedefe ulaşıldı',
  'Writing: {}': 'Yazma: {1}',
  'Writing turns the grammar you know into sentences you can use.': 'Yazmak, bildiğiniz dilbilgisini kullanabileceğiniz cümlelere dönüştürür.',
  "Writing was skipped {} times lately, so today it's just a short message.": 'Yazma son zamanlarda {1} kez atlandı, bu yüzden bugün yalnızca kısa bir mesaj var.',
};
