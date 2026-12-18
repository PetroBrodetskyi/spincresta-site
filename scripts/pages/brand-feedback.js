import { siteIconMarkup } from '../site-icons.js?v=20261119-site-icons';

const DEFAULT_FEEDBACK_ENDPOINT = 'https://api.spincresta.com/api/brand-feedback';
const DEFAULT_REPLIES_ENDPOINT = 'https://api.spincresta.com/api/brand-replies';
const DEFAULT_VOTES_ENDPOINT = 'https://api.spincresta.com/api/feedback-votes';

const COPY = {
  en: {
    kicker: 'PLAYER FEEDBACK', title: 'Player ratings and reviews', intro: 'Ratings come from registered SpinCresta players. Written reviews are checked before publication.',
    average: 'Average rating', ratings: 'ratings', reviews: 'published reviews', noReviews: 'No player reviews yet.',
    rateTitle: 'Rate this casino', rateHint: 'Choose from 1 to 5 stars. You can also add a written review.', titleLabel: 'Review title (optional)', titlePlaceholder: 'A short summary', bodyLabel: 'Your experience (optional)', bodyPlaceholder: 'What worked well? What should other players know?', bodyHint: 'At least 20 characters when you add a written review.', submit: 'Submit rating', submitting: 'Submitting…', signIn: 'Sign in to rate this casino', pending: 'Thank you. Your rating was saved and your review is awaiting moderation.', ratingSaved: 'Thank you. Your rating was saved.', selectRating: 'Choose a star rating before submitting.', invalidReview: 'Write at least 20 characters or leave the written review empty.', failed: 'We could not submit your feedback. Please try again.', unavailable: 'Player feedback is temporarily unavailable.', anonymous: 'SpinCresta player', star: 'star', stars: 'stars',
  },
  de: {
    kicker: 'SPIELERFEEDBACK', title: 'Bewertungen und Erfahrungen von Spielern', intro: 'Die Bewertungen stammen von registrierten SpinCresta-Nutzern. Schriftliche Beiträge werden vor der Veröffentlichung geprüft.',
    average: 'Durchschnitt', ratings: 'Bewertungen', reviews: 'veröffentlichte Erfahrungsberichte', noReviews: 'Noch keine Erfahrungsberichte.',
    rateTitle: 'Casino bewerten', rateHint: 'Wählen Sie 1 bis 5 Sterne. Optional können Sie einen Erfahrungsbericht ergänzen.', titleLabel: 'Titel (optional)', titlePlaceholder: 'Kurze Zusammenfassung', bodyLabel: 'Ihre Erfahrung (optional)', bodyPlaceholder: 'Was war gut? Was sollten andere Spieler wissen?', bodyHint: 'Mindestens 20 Zeichen, wenn Sie einen Text hinzufügen.', submit: 'Bewertung senden', submitting: 'Wird gesendet…', signIn: 'Anmelden und Casino bewerten', pending: 'Vielen Dank. Ihre Bewertung wurde gespeichert; der Erfahrungsbericht wartet auf die Prüfung.', ratingSaved: 'Vielen Dank. Ihre Bewertung wurde gespeichert.', selectRating: 'Wählen Sie vor dem Absenden eine Sternebewertung.', invalidReview: 'Schreiben Sie mindestens 20 Zeichen oder lassen Sie den Text leer.', failed: 'Ihr Feedback konnte nicht gesendet werden. Versuchen Sie es erneut.', unavailable: 'Spielerfeedback ist vorübergehend nicht verfügbar.', anonymous: 'SpinCresta-Spieler', star: 'Stern', stars: 'Sterne',
  },
  es: {
    kicker: 'OPINIONES DE JUGADORES', title: 'Valoraciones y reseñas de jugadores', intro: 'Las valoraciones proceden de usuarios registrados de SpinCresta. Las reseñas escritas se revisan antes de publicarse.',
    average: 'Valoración media', ratings: 'valoraciones', reviews: 'reseñas publicadas', noReviews: 'Aún no hay reseñas de jugadores.',
    rateTitle: 'Valora este casino', rateHint: 'Elige de 1 a 5 estrellas. También puedes añadir una reseña.', titleLabel: 'Título (opcional)', titlePlaceholder: 'Resumen breve', bodyLabel: 'Tu experiencia (opcional)', bodyPlaceholder: '¿Qué funcionó bien? ¿Qué deberían saber otros jugadores?', bodyHint: 'Mínimo 20 caracteres si añades una reseña escrita.', submit: 'Enviar valoración', submitting: 'Enviando…', signIn: 'Inicia sesión para valorar', pending: 'Gracias. Guardamos tu valoración y la reseña está pendiente de moderación.', ratingSaved: 'Gracias. Tu valoración se ha guardado.', selectRating: 'Elige una valoración antes de enviar.', invalidReview: 'Escribe al menos 20 caracteres o deja vacía la reseña.', failed: 'No pudimos enviar tu opinión. Inténtalo de nuevo.', unavailable: 'Las opiniones de jugadores no están disponibles temporalmente.', anonymous: 'Jugador de SpinCresta', star: 'estrella', stars: 'estrellas',
  },
  it: {
    kicker: 'OPINIONI DEI GIOCATORI', title: 'Valutazioni e recensioni dei giocatori', intro: 'Le valutazioni provengono da utenti SpinCresta registrati. Le recensioni scritte vengono controllate prima della pubblicazione.',
    average: 'Valutazione media', ratings: 'valutazioni', reviews: 'recensioni pubblicate', noReviews: 'Non ci sono ancora recensioni dei giocatori.',
    rateTitle: 'Valuta questo casinò', rateHint: 'Scegli da 1 a 5 stelle. Puoi anche aggiungere una recensione.', titleLabel: 'Titolo (facoltativo)', titlePlaceholder: 'Breve riepilogo', bodyLabel: 'La tua esperienza (facoltativa)', bodyPlaceholder: 'Cosa ha funzionato bene? Cosa dovrebbero sapere gli altri giocatori?', bodyHint: 'Almeno 20 caratteri se aggiungi una recensione.', submit: 'Invia valutazione', submitting: 'Invio…', signIn: 'Accedi per valutare', pending: 'Grazie. La valutazione è stata salvata e la recensione attende la moderazione.', ratingSaved: 'Grazie. La valutazione è stata salvata.', selectRating: 'Scegli una valutazione prima di inviare.', invalidReview: 'Scrivi almeno 20 caratteri oppure lascia vuota la recensione.', failed: 'Non è stato possibile inviare il feedback. Riprova.', unavailable: 'Le opinioni dei giocatori non sono temporaneamente disponibili.', anonymous: 'Giocatore SpinCresta', star: 'stella', stars: 'stelle',
  },
  pl: {
    kicker: 'OPINIE GRACZY', title: 'Oceny i recenzje graczy', intro: 'Oceny pochodzą od zarejestrowanych użytkowników SpinCresta. Recenzje tekstowe sprawdzamy przed publikacją.',
    average: 'Średnia ocena', ratings: 'ocen', reviews: 'opublikowanych recenzji', noReviews: 'Nie ma jeszcze opinii graczy.',
    rateTitle: 'Oceń to kasyno', rateHint: 'Wybierz od 1 do 5 gwiazdek. Możesz również dodać recenzję.', titleLabel: 'Tytuł recenzji (opcjonalnie)', titlePlaceholder: 'Krótkie podsumowanie', bodyLabel: 'Twoje doświadczenie (opcjonalnie)', bodyPlaceholder: 'Co działało dobrze? Co powinni wiedzieć inni gracze?', bodyHint: 'Co najmniej 20 znaków, jeśli dodajesz recenzję.', submit: 'Wyślij ocenę', submitting: 'Wysyłanie…', signIn: 'Zaloguj się, aby ocenić', pending: 'Dziękujemy. Ocena została zapisana, a recenzja oczekuje na moderację.', ratingSaved: 'Dziękujemy. Ocena została zapisana.', selectRating: 'Przed wysłaniem wybierz ocenę.', invalidReview: 'Napisz co najmniej 20 znaków albo pozostaw recenzję pustą.', failed: 'Nie udało się wysłać opinii. Spróbuj ponownie.', unavailable: 'Opinie graczy są chwilowo niedostępne.', anonymous: 'Gracz SpinCresta', star: 'gwiazdka', stars: 'gwiazdki',
  },
  uk: {
    kicker: 'ВІДГУКИ ГРАВЦІВ', title: 'Оцінки та відгуки гравців', intro: 'Оцінки залишають зареєстровані користувачі SpinCresta. Текстові відгуки проходять перевірку перед публікацією.',
    average: 'Середня оцінка', ratings: 'оцінок', reviews: 'опублікованих відгуків', noReviews: 'Відгуків гравців ще немає.',
    rateTitle: 'Оцініть це казино', rateHint: 'Оберіть від 1 до 5 зірок. За бажанням додайте текстовий відгук.', titleLabel: 'Заголовок відгуку (необов’язково)', titlePlaceholder: 'Короткий підсумок', bodyLabel: 'Ваш досвід (необов’язково)', bodyPlaceholder: 'Що працювало добре? Що варто знати іншим гравцям?', bodyHint: 'Якщо додаєте текст, напишіть щонайменше 20 символів.', submit: 'Надіслати оцінку', submitting: 'Надсилаємо…', signIn: 'Увійдіть, щоб оцінити казино', pending: 'Дякуємо. Оцінку збережено, а відгук очікує на модерацію.', ratingSaved: 'Дякуємо. Вашу оцінку збережено.', selectRating: 'Перед надсиланням оберіть оцінку.', invalidReview: 'Напишіть щонайменше 20 символів або залиште текст відгуку порожнім.', failed: 'Не вдалося надіслати відгук. Спробуйте ще раз.', unavailable: 'Відгуки гравців тимчасово недоступні.', anonymous: 'Гравець SpinCresta', star: 'зірка', stars: 'зірки',
  },
  pt: {
    kicker: 'OPINIÕES DOS JOGADORES', title: 'Avaliações e opiniões dos jogadores', intro: 'As avaliações são de utilizadores registados na SpinCresta. As opiniões escritas são verificadas antes da publicação.',
    average: 'Avaliação média', ratings: 'avaliações', reviews: 'opiniões publicadas', noReviews: 'Ainda não há opiniões de jogadores.',
    rateTitle: 'Avalie este casino', rateHint: 'Escolha entre 1 e 5 estrelas. Também pode acrescentar uma opinião.', titleLabel: 'Título (opcional)', titlePlaceholder: 'Resumo breve', bodyLabel: 'A sua experiência (opcional)', bodyPlaceholder: 'O que funcionou bem? O que devem saber os outros jogadores?', bodyHint: 'Pelo menos 20 caracteres se adicionar uma opinião.', submit: 'Enviar avaliação', submitting: 'A enviar…', signIn: 'Inicie sessão para avaliar', pending: 'Obrigado. A avaliação foi guardada e a opinião aguarda moderação.', ratingSaved: 'Obrigado. A avaliação foi guardada.', selectRating: 'Escolha uma avaliação antes de enviar.', invalidReview: 'Escreva pelo menos 20 caracteres ou deixe a opinião vazia.', failed: 'Não foi possível enviar a sua opinião. Tente novamente.', unavailable: 'As opiniões dos jogadores estão temporariamente indisponíveis.', anonymous: 'Jogador SpinCresta', star: 'estrela', stars: 'estrelas',
  },
  fr: {
    kicker: 'AVIS DES JOUEURS', title: 'Notes et avis des joueurs', intro: 'Les notes proviennent de membres SpinCresta inscrits. Les avis écrits sont vérifiés avant leur publication.',
    average: 'Note moyenne', ratings: 'notes', reviews: 'avis publiés', noReviews: 'Pas encore d’avis de joueurs.',
    rateTitle: 'Noter ce casino', rateHint: 'Choisissez de 1 à 5 étoiles. Vous pouvez également ajouter un avis.', titleLabel: 'Titre (facultatif)', titlePlaceholder: 'Résumé court', bodyLabel: 'Votre expérience (facultatif)', bodyPlaceholder: 'Qu’est-ce qui a bien fonctionné ? Que doivent savoir les autres joueurs ?', bodyHint: 'Au moins 20 caractères si vous ajoutez un avis.', submit: 'Envoyer la note', submitting: 'Envoi…', signIn: 'Connectez-vous pour noter', pending: 'Merci. Votre note a été enregistrée et l’avis attend sa modération.', ratingSaved: 'Merci. Votre note a été enregistrée.', selectRating: 'Choisissez une note avant l’envoi.', invalidReview: 'Écrivez au moins 20 caractères ou laissez l’avis vide.', failed: 'Votre avis n’a pas pu être envoyé. Réessayez.', unavailable: 'Les avis des joueurs sont temporairement indisponibles.', anonymous: 'Joueur SpinCresta', star: 'étoile', stars: 'étoiles',
  },
  hi: {
    kicker: 'खिलाड़ियों की राय', title: 'खिलाड़ियों की रेटिंग और समीक्षाएँ', intro: 'रेटिंग पंजीकृत SpinCresta उपयोगकर्ताओं से आती हैं। लिखित समीक्षा प्रकाशित होने से पहले जाँची जाती है।',
    average: 'औसत रेटिंग', ratings: 'रेटिंग', reviews: 'प्रकाशित समीक्षाएँ', noReviews: 'अभी खिलाड़ियों की कोई समीक्षा नहीं है।',
    rateTitle: 'इस कैसीनो को रेट करें', rateHint: '1 से 5 सितारे चुनें। चाहें तो लिखित समीक्षा भी जोड़ें।', titleLabel: 'समीक्षा का शीर्षक (वैकल्पिक)', titlePlaceholder: 'छोटा सार', bodyLabel: 'आपका अनुभव (वैकल्पिक)', bodyPlaceholder: 'क्या अच्छा रहा? दूसरे खिलाड़ियों को क्या जानना चाहिए?', bodyHint: 'लिखित समीक्षा जोड़ने पर कम से कम 20 अक्षर लिखें।', submit: 'रेटिंग भेजें', submitting: 'भेजा जा रहा है…', signIn: 'रेटिंग देने के लिए साइन इन करें', pending: 'धन्यवाद। आपकी रेटिंग सहेज ली गई है और समीक्षा मॉडरेशन की प्रतीक्षा में है।', ratingSaved: 'धन्यवाद। आपकी रेटिंग सहेज ली गई है।', selectRating: 'भेजने से पहले स्टार रेटिंग चुनें।', invalidReview: 'कम से कम 20 अक्षर लिखें या समीक्षा खाली छोड़ दें।', failed: 'आपकी प्रतिक्रिया भेजी नहीं जा सकी। फिर कोशिश करें।', unavailable: 'खिलाड़ियों की प्रतिक्रिया अभी उपलब्ध नहीं है।', anonymous: 'SpinCresta खिलाड़ी', star: 'सितारा', stars: 'सितारे',
  },
  fi: {
    kicker: 'PELAAJIEN PALAUTE', title: 'Pelaajien arviot ja kokemukset', intro: 'Arviot ovat rekisteröityneiltä SpinCresta-käyttäjiltä. Kirjalliset kokemukset tarkistetaan ennen julkaisua.',
    average: 'Keskiarvo', ratings: 'arviota', reviews: 'julkaistua kokemusta', noReviews: 'Pelaajien kokemuksia ei ole vielä julkaistu.',
    rateTitle: 'Arvioi tämä kasino', rateHint: 'Valitse 1–5 tähteä. Voit halutessasi lisätä kirjallisen kokemuksen.', titleLabel: 'Otsikko (valinnainen)', titlePlaceholder: 'Lyhyt yhteenveto', bodyLabel: 'Kokemuksesi (valinnainen)', bodyPlaceholder: 'Mikä toimi hyvin? Mitä muiden pelaajien tulisi tietää?', bodyHint: 'Vähintään 20 merkkiä, jos lisäät tekstin.', submit: 'Lähetä arvio', submitting: 'Lähetetään…', signIn: 'Kirjaudu sisään ja arvioi', pending: 'Kiitos. Arviosi tallennettiin ja kirjoitus odottaa tarkistusta.', ratingSaved: 'Kiitos. Arviosi tallennettiin.', selectRating: 'Valitse tähtiarvio ennen lähettämistä.', invalidReview: 'Kirjoita vähintään 20 merkkiä tai jätä teksti tyhjäksi.', failed: 'Palautetta ei voitu lähettää. Yritä uudelleen.', unavailable: 'Pelaajien palaute ei ole juuri nyt käytettävissä.', anonymous: 'SpinCresta-pelaaja', star: 'tähti', stars: 'tähteä',
  },
};

const FEEDBACK_LOAD_COPY = {
  en: { loading: 'Loading player reviews…', failed: 'We could not load player reviews. Refresh the page to try again.', preview: 'Player reviews are available on the published page.' },
  de: { loading: 'Spielerbewertungen werden geladen…', failed: 'Die Spielerbewertungen konnten nicht geladen werden. Laden Sie die Seite erneut.', preview: 'Spielerbewertungen finden Sie auf der veröffentlichten Seite.' },
  es: { loading: 'Cargando reseñas de jugadores…', failed: 'No pudimos cargar las reseñas. Actualiza la página para volver a intentarlo.', preview: 'Las reseñas de jugadores están disponibles en la página publicada.' },
  it: { loading: 'Caricamento delle recensioni…', failed: 'Non è stato possibile caricare le recensioni. Ricarica la pagina per riprovare.', preview: 'Le recensioni dei giocatori sono disponibili sulla pagina pubblicata.' },
  pl: { loading: 'Wczytywanie opinii graczy…', failed: 'Nie udało się wczytać opinii. Odśwież stronę i spróbuj ponownie.', preview: 'Opinie graczy znajdziesz na opublikowanej stronie.' },
  uk: { loading: 'Завантажуємо відгуки гравців…', failed: 'Не вдалося завантажити відгуки. Оновіть сторінку й спробуйте ще раз.', preview: 'Відгуки гравців доступні на опублікованій сторінці.' },
  pt: { loading: 'A carregar opiniões dos jogadores…', failed: 'Não foi possível carregar as opiniões. Atualize a página para tentar novamente.', preview: 'As opiniões dos jogadores estão disponíveis na página publicada.' },
  fr: { loading: 'Chargement des avis des joueurs…', failed: 'Les avis n’ont pas pu être chargés. Actualisez la page pour réessayer.', preview: 'Les avis des joueurs sont disponibles sur la page publiée.' },
  hi: { loading: 'खिलाड़ियों की समीक्षाएँ लोड हो रही हैं…', failed: 'समीक्षाएँ लोड नहीं हो सकीं। पेज रीफ़्रेश करके फिर कोशिश करें।', preview: 'खिलाड़ियों की समीक्षाएँ प्रकाशित पेज पर उपलब्ध हैं।' },
  fi: { loading: 'Ladataan pelaajien kokemuksia…', failed: 'Kokemuksia ei voitu ladata. Päivitä sivu ja yritä uudelleen.', preview: 'Pelaajien kokemukset löytyvät julkaistulta sivulta.' },
};

const FORM_TOGGLE_COPY = {
  en: { open: 'Review form', close: 'Hide form' },
  de: { open: 'Bewertungsformular', close: 'Formular ausblenden' },
  es: { open: 'Formulario de reseña', close: 'Ocultar formulario' },
  it: { open: 'Modulo per la recensione', close: 'Nascondi modulo' },
  pl: { open: 'Formularz opinii', close: 'Ukryj formularz' },
  uk: { open: 'Форма відгуку', close: 'Згорнути форму' },
  pt: { open: 'Formulário de opinião', close: 'Ocultar formulário' },
  fr: { open: 'Formulaire d’avis', close: 'Masquer le formulaire' },
  hi: { open: 'समीक्षा फ़ॉर्म', close: 'फ़ॉर्म छिपाएँ' },
  fi: { open: 'Arviointilomake', close: 'Piilota lomake' },
};

const TEASER_COPY = {
  en: { read: 'Read reviews', empty: 'No ratings yet', ratings: 'Ratings', reviews: 'Reviews' },
  de: { read: 'Berichte lesen', empty: 'Noch keine Bewertungen', ratings: 'Bewertungen', reviews: 'Erfahrungsberichte' },
  es: { read: 'Leer reseñas', empty: 'Aún no hay valoraciones', ratings: 'Valoraciones', reviews: 'Reseñas' },
  it: { read: 'Leggi le recensioni', empty: 'Ancora nessuna valutazione', ratings: 'Valutazioni', reviews: 'Recensioni' },
  pl: { read: 'Czytaj opinie', empty: 'Brak ocen', ratings: 'Oceny', reviews: 'Recenzje' },
  uk: { read: 'Читати відгуки', empty: 'Оцінок ще немає', ratings: 'Оцінки', reviews: 'Відгуки' },
  pt: { read: 'Ler opiniões', empty: 'Ainda sem avaliações', ratings: 'Avaliações', reviews: 'Opiniões' },
  fr: { read: 'Lire les avis', empty: 'Pas encore de notes', ratings: 'Notes', reviews: 'Avis' },
  hi: { read: 'समीक्षाएँ पढ़ें', empty: 'अभी कोई रेटिंग नहीं है', ratings: 'रेटिंग', reviews: 'समीक्षाएँ' },
  fi: { read: 'Lue kokemuksia', empty: 'Ei vielä arvioita', ratings: 'Arviot', reviews: 'Kokemukset' },
};

const REVIEW_STATUS_COPY = {
  en: { pending: 'Your review is awaiting moderation', rejected: 'Your review was not published' },
  de: { pending: 'Ihr Beitrag wartet auf die Prüfung', rejected: 'Ihr Beitrag wurde nicht veröffentlicht' },
  es: { pending: 'Tu reseña está pendiente de moderación', rejected: 'Tu reseña no se publicó' },
  it: { pending: 'La tua recensione attende la moderazione', rejected: 'La tua recensione non è stata pubblicata' },
  pl: { pending: 'Twoja recenzja oczekuje na moderację', rejected: 'Twoja recenzja nie została opublikowana' },
  uk: { pending: 'Ваш відгук очікує на модерацію', rejected: 'Ваш відгук не опубліковано' },
  pt: { pending: 'A sua opinião aguarda moderação', rejected: 'A sua opinião não foi publicada' },
  fr: { pending: 'Votre avis attend sa modération', rejected: 'Votre avis n’a pas été publié' },
  hi: { pending: 'आपकी समीक्षा मॉडरेशन की प्रतीक्षा में है', rejected: 'आपकी समीक्षा प्रकाशित नहीं हुई' },
  fi: { pending: 'Kokemuksesi odottaa tarkistusta', rejected: 'Kokemustasi ei julkaistu' },
};

const THREAD_COPY = {
  en: { author: 'Review author', label: 'Reply to the brand', placeholder: 'Write a public reply…', sent: 'Your reply has been published.' },
  de: { author: 'Verfasser der Bewertung', label: 'Dem Anbieter antworten', placeholder: 'Öffentliche Antwort schreiben…', sent: 'Ihre Antwort wurde veröffentlicht.' },
  es: { author: 'Autor de la reseña', label: 'Responder a la marca', placeholder: 'Escribe una respuesta pública…', sent: 'Se ha publicado tu respuesta.' },
  it: { author: 'Autore della recensione', label: 'Rispondi al brand', placeholder: 'Scrivi una risposta pubblica…', sent: 'La tua risposta è stata pubblicata.' },
  pl: { author: 'Autor opinii', label: 'Odpowiedz przedstawicielowi marki', placeholder: 'Napisz publiczną odpowiedź…', sent: 'Twoja odpowiedź została opublikowana.' },
  uk: { author: 'Автор відгуку', label: 'Відповісти представнику бренду', placeholder: 'Напишіть публічну відповідь…', sent: 'Вашу відповідь опубліковано.' },
  pt: { author: 'Autor da opinião', label: 'Responder à marca', placeholder: 'Escreva uma resposta pública…', sent: 'A sua resposta foi publicada.' },
  fr: { author: 'Auteur de l’avis', label: 'Répondre à la marque', placeholder: 'Rédigez une réponse publique…', sent: 'Votre réponse a été publiée.' },
  hi: { author: 'समीक्षा लेखक', label: 'ब्रांड को जवाब दें', placeholder: 'अपना जवाब लिखें। इसे सभी पढ़ सकेंगे।', sent: 'आपका जवाब प्रकाशित हो गया है।' },
  fi: { author: 'Arvostelun kirjoittaja', label: 'Vastaa kasinon edustajalle', placeholder: 'Kirjoita julkinen vastaus…', sent: 'Vastauksesi on julkaistu.' },
};

const REPLY_COPY = {
  en: { badge: 'Official brand representative', label: 'Reply to this review', placeholder: 'Write a helpful official response…', submit: 'Publish response', sending: 'Publishing…', invalid: 'Write at least 10 characters.', failed: 'The response could not be published. Please try again.' },
  de: { badge: 'Offizielle Markenvertretung', label: 'Auf diesen Beitrag antworten', placeholder: 'Schreiben Sie eine hilfreiche offizielle Antwort…', submit: 'Antwort veröffentlichen', sending: 'Wird veröffentlicht…', invalid: 'Schreiben Sie mindestens 10 Zeichen.', failed: 'Die Antwort konnte nicht veröffentlicht werden.' },
  es: { badge: 'Representante oficial de la marca', label: 'Responder a esta reseña', placeholder: 'Escribe una respuesta oficial útil…', submit: 'Publicar respuesta', sending: 'Publicando…', invalid: 'Escribe al menos 10 caracteres.', failed: 'No se pudo publicar la respuesta.' },
  it: { badge: 'Rappresentante ufficiale del brand', label: 'Rispondi a questa recensione', placeholder: 'Scrivi una risposta ufficiale utile…', submit: 'Pubblica risposta', sending: 'Pubblicazione…', invalid: 'Scrivi almeno 10 caratteri.', failed: 'Impossibile pubblicare la risposta.' },
  pl: { badge: 'Oficjalny przedstawiciel marki', label: 'Odpowiedz na tę recenzję', placeholder: 'Napisz pomocną oficjalną odpowiedź…', submit: 'Opublikuj odpowiedź', sending: 'Publikowanie…', invalid: 'Wpisz co najmniej 10 znaków.', failed: 'Nie udało się opublikować odpowiedzi.' },
  uk: { badge: 'Офіційний представник бренду', label: 'Відповісти на цей відгук', placeholder: 'Напишіть корисну офіційну відповідь…', submit: 'Опублікувати відповідь', sending: 'Публікуємо…', invalid: 'Напишіть щонайменше 10 символів.', failed: 'Не вдалося опублікувати відповідь.' },
  pt: { badge: 'Representante oficial da marca', label: 'Responder a esta opinião', placeholder: 'Escreva uma resposta oficial útil…', submit: 'Publicar resposta', sending: 'A publicar…', invalid: 'Escreva pelo menos 10 caracteres.', failed: 'Não foi possível publicar a resposta.' },
  fr: { badge: 'Représentant officiel de la marque', label: 'Répondre à cet avis', placeholder: 'Rédigez une réponse officielle utile…', submit: 'Publier la réponse', sending: 'Publication…', invalid: 'Écrivez au moins 10 caractères.', failed: 'Impossible de publier la réponse.' },
  hi: { badge: 'आधिकारिक ब्रांड प्रतिनिधि', label: 'इस समीक्षा का जवाब दें', placeholder: 'एक उपयोगी आधिकारिक जवाब लिखें…', submit: 'जवाब प्रकाशित करें', sending: 'प्रकाशित हो रहा है…', invalid: 'कम से कम 10 अक्षर लिखें।', failed: 'जवाब प्रकाशित नहीं हो सका।' },
  fi: { badge: 'Brändin virallinen edustaja', label: 'Vastaa tähän kokemukseen', placeholder: 'Kirjoita hyödyllinen virallinen vastaus…', submit: 'Julkaise vastaus', sending: 'Julkaistaan…', invalid: 'Kirjoita vähintään 10 merkkiä.', failed: 'Vastausta ei voitu julkaista.' },
};

const VOTE_COPY = {
  en: { like: 'Helpful', dislike: 'Not helpful', own: 'You cannot vote on your own content.', failed: 'Your vote could not be saved.' },
  de: { like: 'Hilfreich', dislike: 'Nicht hilfreich', own: 'Sie können Ihren eigenen Beitrag nicht bewerten.', failed: 'Ihre Stimme konnte nicht gespeichert werden.' },
  es: { like: 'Útil', dislike: 'No útil', own: 'No puedes votar tu propio contenido.', failed: 'No se pudo guardar tu voto.' },
  it: { like: 'Utile', dislike: 'Non utile', own: 'Non puoi votare i tuoi contenuti.', failed: 'Impossibile salvare il voto.' },
  pl: { like: 'Pomocne', dislike: 'Niepomocne', own: 'Nie możesz głosować na własną treść.', failed: 'Nie udało się zapisać głosu.' },
  uk: { like: 'Корисно', dislike: 'Не корисно', own: 'Не можна голосувати за власний матеріал.', failed: 'Не вдалося зберегти ваш голос.' },
  pt: { like: 'Útil', dislike: 'Não útil', own: 'Não pode votar no seu próprio conteúdo.', failed: 'Não foi possível guardar o voto.' },
  fr: { like: 'Utile', dislike: 'Pas utile', own: 'Vous ne pouvez pas voter pour votre propre contenu.', failed: 'Impossible d’enregistrer votre vote.' },
  hi: { like: 'उपयोगी', dislike: 'उपयोगी नहीं', own: 'आप अपनी सामग्री पर वोट नहीं कर सकते।', failed: 'आपका वोट सेव नहीं हो सका।' },
  fi: { like: 'Hyödyllinen', dislike: 'Ei hyödyllinen', own: 'Et voi äänestää omaa sisältöäsi.', failed: 'Ääntäsi ei voitu tallentaa.' },
};

export const escapeHtml = value => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;');

const starLabel = (copy, value) => `${value} ${value === 1 ? copy.star : copy.stars}`;

export const renderStars = rating => {
  const rounded = Math.round(Number(rating) || 0);
  return Array.from({ length: 5 }, (_, index) =>
    `<span class="${index < rounded ? 'is-filled' : ''}" aria-hidden="true">★</span>`
  ).join('');
};

const validRating = value => {
  const rating = Number(value);
  return Number.isFinite(rating) && rating >= 1 && rating <= 5 ? rating : null;
};

const absoluteAssetUrl = value => {
  const asset = String(value || '').trim();
  if (!asset || typeof window === 'undefined') return '';
  try {
    const source = /^(?:https?:|data:)/i.test(asset)
      ? asset
      : `/${asset.replace(/^\/+/, '')}`;
    return new URL(source, window.location.origin).href;
  } catch {
    return '';
  }
};

export const buildFeedbackStructuredData = ({
  payload,
  canonicalUrl,
  brandName,
  brandImage,
  locale = 'en',
}) => {
  const averageRating = validRating(payload?.summary?.averageRating);
  const ratingCount = Math.max(0, Math.trunc(Number(payload?.summary?.ratingCount) || 0));
  const reviewCount = Math.max(0, Math.trunc(Number(payload?.summary?.reviewCount) || 0));
  const pageUrl = String(canonicalUrl || '').split('#')[0];
  const reviewedBrandName = String(brandName || '').trim();

  if (!pageUrl || !reviewedBrandName || !averageRating || !ratingCount) return null;

  const reviews = (Array.isArray(payload?.reviews) ? payload.reviews : [])
    .map(review => {
      const ratingValue = validRating(review.rating);
      const authorName = String(review.author?.displayName || '').trim();
      const reviewBody = String(review.body || '').trim();
      if (!ratingValue || !authorName || !reviewBody) return null;

      const datePublished = review.createdAt
        ? new Date(review.createdAt).toISOString().slice(0, 10)
        : '';
      const structuredReview = {
        '@type': 'Review',
        '@id': `${pageUrl}#player-review-${review.id}`,
        reviewBody,
        inLanguage: String(review.language || locale),
        author: {
          '@type': 'Person',
          name: authorName.slice(0, 100),
        },
        reviewRating: {
          '@type': 'Rating',
          ratingValue,
          bestRating: 5,
          worstRating: 1,
        },
      };
      const reviewTitle = String(review.title || '').trim();
      if (reviewTitle) structuredReview.name = reviewTitle;
      if (datePublished) structuredReview.datePublished = datePublished;
      return structuredReview;
    })
    .filter(Boolean);

  const reviewedBrand = {
    '@type': 'Organization',
    '@id': `${pageUrl}#reviewed-brand`,
    name: reviewedBrandName,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: Number(averageRating.toFixed(2)),
      ratingCount,
      bestRating: 5,
      worstRating: 1,
    },
  };
  if (reviewCount) reviewedBrand.aggregateRating.reviewCount = reviewCount;
  if (reviews.length) reviewedBrand.review = reviews;
  if (brandImage) {
    reviewedBrand.logo = {
      '@type': 'ImageObject',
      url: brandImage,
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        mainEntity: { '@id': `${pageUrl}#reviewed-brand` },
      },
      reviewedBrand,
    ],
  };
};

const updateFeedbackStructuredData = (payload, { brandName, brandImage, locale }) => {
  const scriptId = 'brand-feedback-structured-data';
  const existing = document.getElementById(scriptId);
  const canonicalUrl = document.querySelector('link[rel="canonical"]')?.href
    || window.location.href.split('#')[0];
  const structuredData = buildFeedbackStructuredData({
    payload,
    canonicalUrl,
    brandName,
    brandImage: absoluteAssetUrl(brandImage),
    locale,
  });

  if (!structuredData) {
    existing?.remove();
    return;
  }

  const script = existing || document.createElement('script');
  script.id = scriptId;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(structuredData);
  if (!existing) document.head.append(script);
};

const formatFeedbackCounts = (ratingCount, reviewCount, teaserCopy) =>
  `${teaserCopy.ratings}: ${ratingCount} · ${teaserCopy.reviews}: ${reviewCount}`;

const reviewCountry = (review, locale) => {
  const rawCode = String(review.author?.countryCode || '').trim().toUpperCase();
  const countryCode = rawCode === 'UK' ? 'GB' : rawCode;
  if (!/^[A-Z]{2}$/.test(countryCode)) return null;
  const flag = countryCode
    .split('')
    .map(character => String.fromCodePoint(127397 + character.charCodeAt(0)))
    .join('');
  let name = countryCode;
  try {
    name = new Intl.DisplayNames([locale], { type: 'region' }).of(countryCode) || countryCode;
  } catch {
    // The country code remains a useful accessible fallback.
  }
  return { flag, name };
};

const renderVoteControls = (targetType, targetId, votes, voteCopy) => {
  const likes = Number(votes?.likes || 0);
  const dislikes = Number(votes?.dislikes || 0);
  const myVote = Number(votes?.myVote || 0);
  return `<div class="brand-feedback-votes" data-vote-target="${escapeHtml(targetType)}" data-vote-id="${escapeHtml(targetId)}">
    <button class="brand-feedback-vote${myVote === 1 ? ' is-active' : ''}" type="button" data-vote-value="1" aria-pressed="${myVote === 1}" aria-label="${escapeHtml(voteCopy.like)}" title="${escapeHtml(voteCopy.like)}"><span aria-hidden="true">👍</span><strong data-vote-count>${likes}</strong></button>
    <button class="brand-feedback-vote${myVote === -1 ? ' is-active' : ''}" type="button" data-vote-value="-1" aria-pressed="${myVote === -1}" aria-label="${escapeHtml(voteCopy.dislike)}" title="${escapeHtml(voteCopy.dislike)}"><span aria-hidden="true">👎</span><strong data-vote-count>${dislikes}</strong></button>
  </div>`;
};

export const renderReviewCard = (review, locale, canReply = false) => {
  const copy = COPY[locale] || COPY.en;
  const statusCopy = REVIEW_STATUS_COPY[locale] || REVIEW_STATUS_COPY.en;
  const replyCopy = REPLY_COPY[locale] || REPLY_COPY.en;
  const threadCopy = THREAD_COPY[locale] || THREAD_COPY.en;
  const voteCopy = VOTE_COPY[locale] || VOTE_COPY.en;
  const author = review.author?.displayName || copy.anonymous;
  const avatar = review.author?.avatarUrl
    ? `<img src="${escapeHtml(review.author.avatarUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer" />`
    : `<span aria-hidden="true">${escapeHtml(author.slice(0, 1).toUpperCase())}</span>`;
  const createdAt = review.createdAt
    ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(review.createdAt))
    : '';
  const country = reviewCountry(review, locale);
  const countryFlag = country
    ? `<span class="brand-feedback-country" role="img" aria-label="${escapeHtml(country.name)}" title="${escapeHtml(country.name)}">${country.flag}</span>`
    : '';
  const ownStatus = review.isOwn && review.status && review.status !== 'approved'
    ? `<span class="brand-feedback-own-status is-${escapeHtml(review.status)}">${escapeHtml(statusCopy[review.status] || statusCopy.pending)}</span>`
    : '';
  const reviewRating = validRating(review.rating);
  const reviewRatingHtml = reviewRating
    ? `<span class="brand-feedback-stars brand-feedback-review-rating" role="img" aria-label="${escapeHtml(starLabel(copy, reviewRating))}">${renderStars(reviewRating)}</span>`
    : '';
  const replies = Array.isArray(review.replies) ? review.replies : [];
  const repliesHtml = replies.map(reply => {
    const byPlayer = reply.author?.role === 'review_author';
    const replyAuthor = reply.author?.displayName || (byPlayer ? author : replyCopy.badge);
    const replyDate = reply.createdAt
      ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(reply.createdAt))
      : '';
    return `<div class="brand-feedback-reply ${byPlayer ? 'is-author' : 'brand-feedback-official-reply'}">
      <span class="${byPlayer ? 'review-author-label' : 'brand-representative-badge'}">${escapeHtml(byPlayer ? threadCopy.author : replyCopy.badge)}</span>
      <div class="brand-feedback-reply-author"><strong>${escapeHtml(replyAuthor)}</strong><time>${escapeHtml(replyDate)}</time></div>
      <p>${escapeHtml(reply.body)}</p>
      ${renderVoteControls('reply', reply.id, reply.votes, voteCopy)}
    </div>`;
  }).join('');
  const published = !review.status || review.status === 'approved';
  const allowed = review.isOwn ? replies.some(reply => reply.author?.role === 'brand_representative') : canReply;
  const prompt = review.isOwn ? threadCopy : replyCopy;
  const replyForm = published && allowed
    ? `<form class="brand-feedback-reply-form" data-review-reply-form data-review-id="${escapeHtml(review.id)}">
        <label><span>${escapeHtml(prompt.label)}</span><textarea name="body" rows="3" minlength="10" maxlength="3000" placeholder="${escapeHtml(prompt.placeholder)}" required></textarea></label>
        <button type="submit">${escapeHtml(replyCopy.submit)}</button><small role="status" aria-live="polite"></small>
      </form>`
    : '';
  return `
    <article class="brand-feedback-review${review.isOwn ? ' is-own-review' : ''}" id="player-review-${escapeHtml(review.id)}">
      <header>
        <div class="brand-feedback-author">${avatar}<div><strong>${escapeHtml(author)}${countryFlag}</strong><time>${escapeHtml(createdAt)}</time></div></div>
        ${ownStatus || reviewRatingHtml}
      </header>
      ${review.title ? `<h3>${escapeHtml(review.title)}</h3>` : ''}
      <p>${escapeHtml(review.body)}</p>
      ${renderVoteControls('review', review.id, review.votes, voteCopy)}
      ${repliesHtml}
      ${replyForm}
    </article>
  `;
};

export function renderRatingTeaser(summary, locale, statusOverride) {
  const copy = COPY[locale] || COPY.en;
  const teaser = TEASER_COPY[locale] || TEASER_COPY.en;
  const average = Number(summary?.ratingCount) > 0 ? validRating(summary.averageRating) : null;
  const format = new Intl.NumberFormat(locale || 'en', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const status = statusOverride ?? (!summary ? copy.average : average === null && !summary.reviewCount
    ? teaser.empty : formatFeedbackCounts(summary.ratingCount || 0, summary.reviewCount || 0, teaser));
  const path = '<path d="m12 2.7 2.85 5.78 6.38.93-4.61 4.5 1.09 6.35L12 17.26l-5.71 3 1.09-6.35-4.61-4.5 6.38-.93L12 2.7Z"/>';
  const stars = Array.from({length: 5}, (_, index) => {
    const fill = Math.round(100 * Math.min(1, Math.max(0, (average ?? 0) - index)));
    return `<span class="brand-rating-star"><svg viewBox="0 0 24 24" focusable="false">${path}</svg>${fill ? `<svg class="brand-rating-star__fill" viewBox="0 0 24 24" focusable="false" style="--rating-fill: ${fill}%">${path}</svg>` : ''}</span>`;
  }).join('');

  return `
    <span class="brand-rating-teaser-summary">
      <span class="brand-rating-teaser-stars" aria-hidden="true">${stars}</span>
      ${average === null ? '' : `<span class="brand-rating-teaser-score"><strong>${escapeHtml(format.format(average))}</strong><span> / 5</span></span>`}
    </span>
    <span class="brand-rating-teaser-meta">${escapeHtml(status)}</span>
  `;
}

const createWhyRatingLink = (locale) => {
  const whySection = document.querySelector(
    'body[data-brand] #brand-why-section, body[data-brand] .brand-hero-why'
  );
  if (!whySection || whySection.querySelector('.brand-rating-teaser')) return null;

  const heading = whySection.querySelector('.brand-why-heading') || whySection;
  const title = heading.querySelector(':scope > .title, :scope > h2');
  if (!title) return null;

  const link = document.createElement('a');
  link.className = 'brand-rating-teaser';
  link.href = '#player-reviews';
  link.innerHTML = renderRatingTeaser(null, locale);

  title.insertAdjacentElement('afterend', link);
  return link;
};

const feedbackEndpoint = () =>
  document.documentElement.dataset.feedbackEndpoint || DEFAULT_FEEDBACK_ENDPOINT;

const votesEndpoint = () =>
  document.documentElement.dataset.feedbackVotesEndpoint || DEFAULT_VOTES_ENDPOINT;

// An empty, successful response is different from an unavailable service.
export const fetchPublicFeedback = async (url, options = {}) => {
  const response = await fetch(url, options);
  const payload = await response.json();
  if (response.status === 404 && payload?.error === 'brand_not_found') return null;
  if (!response.ok || payload?.ok !== true || !payload.summary || !Array.isArray(payload.reviews)) {
    throw new Error('feedback_unavailable');
  }
  return payload;
};

export const fetchFeedbackVotes = async (url, options = {}) => {
  try {
    const response = await fetch(url, options);
    if (!response.ok) return { reviews: {}, replies: {} };
    const payload = await response.json();
    return { reviews: payload?.reviews || {}, replies: payload?.replies || {} };
  } catch {
    // Optional vote counts must not hide otherwise available reviews.
    return { reviews: {}, replies: {} };
  }
};

export const accountBridge = () => window.SpinCrestaAccount || null;

export const waitForAccountBridge = () => new Promise(resolve => {
  if (accountBridge()) {
    resolve(accountBridge());
    return;
  }
  const onReady = () => resolve(accountBridge());
  window.addEventListener('spincresta:account-ready', onReady, { once: true });
  window.setTimeout(() => resolve(accountBridge()), 5000);
});

export const renderRatingOptions = (copy, { idPrefix = 'brand-rating', labelFor = value => starLabel(copy, value) } = {}) => [1, 2, 3, 4, 5].map(value => {
  const label = escapeHtml(labelFor(value));
  const id = escapeHtml(idPrefix + '-' + value);
  return `<input id="${id}" name="rating" type="radio" value="${value}" aria-label="${label}" />
          <label for="${id}" title="${label}" aria-hidden="true">${siteIconMarkup('star', 'site-icon', 22)}</label>`;
}).join('');

export const createBrandFeedbackSection = (brand, locale = 'en') => {
  const copy = COPY[locale] || COPY.en;
  const loadCopy = FEEDBACK_LOAD_COPY[locale] || FEEDBACK_LOAD_COPY.en;
  const section = document.createElement('section');
  section.className = 'brand-player-feedback';
  section.id = 'player-reviews';
  section.innerHTML = `
    <div class="brand-feedback-heading">
      <div>

        <h2>${escapeHtml(copy.title)}</h2>
        <p>${escapeHtml(copy.intro)}</p>
      </div>
      <div class="brand-feedback-score" aria-live="polite">
        <strong data-feedback-average hidden></strong>
        <div class="brand-feedback-stars" data-feedback-stars aria-hidden="true">${renderStars(0)}</div>
        <span data-feedback-counts>${escapeHtml(copy.average)}</span>
      </div>
    </div>
    <div class="brand-feedback-list" data-feedback-list data-state="loading" aria-live="polite">
      <p class="brand-feedback-empty">${escapeHtml(loadCopy.loading)}</p>
    </div>
    <div class="brand-feedback-compose">
      <div class="brand-feedback-compose-intro">
        <h3 id="brand-feedback-compose-title">${siteIconMarkup('star', 'site-icon site-icon--heading')} ${escapeHtml(copy.rateTitle)}</h3>
        <p id="brand-feedback-rating-hint">${escapeHtml(copy.rateHint)}</p>
      </div>
      <button class="brand-feedback-signin" type="button" data-feedback-signin>${escapeHtml(copy.signIn)}</button>
      <button class="brand-feedback-compose-toggle" type="button" data-feedback-compose-toggle aria-controls="brand-feedback-form" hidden></button>
      <form id="brand-feedback-form" data-feedback-form hidden>
        <fieldset class="brand-feedback-rating" aria-labelledby="brand-feedback-compose-title" aria-describedby="brand-feedback-rating-hint">
          <div class="brand-feedback-rating-options">
            ${renderRatingOptions(copy)}
          </div>
        </fieldset>
        <label>
          <span>${escapeHtml(copy.titleLabel)}</span>
          <input name="title" type="text" minlength="3" maxlength="120" placeholder="${escapeHtml(copy.titlePlaceholder)}" />
        </label>
        <label>
          <span>${escapeHtml(copy.bodyLabel)}</span>
          <textarea name="body" rows="4" maxlength="5000" aria-describedby="brand-feedback-body-hint" placeholder="${escapeHtml(copy.bodyPlaceholder)}"></textarea>
        </label>
        <small id="brand-feedback-body-hint">${escapeHtml(copy.bodyHint)}</small>
        <button class="brand-feedback-submit" type="submit">${escapeHtml(copy.submit)}</button>
      </form>
      <p class="brand-feedback-status" data-feedback-status role="status" aria-live="polite"></p>
    </div>
  `;
  section.dataset.brand = brand;
  return section;
};

const renderReviews = (section, payload, copy, teaserCopy, locale, teaserLink, canReply = false) => {
  const average = Number(payload.summary?.averageRating || 0);
  const ratingCount = Number(payload.summary?.ratingCount || 0);
  const reviewCount = Number(payload.summary?.reviewCount || 0);
  const score = section.querySelector('[data-feedback-average]');
  score.hidden = !ratingCount;
  score.textContent = ratingCount ? new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1, maximumFractionDigits: 1,
  }).format(average) : '';
  section.querySelector('[data-feedback-stars]').innerHTML = renderStars(average);
  section.querySelector('[data-feedback-counts]').textContent =
    ratingCount || reviewCount ? formatFeedbackCounts(ratingCount, reviewCount, teaserCopy) : teaserCopy.empty;
  if (teaserLink) teaserLink.innerHTML = renderRatingTeaser(payload.summary, locale);

  const list = section.querySelector('[data-feedback-list]');
  list.dataset.state = 'ready';
  const reviews = Array.isArray(payload.reviews) ? payload.reviews : [];
  if (!reviews.length) {
    list.innerHTML = `<p class="brand-feedback-empty">${siteIconMarkup('chat', 'site-icon site-icon--inline')} ${escapeHtml(copy.noReviews)}</p>`;
    return;
  }

  // Publishing in one discussion should not clear a draft or retry key in another.
  const drafts = new Map();
  list.querySelectorAll?.('[data-review-reply-form]').forEach(form => {
    if (form.elements.body.value) drafts.set(form.dataset.reviewId, form);
  });
  list.innerHTML = reviews.map(review => renderReviewCard(review, locale, canReply)).join('');
  if (drafts.size) {
    list.querySelectorAll('[data-review-reply-form]').forEach(form => {
      const draft = drafts.get(form.dataset.reviewId);
      if (draft) form.replaceWith(draft);
    });
  }
};

export const initBrandFeedback = async ({ brand, brandName = '', brandImage = '', locale = 'en' }) => {
  const main = document.querySelector('body[data-brand] .content-review');
  if (!main || !brand || document.getElementById('player-reviews')) return;

  const copy = COPY[locale] || COPY.en;
  const loadCopy = FEEDBACK_LOAD_COPY[locale] || FEEDBACK_LOAD_COPY.en;
  const teaserCopy = TEASER_COPY[locale] || TEASER_COPY.en;
  const replyCopy = REPLY_COPY[locale] || REPLY_COPY.en;
  const voteCopy = VOTE_COPY[locale] || VOTE_COPY.en;
  const section = createBrandFeedbackSection(brand, locale);
  section.dataset.reviewSection = 'reviews';
  main.append(section);
  const contents = document.querySelector('.brand-section-nav__links');
  if (contents && !contents.querySelector('[data-review-topic="reviews"]')) {
    const link = document.createElement('a');
    link.href = '#player-reviews';
    link.dataset.reviewTopic = 'reviews';
    link.textContent = copy.title;
    if (window.location.hash === link.hash) link.setAttribute('aria-current', 'location');
    contents.append(link);
  }
  if (['127.0.0.1', 'localhost', '[::1]'].includes(window.location.hostname)) {
    // The production API intentionally does not trust local preview origins.
    // Do not present a blocked request as either zero reviews or a live outage.
    const liveUrl = new URL(window.location.pathname, 'https://spincresta.com');
    liveUrl.hash = 'player-reviews';
    const list = section.querySelector('[data-feedback-list]');
    list.dataset.state = 'preview';
    list.innerHTML = `<p class="brand-feedback-empty">${escapeHtml(loadCopy.preview)} <a href="${escapeHtml(liveUrl.href)}">${escapeHtml(teaserCopy.read)}</a></p>`;
    section.querySelector('.brand-feedback-score').remove();
    section.querySelector('.brand-feedback-compose').remove();
    return;
  }
  const teaserLink = createWhyRatingLink(locale);
  const compose = section.querySelector('.brand-feedback-compose');
  const form = section.querySelector('[data-feedback-form]');
  const signIn = section.querySelector('[data-feedback-signin]');
  const composeToggle = section.querySelector('[data-feedback-compose-toggle]');
  const status = section.querySelector('[data-feedback-status]');
  const formToggleCopy = FORM_TOGGLE_COPY[locale] || FORM_TOGGLE_COPY.en;
  const compactComposeQuery = window.matchMedia('(max-width: 720px)');
  let composeExpanded = false;

  const syncAuth = () => {
    const state = accountBridge()?.getState?.() || {};
    const canReview = Boolean(state.signedIn && state.registrationComplete);
    const usesCompactCompose = compactComposeQuery.matches;
    form.hidden = !canReview || (usesCompactCompose && !composeExpanded);
    signIn.hidden = canReview;
    composeToggle.hidden = !canReview || !usesCompactCompose;
    composeToggle.textContent = composeExpanded ? formToggleCopy.close : formToggleCopy.open;
    composeToggle.setAttribute('aria-expanded', composeExpanded ? 'true' : 'false');
  };

  composeToggle.addEventListener('click', () => {
    composeExpanded = !composeExpanded;
    syncAuth();
    if (composeExpanded) {
      window.requestAnimationFrame(() => form.querySelector('input[name="rating"]')?.focus());
    }
  });

  compactComposeQuery.addEventListener?.('change', () => {
    if (!compactComposeQuery.matches) composeExpanded = false;
    syncAuth();
  });

  signIn.addEventListener('click', async () => {
    const bridge = await waitForAccountBridge();
    bridge?.openSignIn?.();
  });

  window.addEventListener('spincresta:account-state', syncAuth);
  window.addEventListener('spincresta:account-ready', syncAuth);
  syncAuth();

  const linkedId = window.location.hash.match(/^#player-review-([a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})$/i)?.[1];
  let scrolledToReview = false;
  let loadVersion = 0;
  const loadFeedback = async ({ fresh = Boolean(linkedId) } = {}) => {
    const version = ++loadVersion;
    const requestUrl = new URL(feedbackEndpoint());
    requestUrl.searchParams.set('brand', brand);
    requestUrl.searchParams.set('limit', '10');
    if (fresh) requestUrl.searchParams.set('_', String(Date.now()));
    const payload = await fetchPublicFeedback(requestUrl, {
      cache: fresh ? 'no-store' : 'default',
      headers: { Accept: 'application/json' },
    });
    if (version !== loadVersion) return;
    const list = section.querySelector('[data-feedback-list]');
    if (!payload) {
      // A missing catalogue entry is not a zero rating. Keep the review
      // section and its anchor, but don't invite a submission the API can't save.
      if (list.dataset.state !== 'ready') {
        list.dataset.state = 'unavailable';
        list.innerHTML = `<p class="brand-feedback-empty">${escapeHtml(copy.unavailable)}</p>`;
        compose.remove();
      }
      return;
    }
    if (!compose.isConnected) section.append(compose);
    updateFeedbackStructuredData(payload, {
      brandName: brandName || brand,
      brandImage,
      locale,
    });
    const ownReview = await Promise.resolve(accountBridge()?.getOwnReview?.(brand)).catch(() => null);
    // Notification links and the author's discussion can fall outside the first ten reviews.
    const ownId = ownReview?.status === 'approved' ? ownReview.id : null;
    for (const id of new Set([linkedId, ownId])) {
      if (!id || payload.reviews.some(review => review.id === id)) continue;
      const threadUrl = new URL(requestUrl);
      threadUrl.searchParams.set('reviewId', id);
      threadUrl.searchParams.set('_', String(Date.now()));
      const thread = await fetchPublicFeedback(threadUrl, { cache: 'no-store' }).catch(() => null);
      const review = thread?.reviews.find(item => item.id === id);
      if (review) payload.reviews.push(review);
    }
    const voteRequestUrl = new URL(votesEndpoint());
    voteRequestUrl.searchParams.set('brand', brand);
    if (fresh) voteRequestUrl.searchParams.set('_', String(Date.now()));
    let votePayload = { reviews: {}, replies: {} };
    if (payload.reviews.length) {
      const voteToken = await Promise.resolve(accountBridge()?.getAccessToken?.()).catch(() => null);
      votePayload = await fetchFeedbackVotes(voteRequestUrl, {
        cache: 'no-store',
        headers: {
          Accept: 'application/json',
          ...(voteToken ? { Authorization: `Bearer ${voteToken}` } : {}),
        },
      });
    }
    if (version !== loadVersion) return;
    const state = accountBridge()?.getState?.() || {};
    const registered = state.signedIn && state.registrationComplete;
    payload.reviews = payload.reviews.map(review => ({
      ...review,
      isOwn: Boolean(registered && review.id === ownId),
      votes: votePayload.reviews?.[review.id] || null,
      replies: (review.replies || []).map(reply => ({
        ...reply,
        votes: votePayload.replies?.[reply.id] || null,
      })),
    }));
    const access = accountBridge()?.getAccountAccess?.() || {};
    const canReply = Boolean(registered && access.representative && (access.brands || []).some(item => item.slug === brand));
    renderReviews(section, payload, copy, teaserCopy, locale, teaserLink, canReply);
    if (linkedId && !scrolledToReview) {
      const linked = document.getElementById('player-review-' + linkedId);
      if (linked) {
        linked.scrollIntoView({ block: 'start' });
        scrolledToReview = true;
      }
    }
    if (ownReview && !section.querySelector(`#player-review-${ownReview.id}`)) {
      const list = section.querySelector('[data-feedback-list]');
      if (list?.querySelector('.brand-feedback-empty')) list.replaceChildren();
      list?.insertAdjacentHTML('afterbegin', renderReviewCard({ ...ownReview, isOwn: true }, locale));
    }
  };

  const attempts = new WeakMap();
  section.addEventListener('submit', async event => {
    const replyForm = event.target.closest?.('[data-review-reply-form]');
    if (!replyForm) return;
    event.preventDefault();
    const textarea = replyForm.elements.body;
    const message = replyForm.querySelector('small');
    const button = replyForm.querySelector('button');
    const body = textarea.value.trim();
    if (body.length < 10) { message.textContent = replyCopy.invalid; textarea.focus(); return; }
    if (button.disabled) return;
    button.disabled = true;
    textarea.readOnly = true;
    button.textContent = replyCopy.sending;
    message.textContent = '';
    try {
      const token = await accountBridge()?.getAccessToken?.();
      if (!replyForm.isConnected) return;
      if (!token) { accountBridge()?.openSignIn?.(); return; }
      // A retry after a lost response must not create another message or email.
      if (attempts.get(replyForm)?.body !== body) {
        attempts.set(replyForm, { body, requestId: crypto.randomUUID() });
      }
      const response = await fetch(document.documentElement.dataset.brandRepliesEndpoint || DEFAULT_REPLIES_ENDPOINT, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewId: replyForm.dataset.reviewId, ...attempts.get(replyForm) }),
      });
      if (!response.ok) throw new Error('reply_failed');
      attempts.delete(replyForm);
      textarea.value = '';
      message.textContent = (THREAD_COPY[locale] || THREAD_COPY.en).sent;
      await loadFeedback({ fresh: true }).catch(showFeedbackLoadError);
    } catch {
      message.textContent = replyCopy.failed;
    } finally {
      button.disabled = false;
      textarea.readOnly = false;
      button.textContent = replyCopy.submit;
    }
  });

  section.addEventListener('click', async event => {
    const button = event.target.closest?.('.brand-feedback-vote');
    if (!button) return;
    const group = button.closest('[data-vote-target][data-vote-id]');
    const bridge = await waitForAccountBridge();
    const state = bridge?.getState?.() || {};
    if (!state.signedIn || !state.registrationComplete) {
      bridge?.openSignIn?.();
      return;
    }
    const token = await bridge?.getAccessToken?.();
    if (!token) {
      bridge?.openSignIn?.();
      return;
    }
    const currentValue = button.classList.contains('is-active') ? Number(button.dataset.voteValue) : 0;
    const value = currentValue === Number(button.dataset.voteValue) ? 0 : Number(button.dataset.voteValue);
    const buttons = Array.from(group.querySelectorAll('.brand-feedback-vote'));
    buttons.forEach(item => { item.disabled = true; });
    status.textContent = '';
    status.dataset.state = '';
    try {
      const response = await fetch(votesEndpoint(), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType: group.dataset.voteTarget, targetId: group.dataset.voteId, value }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        status.textContent = payload.error === 'own_content' ? voteCopy.own : voteCopy.failed;
        status.dataset.state = 'error';
        return;
      }
      buttons.forEach(item => {
        const itemValue = Number(item.dataset.voteValue);
        item.classList.toggle('is-active', payload.myVote === itemValue);
        item.setAttribute('aria-pressed', String(payload.myVote === itemValue));
        item.querySelector('[data-vote-count]').textContent = itemValue === 1 ? payload.likes : payload.dislikes;
      });
    } catch {
      status.textContent = voteCopy.failed;
      status.dataset.state = 'error';
    } finally {
      buttons.forEach(item => { item.disabled = false; });
    }
  });

  const showFeedbackLoadError = () => {
    const list = section.querySelector('[data-feedback-list]');
    if (list.dataset.state === 'ready' || list.dataset.state === 'unavailable') return;
    list.dataset.state = 'error';
    list.innerHTML = `<p class="brand-feedback-empty">${escapeHtml(loadCopy.failed)}</p>`;
  };

  // Token refreshes and favorite changes also emit account-state. Keep unsent replies intact.
  const accessKey = () => {
    const state = accountBridge()?.getState?.() || {};
    return JSON.stringify([state.userId, state.signedIn, state.registrationComplete, state.representative, state.brands]);
  };
  let lastAccess = accessKey();
  const refreshAccess = event => {
    const key = accessKey();
    if (event?.type === 'spincresta:account-state' && key === lastAccess) return;
    lastAccess = key;
    section.querySelectorAll?.('[data-review-reply-form], .is-own-review .brand-feedback-own-status').forEach(item => {
      if (item.matches('form')) item.remove();
      else item.closest('.is-own-review')?.remove();
    });
    loadFeedback({ fresh: true }).catch(showFeedbackLoadError);
  };
  window.addEventListener('spincresta:account-ready', refreshAccess, { once: true });
  window.addEventListener('spincresta:account-state', refreshAccess);

  try {
    await loadFeedback();
  } catch {
    showFeedbackLoadError();
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    status.textContent = '';
    status.dataset.state = '';

    const data = new FormData(form);
    const rating = Number(data.get('rating'));
    const title = String(data.get('title') || '').trim();
    const body = String(data.get('body') || '').trim();
    if (!rating) {
      status.textContent = copy.selectRating;
      status.dataset.state = 'error';
      form.querySelector('input[name="rating"]')?.focus();
      return;
    }
    if ((title && !body) || (body && body.length < 20)) {
      status.textContent = copy.invalidReview;
      status.dataset.state = 'error';
      return;
    }

    const bridge = await waitForAccountBridge();
    const token = await bridge?.getAccessToken?.();
    if (!token) {
      bridge?.openSignIn?.();
      return;
    }

    const button = form.querySelector('.brand-feedback-submit');
    button.disabled = true;
    button.textContent = copy.submitting;
    try {
      const response = await fetch(feedbackEndpoint(), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ brand, rating, title, body, language: locale }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'submission_failed');
      status.textContent = payload.reviewStatus === 'pending' ? copy.pending : copy.ratingSaved;
      status.dataset.state = 'success';
      form.reset();
      composeExpanded = false;
      syncAuth();
      await loadFeedback({ fresh: true });
    } catch {
      status.textContent = copy.failed;
      status.dataset.state = 'error';
    } finally {
      button.disabled = false;
      button.textContent = copy.submit;
    }
  });
};
