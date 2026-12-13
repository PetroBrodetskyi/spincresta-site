// Reviewed replacements for the three pre-carousel country articles. Each
// entry supplies a localized heading, product distinction and concrete check.
const sources = {
  russia: 'https://www.nalog.gov.ru/rn55/news/activities_fts/16612290/',
  romania: 'https://registru.onjn.gov.ro/alege-clasa',
  slovakia: 'https://www.urhh.sk/licencie-2/legalne-webove-stranky/',
};
const copy = {
  en: [
    ['Gambling Guide', 'Local rules', 'What to verify'],
    ['Online Gambling in Russia', 'Russia prohibits online casinos. The exception for interactive bets with licensed bookmakers and totalizators does not cover slots or roulette.', 'The [Federal Tax Service] explains the distinction. A Russian-language website or a balance in rubles does not establish authorization.'],
    ['Online Casinos in Romania', 'In Romania, the ONJN distinguishes a gambling operator’s Class I license from a service provider’s Class II license.', 'Check which company runs the site. Under the [ONJN license classes], a payment processor’s Class II license does not authorize the casino itself.'],
    ['Online Casinos in Slovakia', 'Slovakia’s gambling regulator, ÚRHH, publishes the websites authorized to offer online gambling. An overseas license does not replace Slovak authorization.', 'Match the domain and operator against the [ÚRHH list of legal websites]. Check whether the license covers casino games or sports betting.'],
  ],
  uk: [
    ['Гід з азартних ігор', 'Місцеві правила', 'Що перевірити'],
    ['Азартні ігри онлайн в Росії', 'У Росії онлайн-казино заборонені. Виняток для інтерактивних ставок у ліцензованих букмекерів і тоталізаторів не поширюється на слоти чи рулетку.', 'Відмінність пояснює [Федеральна податкова служба]. Російськомовний сайт або рахунок у рублях не підтверджують наявності дозволу.'],
    ['Онлайн-казино в Румунії', 'У Румунії ONJN розрізняє ліцензію класу I для організатора азартних ігор і ліцензію класу II для постачальника послуг.', 'Перевірте, яка компанія керує сайтом. За [класифікацією ONJN] ліцензія класу II платіжного сервісу не дає казино права проводити ігри.'],
    ['Онлайн-казино у Словаччині', 'Словацький регулятор ÚRHH публікує перелік сайтів, які мають право проводити азартні ігри онлайн. Іноземна ліцензія не замінює словацького дозволу.', 'Звірте домен і назву оператора з [переліком дозволених сайтів ÚRHH]. Уточніть, на що видано ліцензію: ігри казино чи спортивні ставки.'],
  ],
  de: [
    ['Glücksspiel-Ratgeber', 'Rechtslage', 'So prüfen Sie das Angebot'],
    ['Online-Glücksspiel in Russland', 'Online-Casinos sind in Russland verboten. Die Ausnahme für Online-Wetten bei zugelassenen Buchmachern und Totalisatoren gilt nicht für Spielautomaten oder Roulette.', 'Die [russische Steuerbehörde] erläutert die Abgrenzung. Eine russischsprachige Website oder ein Konto in Rubel ist kein Nachweis für eine Zulassung.'],
    ['Online-Casinos in Rumänien', 'Die rumänische Aufsicht ONJN unterscheidet zwischen der Betreiberlizenz der Klasse I und der Dienstleisterlizenz der Klasse II.', 'Prüfen Sie, welches Unternehmen die Website betreibt. Nach der [Einteilung der ONJN] berechtigt die Klasse-II-Lizenz eines Zahlungsdienstleisters nicht zum Betrieb des Casinos.'],
    ['Online-Casinos in der Slowakei', 'Die slowakische Aufsicht ÚRHH veröffentlicht die zugelassenen Glücksspiel-Websites. Eine ausländische Lizenz ersetzt die slowakische Zulassung nicht.', 'Gleichen Sie Domain und Betreiber mit der [Liste zugelassener Websites der ÚRHH] ab. Achten Sie darauf, ob die Lizenz Casinospiele oder Sportwetten umfasst.'],
  ],
  es: [
    ['Guía de juego', 'Normativa local', 'Qué comprobar'],
    ['Juegos de azar en línea en Rusia', 'Rusia prohíbe los casinos en línea. La excepción para las apuestas interactivas con casas de apuestas y operadores de apuestas mutuas autorizados no incluye las tragamonedas ni la ruleta.', 'El [Servicio Federal de Impuestos] explica la distinción. Una web en ruso o una cuenta en rublos no acreditan una autorización.'],
    ['Casinos en línea en Rumanía', 'En Rumanía, la ONJN distingue la licencia de clase I del operador de juego de la licencia de clase II del proveedor de servicios.', 'Comprueba qué empresa gestiona el sitio. Según la [clasificación de la ONJN], la licencia de clase II de un procesador de pagos no autoriza al casino a ofrecer juegos.'],
    ['Casinos en línea en Eslovaquia', 'El regulador eslovaco ÚRHH publica los sitios autorizados para ofrecer juegos de azar en línea. Una licencia extranjera no sustituye a la autorización eslovaca.', 'Contrasta el dominio y el operador con la [lista de sitios autorizados de la ÚRHH]. Comprueba si la licencia cubre juegos de casino o apuestas deportivas.'],
  ],
  it: [
    ['Guida al gioco', 'Norme locali', 'Cosa verificare'],
    ['Gioco online in Russia', 'La Russia vieta i casinò online. La deroga per le scommesse interattive presso bookmaker e totalizzatori autorizzati non comprende slot e roulette.', 'Il [servizio fiscale federale] spiega la distinzione. Un sito in russo o un conto in rubli non dimostrano che il servizio sia autorizzato.'],
    ['Casinò online in Romania', 'In Romania, l’ONJN distingue la licenza di classe I degli operatori di gioco dalla licenza di classe II dei fornitori di servizi.', 'Verifica quale società gestisce il sito. Secondo la [classificazione dell’ONJN], la licenza di classe II di un intermediario di pagamento non autorizza il casinò a offrire giochi.'],
    ['Casinò online in Slovacchia', 'L’autorità slovacca ÚRHH pubblica i siti autorizzati a offrire gioco online. Una licenza estera non sostituisce l’autorizzazione slovacca.', 'Confronta il dominio e il nome del gestore con l’[elenco dei siti autorizzati dell’ÚRHH]. Verifica se la licenza copre i giochi da casinò o le scommesse sportive.'],
  ],
  pl: [
    ['Przewodnik po hazardzie', 'Lokalne przepisy', 'Co sprawdzić'],
    ['Hazard online w Rosji', 'Kasyna internetowe są w Rosji zakazane. Wyjątek dla zakładów interaktywnych u licencjonowanych bukmacherów i w totalizatorach nie obejmuje automatów ani ruletki.', 'Różnicę wyjaśnia [Federalna Służba Podatkowa]. Rosyjska wersja językowa strony ani konto w rublach nie świadczą o posiadaniu zezwolenia.'],
    ['Kasyna online w Rumunii', 'Rumuński organ nadzoru ONJN odróżnia licencję klasy I dla organizatora gier od licencji klasy II dla usługodawcy.', 'Sprawdź, jaka firma prowadzi serwis. Zgodnie z [klasyfikacją ONJN] licencja klasy II operatora płatności nie uprawnia kasyna do oferowania gier.'],
    ['Kasyna online na Słowacji', 'Słowacki regulator ÚRHH publikuje wykaz stron uprawnionych do oferowania gier hazardowych online. Zagraniczna licencja nie zastępuje słowackiego zezwolenia.', 'Porównaj domenę i nazwę operatora z [wykazem legalnych stron ÚRHH]. Sprawdź, czy licencja dotyczy gier kasynowych, czy zakładów sportowych.'],
  ],
  pt: [
    ['Guia de jogo', 'Regras locais', 'O que verificar'],
    ['Jogo online na Rússia', 'A Rússia proíbe os casinos online. A exceção para apostas interativas em casas de apostas e operadores de apostas mútuas licenciados não abrange slots nem roleta.', 'O [Serviço Federal de Impostos] explica a distinção. Um site em russo ou uma conta em rublos não comprovam que o operador esteja autorizado.'],
    ['Casinos online na Roménia', 'Na Roménia, a ONJN distingue a licença de classe I do operador de jogo da licença de classe II do prestador de serviços.', 'Confirme qual é a empresa que gere o site. Segundo a [classificação da ONJN], a licença de classe II de um prestador de serviços de pagamento não autoriza o casino a oferecer jogos.'],
    ['Casinos online na Eslováquia', 'O regulador eslovaco ÚRHH publica os sites autorizados a oferecer jogo online. Uma licença estrangeira não substitui a autorização eslovaca.', 'Compare o domínio e o nome do operador com a [lista de sites autorizados do ÚRHH]. Verifique se a licença abrange jogos de casino ou apostas desportivas.'],
  ],
  fr: [
    ['Guide des jeux d’argent', 'Réglementation locale', 'Points à vérifier'],
    ['Jeux d’argent en ligne en Russie', 'La Russie interdit les casinos en ligne. L’exception prévue pour les paris interactifs auprès de bookmakers et d’opérateurs de paris mutuels agréés ne couvre ni les machines à sous ni la roulette.', 'Le [Service fédéral des impôts] explique cette distinction. Une interface en russe ou un compte en roubles ne prouvent pas que le site est autorisé.'],
    ['Casinos en ligne en Roumanie', 'En Roumanie, l’ONJN distingue la licence de classe I des exploitants de jeux de la licence de classe II des prestataires de services.', 'Vérifiez quelle société exploite le site. Selon la [classification de l’ONJN], la licence de classe II d’un prestataire de paiement n’autorise pas le casino à proposer des jeux.'],
    ['Casinos en ligne en Slovaquie', 'Le régulateur slovaque ÚRHH publie la liste des sites autorisés à proposer des jeux en ligne. Une licence étrangère ne remplace pas l’autorisation slovaque.', 'Comparez le domaine et le nom de l’exploitant avec la [liste des sites autorisés de l’ÚRHH]. Vérifiez si la licence couvre les jeux de casino ou les paris sportifs.'],
  ],
  hi: [
    ['जुए के नियम', 'स्थानीय नियम', 'क्या जाँचें'],
    ['रूस में ऑनलाइन जुआ', 'रूस में ऑनलाइन कैसीनो प्रतिबंधित हैं। लाइसेंस प्राप्त सट्टेबाज़ों और टोटलाइज़ेटर के ज़रिए ऑनलाइन दाँव लगाने की जो छूट है, वह स्लॉट या रूलेट पर लागू नहीं होती।', '[संघीय कर सेवा] ने यह अंतर स्पष्ट किया है। साइट रूसी भाषा में होने या खाते में रूबल दिखने से यह साबित नहीं होता कि साइट को अनुमति मिली है।'],
    ['रोमानिया में ऑनलाइन कैसीनो', 'रोमानिया का नियामक ONJN खेल संचालकों को श्रेणी I का और सेवा प्रदाताओं को श्रेणी II का लाइसेंस देता है।', 'देखें कि साइट किस कंपनी के नियंत्रण में है। [ONJN के वर्गीकरण] के अनुसार भुगतान सेवा की श्रेणी II की अनुमति कैसीनो को खेल चलाने का अधिकार नहीं देती।'],
    ['स्लोवाकिया में ऑनलाइन कैसीनो', 'स्लोवाक नियामक ÚRHH ऑनलाइन जुआ चलाने की अनुमति पाने वाली साइटों की सूची जारी करता है। विदेशी लाइसेंस स्लोवाक अनुमति की जगह नहीं लेता।', 'डोमेन और संचालक का नाम [ÚRHH की अधिकृत साइटों की सूची] से मिलाएँ। देखें कि लाइसेंस कैसीनो खेलों के लिए है या खेलों पर सट्टेबाज़ी के लिए।'],
  ],
  fi: [
    ['Rahapeliopas', 'Paikalliset säännöt', 'Mitä kannattaa tarkistaa?'],
    ['Rahapelaaminen verkossa Venäjällä', 'Venäjällä nettikasinot ovat kiellettyjä. Toimiluvan saaneiden vedonvälittäjien ja totalisaattorien verkkovedonlyöntiä koskeva poikkeus ei kata kolikkopelejä eikä rulettia.', '[Venäjän veroviranomainen] selittää, mitä poikkeus koskee. Venäjänkielinen sivusto tai ruplamääräinen pelitili ei osoita, että palvelulla on lupa toimia.'],
    ['Nettikasinot Romaniassa', 'Romanian rahapeliviranomainen ONJN myöntää luokan I lupia pelinjärjestäjille ja luokan II lupia palveluntarjoajille.', 'Tarkista, mikä yritys ylläpitää sivustoa. [ONJN:n lupaluokituksen] mukaan maksupalvelun luokan II lupa ei oikeuta kasinoa järjestämään pelejä.'],
    ['Nettikasinot Slovakiassa', 'Slovakian rahapeliviranomainen ÚRHH julkaisee luettelon hyväksytyistä rahapelisivustoista. Ulkomainen toimilupa ei korvaa Slovakian lupaa.', 'Vertaa verkkotunnusta ja yhtiön nimeä [ÚRHH:n hyväksymien sivustojen luetteloon]. Tarkista, kattaako lupa kasinopelit vai vedonlyönnin.'],
  ],
};

export function syncRegulatoryGuide(html, lang, country) {
  if (!Object.hasOwn(sources, country.slug)) return html;
  const [guide, rules, verify] = copy[lang][0];
  const [title, description, check] = copy[lang][{russia:1, romania:2, slovakia:3}[country.slug]];
  const body = check.replace(/\[([^\]]+)\]/, (_, label) => '<a href="'+sources[country.slug]+'" target="_blank" rel="noopener noreferrer">'+label+'</a>');
  const section = /<section class="content(?: bg-image-[\w-]+-footer"|" data-local-guide)\s*>[\s\S]*?<\/section>/g;
  let count = 0;
  html = html.replace(section, old => {
    if (!old.includes('class="container content-article"')) return old;
    count++;
    return '<section class="content" data-local-guide>\n        <div class="container content-article">\n          <h2 class="title" id="gambling-guide">'+guide+'</h2>\n          <div class="timeline country-guide-carousel" data-carousel="gambling-guide" tabindex="0">\n            <div><h3>'+rules+'</h3><p>'+description+'</p></div>\n            <div><h3>'+verify+'</h3><p>'+body+'</p></div>\n          </div>\n        </div>\n      </section>';
  });
  if (count !== 1) throw Error('Expected one legal guide: '+lang+'/'+country.slug);
  return html.replace(/<h1>[^<]+<\/h1>/, '<h1>'+title+'</h1>').replace(/<title>[^<]+<\/title>/, '<title>'+title+'</title>')
    .replace(/((?:name|property)="((?:og:|twitter:)?description|(?:og:|twitter:)title)"\s+content=")[^"]*(")/g, (_, a, key, b) => a+(key.endsWith('title')?title:description)+b)
    .replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (_, a, data, b) => {
      const graph = JSON.parse(data);
      for (const n of graph['@graph'] || []) {
        if (n['@type'] === 'WebPage') Object.assign(n, {name:title, description});
        if (n['@type'] === 'BreadcrumbList') n.itemListElement.at(-1).name=title;
      }
      return a+JSON.stringify(graph).replaceAll('<','\\u003c')+b;
    });
}
