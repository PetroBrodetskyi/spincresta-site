// Archive label, archive link, article link, industry category, archive description.
const labels = {
  en: ['News', 'All news', 'Read article', 'Industry news', 'SpinCresta updates and news from the online casino industry, including changes to player reviews, payment methods, and player protection.'],
  de: ['Neuigkeiten', 'Alle Meldungen', 'Artikel lesen', 'Branchennews', 'Neues von SpinCresta und aus der Online-Casino-Branche. Hier lesen Sie, was sich bei Spielerbewertungen, Zahlungen und Spielerschutz ändert.'],
  es: ['Noticias', 'Todas las noticias', 'Leer artículo', 'Sector del juego', 'Novedades de SpinCresta y noticias del sector de los casinos en línea sobre las reseñas de jugadores, los métodos de pago y la protección del jugador.'],
  it: ['Notizie', 'Tutte le notizie', 'Leggi l’articolo', 'Notizie dal settore', 'Le novità di SpinCresta e le notizie dal mondo dei casinò online su recensioni dei giocatori, metodi di pagamento e tutela dei giocatori.'],
  pl: ['Aktualności', 'Wszystkie aktualności', 'Czytaj artykuł', 'Z branży', 'Nowości na SpinCresta i wiadomości z branży kasyn internetowych. Sprawdź, co zmienia się w opiniach graczy, płatnościach i ochronie graczy.'],
  uk: ['Новини', 'Усі новини', 'Читати статтю', 'Новини індустрії', 'Новини SpinCresta та індустрії онлайн-казино. Розповідаємо про нові можливості сайту, зміни у способах оплати та захист гравців.'],
  pt: ['Notícias', 'Todas as notícias', 'Ler artigo', 'Notícias do setor', 'Novidades da SpinCresta e notícias do setor dos casinos online sobre avaliações, métodos de pagamento e proteção dos jogadores.'],
  fr: ['Actualités', 'Toutes les actualités', 'Lire l’article', 'Actualités du secteur', 'Les nouveautés de SpinCresta et l’actualité des casinos en ligne : avis des joueurs, moyens de paiement et protection des joueurs.'],
  hi: ['समाचार', 'सभी समाचार', 'लेख पढ़ें', 'उद्योग की खबरें', 'SpinCresta और ऑनलाइन कैसीनो से जुड़ी खबरें पढ़ें। जानें कि खिलाड़ियों की समीक्षाओं, भुगतान के तरीकों और खिलाड़ियों की सुरक्षा में क्या बदलाव हुए हैं।'],
  fi: ['Uutiset', 'Kaikki uutiset', 'Lue artikkeli', 'Alan uutiset', 'Uutisia SpinCrestan uusista ominaisuuksista ja nettikasinoalalta. Lue, mikä muuttuu pelaaja-arvosteluissa, maksutavoissa ja pelaajansuojassa.'],
};

const articles = {
  "en": [
    "Articles",
    "All articles",
    "Contents",
    "More articles"
  ],
  "uk": [
    "Статті",
    "Усі статті",
    "Зміст",
    "Інші статті"
  ],
  "de": [
    "Artikel",
    "Alle Artikel",
    "Inhalt",
    "Weitere Artikel"
  ],
  "es": [
    "Artículos",
    "Todos los artículos",
    "Contenido",
    "Más artículos"
  ],
  "it": [
    "Articoli",
    "Tutti gli articoli",
    "Indice",
    "Altri articoli"
  ],
  "pl": [
    "Artykuły",
    "Wszystkie artykuły",
    "Spis treści",
    "Więcej artykułów"
  ],
  "pt": [
    "Artigos",
    "Todos os artigos",
    "Índice",
    "Mais artigos"
  ],
  "fr": [
    "Articles",
    "Tous les articles",
    "Sommaire",
    "Autres articles"
  ],
  "hi": [
    "लेख",
    "सभी लेख",
    "विषय सूची",
    "अन्य लेख"
  ],
  "fi": [
    "Artikkelit",
    "Kaikki artikkelit",
    "Sisällys",
    "Muita artikkeleita"
  ]
};
// A single category registry for archive sections, article cards and metadata.
export const articleCategories = ['spincresta', 'news', 'igaming', 'events', 'guides'];
const categoryCopy = {
  en: ['News', 'iGaming', 'Events', 'Guides', 'Article categories', 'No articles in this category yet.'],
  de: ['Nachrichten', 'iGaming', 'Events', 'Ratgeber', 'Artikelkategorien', 'In dieser Kategorie gibt es noch keine Artikel.'],
  es: ['Noticias', 'iGaming', 'Eventos', 'Guías', 'Categorías de artículos', 'Todavía no hay artículos en esta categoría.'],
  it: ['Notizie', 'iGaming', 'Eventi', 'Guide', 'Categorie degli articoli', 'Non ci sono ancora articoli in questa categoria.'],
  pl: ['Aktualności', 'iGaming', 'Wydarzenia', 'Poradniki', 'Kategorie artykułów', 'W tej kategorii nie ma jeszcze artykułów.'],
  uk: ['Новини', 'iGaming', 'Події', 'Гіди', 'Категорії статей', 'У цій категорії поки немає статей.'],
  pt: ['Notícias', 'iGaming', 'Eventos', 'Guias', 'Categorias de artigos', 'Ainda não há artigos nesta categoria.'],
  fr: ['Actualités', 'iGaming', 'Événements', 'Guides', 'Catégories d’articles', 'Il n’y a pas encore d’articles dans cette catégorie.'],
  hi: ['समाचार', 'iGaming', 'इवेंट', 'गाइड', 'लेख की श्रेणियाँ', 'इस श्रेणी में अभी कोई लेख नहीं है।'],
  fi: ['Uutiset', 'iGaming', 'Tapahtumat', 'Oppaat', 'Artikkelien kategoriat', 'Tässä kategoriassa ei ole vielä artikkeleita.'],
};
const editorialMetaCopy = {
  en: ['Published', 'By', 'SpinCresta editorial team', 'Read time'],
  de: ['Veröffentlicht', 'Von', 'SpinCresta-Redaktion', 'Lesezeit'],
  es: ['Publicado', 'Autoría', 'Redacción de SpinCresta', 'Tiempo de lectura'],
  it: ['Pubblicato', 'Autore', 'Redazione di SpinCresta', 'Tempo di lettura'],
  pl: ['Opublikowano', 'Autor', 'Redakcja SpinCresta', 'Czas czytania'],
  uk: ['Опубліковано', 'Автор', 'Редакція SpinCresta', 'Час читання'],
  pt: ['Publicado', 'Autor', 'Redação da SpinCresta', 'Tempo de leitura'],
  fr: ['Publié', 'Auteur', 'Rédaction de SpinCresta', 'Temps de lecture'],
  hi: ['प्रकाशन', 'लेखक', 'SpinCresta संपादकीय टीम', 'पढ़ने का समय'],
  fi: ['Julkaistu', 'Kirjoittaja', 'SpinCrestan toimitus', 'Lukuaika'],
};

export const newsCopy = Object.fromEntries(Object.entries(labels).map(([lang, [, , read, industry, description]]) => {
  const [news, all, contents, more] = articles[lang];
  const [updates, igaming, events, guides, categoryLabel, emptyCategory] = categoryCopy[lang];
  const categories = { spincresta: 'SpinCresta', news: updates, igaming, events, guides };
  const [published, author, editorialTeam, readTime] = editorialMetaCopy[lang];
  return [lang, { news, all, contents, more, read, industry, description, categories, categoryLabel, emptyCategory, published, author, editorialTeam, readTime }];
}));
