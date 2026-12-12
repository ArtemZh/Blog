/* Hack Map: українська, польська, англійська.
   Мова — як у всьому блозі: ?lang=, потім localStorage['pmp-lang'], інакше українська.
   Перемикання перезавантажує сторінку: так простіше, ніж перемальовувати мапу, графіки й картки.
   Код сторінки пише англійською; цей файл перекладає готовий DOM (цілі текстові вузли й атрибути)
   і дає L() для тексту на canvas і в службових рядках. Дані з джерел (назви компаній, CVE, алерти) не чіпаємо. */
(function () {
  'use strict';
  const LANGS = ['uk', 'pl', 'en'];
  const q = new URLSearchParams(location.search).get('lang');
  let saved = null; try { saved = localStorage.getItem('pmp-lang'); } catch (e) {}
  const LANG = LANGS.includes(q) ? q : LANGS.includes(saved) ? saved : 'uk';
  if (LANGS.includes(q)) { try { localStorage.setItem('pmp-lang', q); } catch (e) {} }
  window.LANG = LANG;
  window.LOC = { uk: 'uk-UA', pl: 'pl-PL', en: 'en-GB' }[LANG];
  document.documentElement.lang = LANG;

  // множина: uk — 1 / 2–4 / 5+, pl — 1 / 2–4 / 5+ (з винятками 12–14)
  const plural = (n, f) => { n = Math.abs(n); const a = n % 10, b = n % 100; return n === 1 || (LANG === 'uk' && a === 1 && b !== 11) ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]; };
  window.plural = plural;
  // у коді сторінки: TR(англ, укр, пол) і PN(n, [укр×3], [пол×3], [англ×2])
  window.TR = (en, uk, pl) => (LANG === 'uk' ? uk : LANG === 'pl' ? pl : en);
  window.PN = (n, uk, pl, en) => `${n} ${LANG === 'en' ? (n === 1 ? en[0] : en[1]) : plural(n, LANG === 'uk' ? uk : pl)}`;
  const P = (n, a, b, c) => `${n} ${plural(+n, [a, b, c])}`;

  // Словник: англійська → [українська, польська]
  const D = {
    // шапка, вкладки, меню
    'Hack Map': ['Hack Map', 'Hack Map'],
    'What got hacked this week · open sources, updated daily': ['Що зламали цього тижня · відкриті джерела, щодня', 'Co zhakowano w tym tygodniu · otwarte źródła, codziennie'],
    'Hack Map: what got hacked this week': ['Hack Map: що зламали цього тижня', 'Hack Map: co zhakowano w tym tygodniu'],
    'Search': ['Пошук', 'Szukaj'],
    'My software': ['Моє ПЗ', 'Moje oprogramowanie'],
    'Share ▾': ['Поділитися ▾', 'Udostępnij ▾'],
    'Share': ['Поділитися', 'Udostępnij'],
    'Copy link to this view': ['Скопіювати посилання на цей вигляд', 'Kopiuj link do tego widoku'],
    'Filters, range and screen are kept': ['Фільтри, період і екран зберігаються', 'Filtry, zakres i ekran zostają zachowane'],
    'Make a 30-day video · square': ['Відео за 30 днів · квадрат', 'Wideo z 30 dni · kwadrat'],
    'Make a 30-day video · wide': ['Відео за 30 днів · широке', 'Wideo z 30 dni · szerokie'],
    'LinkedIn and Instagram feed': ['Стрічка LinkedIn та Instagram', 'Feed LinkedIn i Instagram'],
    'Slides, YouTube, X': ['Слайди, YouTube, X', 'Slajdy, YouTube, X'],
    'Screens': ['Екрани', 'Ekrany'],
    'Overview': ['Огляд', 'Przegląd'],
    'Incidents': ['Інциденти', 'Incydenty'],
    'Trends': ['Тренди', 'Trendy'],
    'Active filters': ['Активні фільтри', 'Aktywne filtry'],
    'Skip to incidents': ['До інцидентів', 'Przejdź do incydentów'],
    'Skip to timeline': ['До шкали часу', 'Przejdź do osi czasu'],
    'Language': ['Мова', 'Język'],
    'Loading…': ['Завантаження…', 'Wczytywanie…'],
    'Exploited vulnerabilities, data breaches, ransomware claims and internet outages from open sources, updated daily. Loading this week\'s data…': ['Вразливості під атакою, витоки даних, заяви вимагачів і збої інтернету з відкритих джерел, щодня. Завантажуємо дані тижня…', 'Wykorzystywane luki, wycieki danych, deklaracje grup ransomware i awarie internetu z otwartych źródeł, codziennie. Wczytujemy dane z tego tygodnia…'],
    'Could not load today\'s data. Try again in a minute.': ['Не вдалося завантажити дані. Спробуйте за хвилину.', 'Nie udało się wczytać danych. Spróbuj za minutę.'],

    // типи
    'Data breaches': ['Витоки даних', 'Wycieki danych'], 'Data breach': ['Витік даних', 'Wyciek danych'], 'Breaches': ['Витоки', 'Wycieki'],
    'Ransomware claims': ['Заяви вимагачів', 'Deklaracje ransomware'], 'Ransomware claim': ['Заява вимагачів', 'Deklaracja ransomware'], 'Ransomware': ['Вимагачі', 'Ransomware'],
    'Flaws under attack': ['Вразливості під атакою', 'Luki pod atakiem'], 'Flaw under attack': ['Вразливість під атакою', 'Luka pod atakiem'], 'Flaws': ['Вразливості', 'Luki'],
    'Fixes to install': ['Виправлення до встановлення', 'Poprawki do instalacji'], 'Fix to install': ['Виправлення до встановлення', 'Poprawka do instalacji'], 'Fixes': ['Виправлення', 'Poprawki'],
    'Malware servers': ['Сервери шкідливого ПЗ', 'Serwery złośliwego oprogramowania'], 'Malware server': ['Сервер шкідливого ПЗ', 'Serwer złośliwego oprogramowania'], 'Malware': ['Шкідливе ПЗ', 'Malware'],
    'Internet outages': ['Збої інтернету', 'Awarie internetu'], 'Internet outage': ['Збій інтернету', 'Awaria internetu'], 'Outages': ['Збої', 'Awarie'],
    'flaw under attack': ['вразливість під атакою', 'luka pod atakiem'], 'flaws under attack': ['вразливостей під атакою', 'luk pod atakiem'],
    'fix to install': ['виправлення до встановлення', 'poprawka do instalacji'], 'fixes to install': ['виправлень до встановлення', 'poprawek do instalacji'],
    'malware server': ['сервер шкідливого ПЗ', 'serwer złośliwego oprogramowania'], 'malware servers': ['серверів шкідливого ПЗ', 'serwerów złośliwego oprogramowania'],

    // статуси
    'Confirmed': ['Підтверджено', 'Potwierdzone'], 'Verified by the source': ['Підтверджено джерелом', 'Potwierdzone przez źródło'],
    'Reported, not verified': ['Повідомлено, не перевірено', 'Zgłoszone, niezweryfikowane'], 'Reported, not yet verified': ['Повідомлено, ще не перевірено', 'Zgłoszone, jeszcze niezweryfikowane'],
    'Claimed by attackers': ['Заява зловмисників', 'Deklaracja atakujących'], 'Claimed by a ransomware group on its leak site, not a confirmed breach': ['Заява групи вимагачів на її сайті витоків, не підтверджений злам', 'Deklaracja grupy ransomware na jej stronie z wyciekami, a nie potwierdzone włamanie'],
    'Disputed': ['Під сумнівом', 'Podważone'], 'Marked as fabricated or contested': ['Позначено як вигадку чи спірне', 'Oznaczone jako zmyślone lub sporne'],
    'Fix available': ['Є виправлення', 'Jest poprawka'], 'A fix is out, no attacks seen yet': ['Виправлення вийшло, атак ще не бачили', 'Poprawka jest, ataków jeszcze nie widziano'],
    'Watch list': ['Під наглядом', 'Do obserwacji'], 'Not seen in attacks yet, but more likely to be attacked than 90% of known flaws (FIRST EPSS)': ['В атаках ще не бачили, але ризик атаки вищий, ніж у 90% відомих вразливостей (FIRST EPSS)', 'Jeszcze nie widziana w atakach, ale bardziej narażona niż 90% znanych luk (FIRST EPSS)'],
    'Under attack': ['Під атакою', 'Pod atakiem'],

    // технології, екосистеми, набори
    'VPN & firewalls': ['VPN і файрволи', 'VPN i zapory'], 'Operating systems': ['Операційні системи', 'Systemy operacyjne'], 'Browsers': ['Браузери', 'Przeglądarki'],
    'Email & communications': ['Пошта й зв\'язок', 'Poczta i komunikacja'], 'Web apps & CMS': ['Вебзастосунки й CMS', 'Aplikacje webowe i CMS'], 'Virtualisation & cloud': ['Віртуалізація й хмара', 'Wirtualizacja i chmura'],
    'Backup & file transfer': ['Резервні копії й обмін файлами', 'Kopie zapasowe i przesyłanie plików'], 'Industrial systems': ['Промислові системи', 'Systemy przemysłowe'], 'Mobile': ['Мобільні', 'Mobilne'],
    'Dev tools, databases, ERP': ['Інструменти розробки, бази даних, ERP', 'Narzędzia deweloperskie, bazy danych, ERP'], 'Routers, cameras, NAS': ['Роутери, камери, NAS', 'Routery, kamery, NAS'],
    'Office & documents': ['Офіс і документи', 'Biuro i dokumenty'], 'IT management & remote access': ['Керування ІТ і віддалений доступ', 'Zarządzanie IT i zdalny dostęp'], 'Sign-in systems': ['Системи входу', 'Systemy logowania'], 'Other': ['Інше', 'Inne'],
    'npm (JavaScript)': ['npm (JavaScript)', 'npm (JavaScript)'],
    'Small office': ['Невеликий офіс', 'Małe biuro'], 'Online shop': ['Інтернет-магазин', 'Sklep internetowy'], 'Dev team': ['Команда розробки', 'Zespół deweloperski'],
    'drop in background traffic': ['падіння фонового трафіку', 'spadek ruchu tła'], 'routing changes': ['зміни маршрутизації', 'zmiany routingu'], 'failed ping tests': ['невдалі пінг-перевірки', 'nieudane testy ping'], 'drop in Google traffic': ['падіння трафіку до Google', 'spadek ruchu do Google'],

    // огляд, плитки, шкала
    'Top this week': ['Головне цього тижня', 'Najważniejsze w tym tygodniu'], 'This week': ['Цього тижня', 'W tym tygodniu'], 'this week': ['цього тижня', 'w tym tygodniu'],
    'All incidents →': ['Усі інциденти →', 'Wszystkie incydenty →'], 'Read →': ['Читати →', 'Czytaj →'], 'Open list →': ['Відкрити список →', 'Otwórz listę →'],
    'Map of incidents': ['Мапа інцидентів', 'Mapa incydentów'], 'Incident list': ['Список інцидентів', 'Lista incydentów'], 'Incidents by type': ['Інциденти за типом', 'Incydenty według typu'],
    'Time range': ['Період', 'Zakres czasu'], 'This range by type': ['Цей період за типом', 'Ten zakres według typu'], 'darker = more': ['темніше = більше', 'ciemniej = więcej'],
    'Each point on the map is also listed on the Incidents screen.': ['Кожна точка на мапі є і в списку на екрані «Інциденти».', 'Każdy punkt na mapie jest też na liście na ekranie „Incydenty”.'],
    'Incidents per day, last 30 days. Arrow keys pick a day, Escape goes back to 7 days. Drag to choose a range.': ['Інциденти за днями, останні 30 днів. Стрілки вибирають день, Escape повертає 7 днів. Перетягніть, щоб вибрати період.', 'Incydenty dziennie, ostatnie 30 dni. Strzałki wybierają dzień, Escape wraca do 7 dni. Przeciągnij, aby wybrać zakres.'],
    'Incidents per day for the current filters, last 30 days. Click a day to show only that day.': ['Інциденти за днями з поточними фільтрами, останні 30 днів. Клікніть день, щоб показати лише його.', 'Incydenty dziennie dla bieżących filtrów, ostatnie 30 dni. Kliknij dzień, aby pokazać tylko jego.'],
    'Official alerts': ['Офіційні попередження', 'Oficjalne ostrzeżenia'], 'From government agencies. Not affected by filters.': ['Від державних агенцій. Фільтри на них не діють.', 'Od agencji rządowych. Filtry ich nie dotyczą.'],
    'No new alerts in the last 30 days.': ['За останні 30 днів нових попереджень немає.', 'Brak nowych ostrzeżeń w ostatnich 30 dniach.'],
    'Alerts arrive with the next data update. Reload the page in a minute.': ['Попередження з\'являться з наступним оновленням даних. Оновіть сторінку за хвилину.', 'Ostrzeżenia pojawią się przy następnej aktualizacji danych. Odśwież stronę za minutę.'],
    'Ransomware groups': ['Групи вимагачів', 'Grupy ransomware'], 'Vendors in flaws under attack': ['Вендори з вразливостями під атакою', 'Dostawcy z lukami pod atakiem'],
    'Countries (victims and outages)': ['Країни (жертви й збої)', 'Kraje (ofiary i awarie)'], 'Countries hit': ['Уражені країни', 'Dotknięte kraje'],
    'Technologies under attack': ['Технології під атакою', 'Technologie pod atakiem'], 'Malware families': ['Сімейства шкідливого ПЗ', 'Rodziny złośliwego oprogramowania'], 'Package ecosystems in fixes': ['Екосистеми пакетів у виправленнях', 'Ekosystemy pakietów w poprawkach'],
    'Last 7 days vs the 7 days before': ['Останні 7 днів проти попередніх 7', 'Ostatnie 7 dni wobec poprzednich 7'], 'vs usual': ['порівняно зі звичним', 'wobec zwykłego'], 'usual': ['як зазвичай', 'jak zwykle'],
    'Nothing big this week.': ['Цього тижня нічого великого.', 'W tym tygodniu nic dużego.'], 'Quiet so far.': ['Поки тихо.', 'Na razie cicho.'],
    'Show 30 days': ['Показати 30 днів', 'Pokaż 30 dni'], 'Show all 30 days': ['Показати всі 30 днів', 'Pokaż wszystkie 30 dni'],
    'Show the whole world': ['Показати весь світ', 'Pokaż cały świat'], 'Whole world': ['Весь світ', 'Cały świat'],
    'Does this affect you?': ['Чи стосується це вас?', 'Czy to cię dotyczy?'], 'Does any of this affect you?': ['Чи стосується щось із цього вас?', 'Czy coś z tego cię dotyczy?'],
    'Does any of this hit your company? Add your software, we check it here, in your browser.': ['Чи зачіпає щось із цього вашу компанію? Додайте своє ПЗ — перевіримо тут, у вашому браузері.', 'Czy coś z tego dotyka twojej firmy? Dodaj swoje oprogramowanie — sprawdzimy to tutaj, w przeglądarce.'],
    'of these match your software in the last 30 days.': ['з них стосуються вашого ПЗ за останні 30 днів.', 'z nich dotyczy twojego oprogramowania w ostatnich 30 dniach.'],
    'Open my report': ['Відкрити мій звіт', 'Otwórz mój raport'], 'Report →': ['Звіт →', 'Raport →'],
    'Act now · flaws under attack': ['Діяти зараз · вразливості під атакою', 'Działaj teraz · luki pod atakiem'], 'Act now': ['Діяти зараз', 'Działaj teraz'],
    'Watch list · chance of attack in 30 days': ['Під наглядом · шанс атаки за 30 днів', 'Do obserwacji · szansa ataku w 30 dni'],
    'Pick from a list': ['Вибрати зі списку', 'Wybierz z listy'], 'Upload a file': ['Завантажити файл', 'Wgraj plik'], 'Upload a package file': ['Завантажити файл пакетів', 'Wgraj plik pakietów'],
    'Your software': ['Ваше ПЗ', 'Twoje oprogramowanie'], 'Only my software': ['Лише моє ПЗ', 'Tylko moje oprogramowanie'],
    'Show everything, not only my software': ['Показати все, не лише моє ПЗ', 'Pokaż wszystko, nie tylko moje oprogramowanie'],
    'Show only these': ['Показати лише їх', 'Pokaż tylko te'], 'Show only these on the map and list': ['Показати лише їх на мапі й у списку', 'Pokaż tylko te na mapie i liście'],
    '✓ Map and list show only these': ['✓ На мапі й у списку лише вони', '✓ Mapa i lista pokazują tylko te'],
    'See them in the list →': ['Дивитися в списку →', 'Zobacz na liście →'], 'Show them': ['Показати', 'Pokaż'],
    'Matches your software': ['Збігається з вашим ПЗ', 'Pasuje do twojego oprogramowania'], 'seen with your software': ['помічено з вашим ПЗ', 'widziane z twoim oprogramowaniem'],

    // список і фільтри
    'Filters': ['Фільтри', 'Filtry'], 'Filter by': ['Фільтр', 'Filtruj według'], 'Close filters': ['Закрити фільтри', 'Zamknij filtry'],
    'Clear filters': ['Скинути фільтри', 'Wyczyść filtry'], 'Clear all filters': ['Скинути всі фільтри', 'Wyczyść wszystkie filtry'], 'Clear ×': ['Скинути ×', 'Wyczyść ×'], 'Back to all ×': ['Назад до всіх ×', 'Wróć do wszystkich ×'],
    'Most important': ['Найважливіше', 'Najważniejsze'], 'Latest': ['Найновіше', 'Najnowsze'],
    'What happened': ['Що сталося', 'Co się stało'], 'Where · vendor': ['Де · вендор', 'Gdzie · dostawca'], 'Impact': ['Масштаб', 'Skala'], 'Status': ['Статус', 'Status'], 'When': ['Коли', 'Kiedy'],
    'CVSS for flaws, accounts for breaches, duration for outages': ['CVSS для вразливостей, акаунти для витоків, тривалість для збоїв', 'CVSS dla luk, konta dla wycieków, czas trwania dla awarii'],
    'How long it lasted': ['Скільки тривало', 'Jak długo trwało'],
    'Today': ['Сьогодні', 'Dziś'], 'Yesterday': ['Учора', 'Wczoraj'], 'today': ['сьогодні', 'dziś'], 'yesterday': ['учора', 'wczoraj'], 'tomorrow': ['завтра', 'jutro'],
    'No matches in the last 30 days.': ['За останні 30 днів збігів немає.', 'Brak dopasowań w ostatnich 30 dniach.'],
    'Nothing in this range.': ['У цьому періоді нічого.', 'W tym zakresie nic.'], 'Nothing matches.': ['Нічого не знайдено.', 'Nic nie pasuje.'],
    'Nothing was reported in this range.': ['У цьому періоді нічого не повідомляли.', 'W tym zakresie nic nie zgłoszono.'],
    'Widen the time range or clear a filter.': ['Розширте період або скиньте фільтр.', 'Poszerz zakres czasu lub wyczyść filtr.'],
    'Click a row to read it in plain words. Use the filters on the left; numbers update as you filter.': ['Клікніть рядок, щоб прочитати простими словами. Фільтри зліва; числа оновлюються одразу.', 'Kliknij wiersz, aby przeczytać prostymi słowami. Filtry są po lewej; liczby zmieniają się od razu.'],
    'Top of the list · click any row to read it': ['Перший у списку · клікніть будь-який рядок, щоб прочитати', 'Pierwszy na liście · kliknij dowolny wiersz, aby przeczytać'],
    'Filters cleared to show this incident': ['Фільтри скинуто, щоб показати цей інцидент', 'Filtry wyczyszczone, aby pokazać ten incydent'],
    'That incident is older than 30 days, so it is no longer on the map.': ['Цей інцидент старший за 30 днів, тому його вже немає на мапі.', 'Ten incydent jest starszy niż 30 dni, więc nie ma go już na mapie.'],
    'Unknown, not on the map': ['Невідомо, не на мапі', 'Nieznane, nie na mapie'], 'Name withheld by the group': ['Назву приховала група', 'Nazwę ukryła grupa'],
    '(not on the map: they have no real location)': ['(не на мапі: у них немає справжнього місця)', '(nie na mapie: nie mają rzeczywistej lokalizacji)'],
    'Undo': ['Скасувати', 'Cofnij'], 'Link copied': ['Посилання скопійовано', 'Link skopiowany'],
    'Link copied: filters, range and screen are kept': ['Посилання скопійовано: фільтри, період і екран збережено', 'Link skopiowany: filtry, zakres i ekran zachowane'],

    // картка
    'Close': ['Закрити', 'Zamknij'], 'Open at source ↗': ['Відкрити в джерелі ↗', 'Otwórz w źródle ↗'],
    'Group': ['Група', 'Grupa'], 'Vendor': ['Вендор', 'Dostawca'], 'Industry': ['Галузь', 'Branża'], 'Severity': ['Критичність', 'Krytyczność'],
    'Chance of attack': ['Шанс атаки', 'Szansa ataku'], 'Fix by': ['Виправити до', 'Napraw do'], 'Technology': ['Технологія', 'Technologia'], 'Products': ['Продукти', 'Produkty'],
    'Ecosystem': ['Екосистема', 'Ekosystem'], 'Seen by': ['Помітили', 'Wykryte przez'], 'Last seen': ['Востаннє бачили', 'Ostatnio widziane'], 'Added': ['Додано', 'Dodano'],
    'Started': ['Почалося', 'Początek'], 'Breach date': ['Дата витоку', 'Data wycieku'], 'Location': ['Місце', 'Lokalizacja'], 'Domain': ['Домен', 'Domena'], 'Source': ['Джерело', 'Źródło'],
    'used by ransomware': ['використовують вимагачі', 'używana przez ransomware'],
    'Add it to My software to see everything that affects you.': ['Додайте в «Моє ПЗ», щоб бачити все, що вас стосується.', 'Dodaj do „Moje oprogramowanie”, aby widzieć wszystko, co cię dotyczy.'],
    'Add →': ['Додати →', 'Dodaj →'], 'What to do': ['Що робити', 'Co zrobić'], 'Timeline': ['Хронологія', 'Oś czasu'],
    'CISA deadline for US federal agencies:': ['Термін CISA для федеральних агенцій США:', 'Termin CISA dla agencji federalnych USA:'],
    '· deadline passed': ['· термін минув', '· termin minął'], 'deadline passed': ['термін минув', 'termin minął'],
    'Read the CISA advisory for affected versions, then apply the vendor\'s update or the mitigations it lists. Keep these devices off the internet and behind a firewall.': ['Перегляньте бюлетень CISA щодо уражених версій, потім встановіть оновлення вендора або застосуйте заходи з нього. Не виставляйте ці пристрої в інтернет, тримайте їх за файрволом.', 'Sprawdź w biuletynie CISA, których wersji to dotyczy, a potem zainstaluj aktualizację dostawcy lub zastosuj opisane środki. Nie wystawiaj tych urządzeń do internetu, trzymaj je za zaporą.'],
    'Check whether your email is in this breach, change the password there and anywhere you reused it, and turn on two-factor sign-in.': ['Перевірте, чи є ваша пошта в цьому витоку, змініть там пароль і всюди, де він повторюється, і ввімкніть двофакторний вхід.', 'Sprawdź, czy twój e-mail jest w tym wycieku, zmień tam hasło i wszędzie, gdzie go powtarzasz, i włącz logowanie dwuetapowe.'],
    'Check your email · haveibeenpwned.com ↗': ['Перевірити пошту · haveibeenpwned.com ↗', 'Sprawdź e-mail · haveibeenpwned.com ↗'],
    'Block the listed indicators on your firewall or DNS filter and check logs for connections to them.': ['Заблокуйте ці індикатори на файрволі чи DNS-фільтрі й перевірте журнали на з\'єднання з ними.', 'Zablokuj te wskaźniki na zaporze lub filtrze DNS i sprawdź logi pod kątem połączeń z nimi.'],
    'If you got a letter from them, follow its steps, and watch for phishing that uses their name.': ['Якщо отримали від них лист, виконайте кроки з нього й остерігайтеся фішингу від їхнього імені.', 'Jeśli dostałeś od nich list, wykonaj opisane kroki i uważaj na phishing pod ich nazwą.'],
    'If you are a customer or supplier, watch for their notice and for phishing that uses their name.': ['Якщо ви їхній клієнт чи постачальник, чекайте на їхнє повідомлення й остерігайтеся фішингу від їхнього імені.', 'Jeśli jesteś ich klientem lub dostawcą, czekaj na ich komunikat i uważaj na phishing pod ich nazwą.'],
    'Change that password, and anywhere you reused it.': ['Змініть цей пароль і всюди, де він повторюється.', 'Zmień to hasło i wszędzie, gdzie go powtarzasz.'],
    'If you work with them, expect phishing that uses their name.': ['Якщо працюєте з ними, чекайте фішингу від їхнього імені.', 'Jeśli z nimi współpracujesz, spodziewaj się phishingu pod ich nazwą.'],
    'Services hosted there, and people working from there, may be unreachable.': ['Сервіси, розміщені там, і люди, що працюють звідти, можуть бути недоступні.', 'Usługi tam hostowane i osoby stamtąd pracujące mogą być nieosiągalne.'],
    'Servers that control infected computers were seen here.': ['Тут помітили сервери, що керують зараженими комп\'ютерами.', 'Tu widziano serwery sterujące zainfekowanymi komputerami.'],
    'Ask IT to block them on the firewall and check logs for connections.': ['Попросіть ІТ заблокувати їх на файрволі й перевірити журнали на з\'єднання.', 'Poproś IT o zablokowanie ich na zaporze i sprawdzenie logów pod kątem połączeń.'],
    'Attacks confirmed, added to CISA KEV': ['Атаки підтверджено, додано в CISA KEV', 'Ataki potwierdzone, dodano do CISA KEV'], 'Fix published (GitHub)': ['Виправлення опубліковано (GitHub)', 'Poprawka opublikowana (GitHub)'],
    'CISA deadline to fix': ['Термін CISA на виправлення', 'Termin CISA na naprawę'], 'Breach happened': ['Стався витік', 'Doszło do wycieku'], 'Made public': ['Оприлюднено', 'Upubliczniono'],
    'Company told the SEC': ['Компанія повідомила SEC', 'Firma powiadomiła SEC'], 'Reported to regulators': ['Повідомлено регуляторам', 'Zgłoszono regulatorom'],
    'Outage started': ['Збій почався', 'Awaria się zaczęła'], 'Flaw published, no attacks seen yet': ['Вразливість опубліковано, атак ще не бачили', 'Luka opublikowana, ataków jeszcze nie widziano'],
    'Advisory and fix published': ['Опубліковано бюлетень і виправлення', 'Opublikowano biuletyn i poprawkę'], 'this claim is the light bar': ['ця заява — світлий стовпчик', 'ta deklaracja to jasny słupek'],
    'Same kind of technology': ['Така сама технологія', 'Ten sam rodzaj technologii'], 'Same ecosystem': ['Та сама екосистема', 'Ten sam ekosystem'],
    'Confirmed by the company to the SEC': ['Підтверджено компанією в SEC', 'Potwierdzone przez firmę w SEC'], 'Reported to the California Attorney General': ['Повідомлено генпрокурору Каліфорнії', 'Zgłoszone prokuratorowi generalnemu Kalifornii'],
    'A ransomware group': ['Група вимагачів', 'Grupa ransomware'], 'this country': ['цій країні', 'tym kraju'],

    // моє ПЗ
    'See which attacks affect what your company uses. Everything stays in this browser: files are read here and never uploaded.': ['Подивіться, які атаки зачіпають те, чим користується ваша компанія. Усе лишається в цьому браузері: файли читаються тут і нікуди не завантажуються.', 'Zobacz, które ataki dotyczą tego, czego używa twoja firma. Wszystko zostaje w tej przeglądarce: pliki są czytane tutaj i nigdzie nie są wysyłane.'],
    'Pick from the list': ['Виберіть зі списку', 'Wybierz z listy'], 'Search the catalogue': ['Пошук у каталозі', 'Szukaj w katalogu'], 'Search 300+ vendors and products…': ['Пошук серед 300+ вендорів і продуктів…', 'Szukaj wśród 300+ dostawców i produktów…'],
    '300+ vendors and products attackers go after': ['300+ вендорів і продуктів, на які полюють зловмисники', '300+ dostawców i produktów, na które polują atakujący'],
    'Or type a name': ['Або введіть назву', 'Lub wpisz nazwę'], 'Product or vendor name': ['Назва продукту чи вендора', 'Nazwa produktu lub dostawcy'], 'e.g. Fortinet, Jira': ['напр. Fortinet, Jira', 'np. Fortinet, Jira'], 'Add': ['Додати', 'Dodaj'],
    'Upload a package list or inventory': ['Завантажте список пакетів чи інвентар', 'Wgraj listę pakietów lub inwentarz'], 'Choose file': ['Вибрати файл', 'Wybierz plik'],
    'package.json, requirements.txt, pom.xml, go.mod, CSV or Excel': ['package.json, requirements.txt, pom.xml, go.mod, CSV або Excel', 'package.json, requirements.txt, pom.xml, go.mod, CSV lub Excel'],
    'What we will check': ['Що перевіримо', 'Co sprawdzimy'], 'Clear all': ['Очистити все', 'Wyczyść wszystko'], 'Export ▾': ['Експорт ▾', 'Eksport ▾'],
    'Open, edit, upload back here': ['Відкрийте, змініть і завантажте сюди', 'Otwórz, edytuj i wgraj z powrotem'], 'For any spreadsheet': ['Для будь-якої таблиці', 'Dla dowolnego arkusza'],
    'Cancel': ['Скасувати', 'Anuluj'], 'Save & see report': ['Зберегти й переглянути звіт', 'Zapisz i zobacz raport'],
    'We check flaws under attack, fixes and malware. Data breaches and ransomware claims are not matched.': ['Перевіряємо вразливості під атакою, виправлення й шкідливе ПЗ. Витоки й заяви вимагачів не зіставляємо.', 'Sprawdzamy luki pod atakiem, poprawki i złośliwe oprogramowanie. Wycieków i deklaracji ransomware nie dopasowujemy.'],
    'Nothing yet. Pick, type or upload above.': ['Поки нічого. Виберіть, введіть або завантажте вище.', 'Na razie nic. Wybierz, wpisz lub wgraj powyżej.'],
    'Not in the catalogue. Type the name on the right instead.': ['Немає в каталозі. Введіть назву праворуч.', 'Brak w katalogu. Wpisz nazwę po prawej.'],
    'Click to edit': ['Клікніть, щоб змінити', 'Kliknij, aby edytować'], 'Package list': ['Список пакетів', 'Lista pakietów'], 'Cleared everything': ['Усе очищено', 'Wszystko wyczyszczone'], 'Forgot the package list': ['Список пакетів забуто', 'Lista pakietów zapomniana'],
    'Tell us what software your company uses. We check it against flaws attackers use right now, fixes to install and malware servers, and keep the result here, in your browser.': ['Вкажіть, яким ПЗ користується ваша компанія. Звіримо його з вразливостями, які зараз атакують, виправленнями й серверами шкідливого ПЗ, а результат залишимо тут, у вашому браузері.', 'Podaj, jakiego oprogramowania używa twoja firma. Porównamy je z lukami atakowanymi teraz, poprawkami do instalacji i serwerami złośliwego oprogramowania, a wynik zostanie tutaj, w przeglądarce.'],
    'Pick your software or upload a package list. We match it against flaws under attack, fixes and malware, in your browser.': ['Виберіть своє ПЗ або завантажте список пакетів. Звіримо його з вразливостями під атакою, виправленнями й шкідливим ПЗ у вашому браузері.', 'Wybierz swoje oprogramowanie lub wgraj listę pakietów. Porównamy je z lukami pod atakiem, poprawkami i malware w przeglądarce.'],
    'Add my software': ['Додати моє ПЗ', 'Dodaj moje oprogramowanie'], 'Edit my software': ['Змінити моє ПЗ', 'Edytuj moje oprogramowanie'],
    'What affects you': ['Що вас стосується', 'Co cię dotyczy'], 'Save as PDF': ['Зберегти як PDF', 'Zapisz jako PDF'], 'Save as HTML': ['Зберегти як HTML', 'Zapisz jako HTML'],
    'flaws under attack · ': ['вразливостей під атакою · ', 'luk pod atakiem · '], 'flaws attackers use today': ['вразливості, які атакують сьогодні', 'luki atakowane dziś'],
    'a fix is out': ['виправлення вже є', 'poprawka jest'], 'a fix is out, no attacks seen yet': ['виправлення вже є, атак ще не бачили', 'poprawka jest, ataków jeszcze nie widziano'],
    'likely to be attacked': ['ймовірно атакуватимуть', 'prawdopodobnie zaatakowane'], 'more likely to be attacked than 90% of known flaws': ['ризик атаки вищий, ніж у 90% відомих вразливостей', 'bardziej narażone niż 90% znanych luk'],
    'Nothing to install right now.': ['Зараз нічого встановлювати.', 'Na razie nic do zainstalowania.'], 'Nothing on the watch list.': ['Під наглядом нічого.', 'Nic do obserwacji.'],
    'No flaws under attack match your software. Good news, or a name is spelled differently in the sources.': ['Жодна вразливість під атакою не збігається з вашим ПЗ. Це добра новина — або назву в джерелах написано інакше.', 'Żadna luka pod atakiem nie pasuje do twojego oprogramowania. To dobra wiadomość — albo nazwa w źródłach jest zapisana inaczej.'],
    'No flaws under attack, fixes or malware match it. That is good news, or a name is spelled differently in the sources.': ['Жодна вразливість під атакою, виправлення чи шкідливе ПЗ не збігаються. Це добра новина — або назву в джерелах написано інакше.', 'Nic nie pasuje: ani luki pod atakiem, ani poprawki, ani malware. To dobra wiadomość — albo nazwa w źródłach jest zapisana inaczej.'],
    '— good news, or spelled differently in the sources': ['— добра новина, або в джерелах написано інакше', '— dobra wiadomość albo w źródłach zapisano inaczej'],
    'Matches in the last 30 days': ['Збіги за останні 30 днів', 'Dopasowania w ostatnich 30 dniach'], 'a newer version': ['новішу версію', 'nowszą wersję'],
    'Edit': ['Змінити', 'Edytuj'], 'Show everything': ['Показати все', 'Pokaż wszystko'], 'Remove': ['Прибрати', 'Usuń'],

    // загальне, підписи
    'last 24 h': ['за 24 год', 'ostatnie 24 h'], 'in 30 days': ['за 30 днів', 'w 30 dni'], 'last 30 days': ['останні 30 днів', 'ostatnie 30 dni'], ', last 30 days': [', останні 30 днів', ', ostatnie 30 dni'],
    '30 days ago': ['30 днів тому', '30 dni temu'], 'from the map': ['з мапи', 'z mapy'], 'open sources': ['відкриті джерела', 'otwarte źródła'],
    'Made with Hack Map · from open sources.': ['Зроблено в Hack Map · з відкритих джерел.', 'Zrobione w Hack Map · z otwartych źródeł.'],
    'Vendor: ': ['Вендор: ', 'Dostawca: '], 'Group: ': ['Група: ', 'Grupa: '],
    'What got hacked': ['Що зламали', 'Co zhakowano'], 'in 30 days': ['за 30 днів', 'w 30 dni'], 'What got hacked in 30 days': ['Що зламали за 30 днів', 'Co zhakowano w 30 dni'], 'Hack Map · open sources': ['Hack Map · відкриті джерела', 'Hack Map · otwarte źródła'],
    'Search incidents': ['Пошук інцидентів', 'Szukaj incydentów'], 'Search company, vendor, CVE, product, group, country…': ['Компанія, вендор, CVE, продукт, група, країна…', 'Firma, dostawca, CVE, produkt, grupa, kraj…'],
    'Selected': ['Вибрано', 'Wybrane'], 'Map marker': ['Мітка на мапі', 'Znacznik na mapie'],
    'Tip': ['Порада', 'Wskazówka'], 'Your exposure': ['Що стосується вас', 'Co cię dotyczy'], 'Borders:': ['Кордони:', 'Granice:'],
    'Zoom in': ['Наблизити', 'Przybliż'], 'Zoom out': ['Віддалити', 'Oddal'], 'Toggle attribution': ['Показати джерела мапи', 'Pokaż źródła mapy'], 'Map': ['Мапа', 'Mapa'], 'Sort': ['Сортування', 'Sortowanie'],
    'New critical and high flaws not yet seen in attacks, in the top 10% most likely to be attacked according to': ['Нові критичні й високі вразливості, яких ще не бачили в атаках, з-поміж 10% найімовірніших цілей за даними', 'Nowe krytyczne i wysokie luki, jeszcze niewidziane w atakach, w górnych 10% najbardziej narażonych według'],
    '. A forecast, not a fact.': ['. Це прогноз, а не факт.', '. To prognoza, nie fakt.'],
    'Show all types again': ['Знову показати всі типи', 'Pokaż znów wszystkie typy'], 'Claimed': ['Заява', 'Deklaracja'],
    'Attackers are already doing this.': ['Зловмисники вже це роблять.', 'Atakujący już to robią.'], 'A forecast, not a fact.': ['Це прогноз, а не факт.', 'To prognoza, nie fakt.'],
  };

  // Дієслова з шаблону «зловмисник може …»
  const VERB = {
    'run their own code on it': ['запустити на ньому свій код', 'uruchomić na nim własny kod'],
    'get into it without a password': ['увійти в нього без пароля', 'dostać się do niego bez hasła'],
    'read or change its database': ['читати чи змінювати його базу даних', 'czytać lub zmieniać jego bazę danych'],
    'read files from it': ['читати з нього файли', 'czytać z niego pliki'],
    'take admin rights on it': ['отримати на ньому права адміністратора', 'przejąć na nim uprawnienia administratora'],
    'reach your internal systems through it': ['дістатися через нього до ваших внутрішніх систем', 'dostać się przez niego do twoich systemów wewnętrznych'],
    'hijack user sessions in it': ['перехопити в ньому сесії користувачів', 'przejąć w nim sesje użytkowników'],
    'knock it out': ['вивести його з ладу', 'wyłączyć go'],
    'read sensitive data from it': ['читати з нього чутливі дані', 'czytać z niego wrażliwe dane'],
    'break into it': ['зламати його', 'włamać się do niego'],
  };
  const k = LANG === 'uk' ? 0 : 1;
  const verb = (v) => (VERB[v] ? VERB[v][k] : v);
  const U = (uk, pl) => (LANG === 'uk' ? uk : pl);
  const tail = (s) => {
    if (!s) return '';
    if (s === ' Attackers are already doing this.') return ' ' + D['Attackers are already doing this.'][k];
    const m = s.match(/^ Not seen in attacks yet, but it is more likely to be attacked than (\d+)% of known vulnerabilities\.$/);
    return m ? U(` В атаках ще не бачили, але ризик атаки вищий, ніж у ${m[1]}% відомих вразливостей.`, ` Jeszcze nie widziana w atakach, ale bardziej narażona niż ${m[1]}% znanych luk.`) : s;
  };
  const tr = (s) => (D[s] ? D[s][k] : s);

  // Шаблони з числами й назвами: весь вузол має збігтися
  const R = [
    [/^(\d+) (days?|h) · (.+)$/, (m) => `${m[2] === 'h' ? U(`${m[1]} год`, `${m[1]} h`) : U(P(m[1], 'день', 'дні', 'днів'), P(m[1], 'dzień', 'dni', 'dni'))} · ${m[3].split(', ').map(tr).join(', ')}`],
    [/^(\d+)m ago$/, (m) => U(`${m[1]} хв тому`, `${m[1]} min temu`)],
    [/^(\d+)h ago$/, (m) => U(`${m[1]} год тому`, `${m[1]} godz. temu`)],
    [/^(\d+)d ago$/, (m) => U(`${m[1]} дн. тому`, `${m[1]} dni temu`)],
    [/^(\d+)m ago ↗$/, (m) => U(`${m[1]} хв тому ↗`, `${m[1]} min temu ↗`)],
    [/^(\d+)h ago ↗$/, (m) => U(`${m[1]} год тому ↗`, `${m[1]} godz. temu ↗`)],
    [/^(\d+)d ago ↗$/, (m) => U(`${m[1]} дн. тому ↗`, `${m[1]} dni temu ↗`)],
    [/^in (\d+) days$/, (m) => U(`через ${P(m[1], 'день', 'дні', 'днів')}`, `za ${P(m[1], 'dzień', 'dni', 'dni')}`)],
    [/^(\d+) days ago$/, (m) => U(`${P(m[1], 'день', 'дні', 'днів')} тому`, `${P(m[1], 'dzień', 'dni', 'dni')} temu`)],
    [/^last (\d+) days?$/, (m) => U(`за ${P(m[1], 'день', 'дні', 'днів')}`, `ostatnie ${P(m[1], 'dzień', 'dni', 'dni')}`)],
    [/^last (\d+) h$/, (m) => U(`за ${m[1]} год`, `ostatnie ${m[1]} h`)],
    [/^(.+) incidents? here: (.+)$/, null],
    [/^Updated (.+) · Sources · About$/, (m) => U(`Оновлено ${tr2(m[1])} · Джерела · Про карту`, `Zaktualizowano ${tr2(m[1])} · Źródła · O mapie`)],
    [/^Show more \((\d+) left\)$/, (m) => U(`Показати ще (лишилося ${m[1]})`, `Pokaż więcej (zostało ${m[1]})`)],
    [/^Filters · (\d+)$/, (m) => U(`Фільтри · ${m[1]}`, `Filtry · ${m[1]}`)],
    [/^\+(\d+) without location → list$/, (m) => U(`+${m[1]} без місця → список`, `+${m[1]} bez lokalizacji → lista`)],
    [/^(\S+) ×([\d.]+) this week →$/, (m) => `${tr(m[1])} ×${m[2]} ${U('цього тижня', 'w tym tygodniu')} →`],
    [/^All (\d+) at RansomLook ↗$/, (m) => U(`Усі ${m[1]} на RansomLook ↗`, `Wszystkie ${m[1]} w RansomLook ↗`)],
    [/^Severity ([\d.]+) of 10$/, (m) => U(`Критичність ${m[1]} з 10`, `Krytyczność ${m[1]} z 10`)],
    [/^([\d.]+)% in 30 days$/, (m) => U(`${m[1]}% за 30 днів`, `${m[1]}% w 30 dni`)],
    [/^(\d+)% chance in 30 days$/, (m) => U(`${m[1]}% шанс за 30 днів`, `${m[1]}% szansy w 30 dni`)],
    [/^([\d.,]+[KM]?) accounts$/, (m) => U(`${m[1]} акаунтів`, `${m[1]} kont`)],
    [/^(\d+) products$/, (m) => U(P(m[1], 'продукт', 'продукти', 'продуктів'), P(m[1], 'produkt', 'produkty', 'produktów'))],
    [/^Only (.+)$/, (m) => U(`Лише ${m[1]}`, `Tylko ${m[1]}`)],
    [/^Group: (.+)$/, (m) => U(`Група: ${m[1]}`, `Grupa: ${m[1]}`)],
    [/^Vendor: (.+)$/, (m) => U(`Вендор: ${m[1]}`, `Dostawca: ${m[1]}`)],
    [/^Adds (.+)$/, (m) => U(`Додає ${m[1]}`, `Dodaje ${m[1]}`)],
    [/^Remove filter: (.+)$/, (m) => U(`Прибрати фільтр: ${tr2(m[1])}`, `Usuń filtr: ${tr2(m[1])}`)],
    [/^Remove (.+)$/, (m) => U(`Прибрати ${m[1]}`, `Usuń ${m[1]}`)],
    [/^Removed (.+)$/, (m) => U(`Прибрано ${m[1]}`, `Usunięto ${m[1]}`)],
    [/^Forget (.+)$/, (m) => U(`Забути ${m[1] === 'the package list' ? 'список пакетів' : m[1]}`, `Zapomnij ${m[1] === 'the package list' ? 'listę pakietów' : m[1]}`)],
    [/^Use (.+)\?$/, (m) => U(`Користуєтеся ${m[1]}?`, `Używasz ${m[1]}?`)],
    [/^(\d+) in this area$/, (m) => U(`${m[1]} у цій області`, `${m[1]} w tym obszarze`)],
    [/^More victims of (.+)$/, (m) => U(`Інші жертви ${m[1]}`, `Inne ofiary ${m[1]}`)],
    [/^More (.+) flaws under attack$/, (m) => U(`Інші вразливості ${m[1]} під атакою`, `Inne luki ${m[1]} pod atakiem`)],
    [/^More (.+) fixes$/, (m) => U(`Інші виправлення ${m[1]}`, `Inne poprawki ${m[1]}`)],
    [/^(.+) elsewhere$/, (m) => U(`${m[1]} деінде`, `${m[1]} gdzie indziej`)],
    [/^Earlier outages in (.+)$/, (m) => U(`Попередні збої: ${m[1]}`, `Wcześniejsze awarie: ${m[1]}`)],
    [/^More in (.+)$/, (m) => U(`Ще в цій країні: ${m[1]}`, `Więcej w tym kraju: ${m[1]}`)],
    [/^Official alerts · (\d+)$/, (m) => U(`Офіційні попередження · ${m[1]}`, `Oficjalne ostrzeżenia · ${m[1]}`)],
    [/^Claims by (.+) · last 30 days$/, (m) => U(`Заяви ${m[1]} · останні 30 днів`, `Deklaracje ${m[1]} · ostatnie 30 dni`)],
    [/^CISA advisory (.+) ↗$/, (m) => U(`Бюлетень CISA ${m[1]} ↗`, `Biuletyn CISA ${m[1]} ↗`)],
    [/^Vendor advisory · (.+) ↗$/, (m) => U(`Бюлетень вендора · ${m[1]} ↗`, `Biuletyn dostawcy · ${m[1]} ↗`)],
    [/^based in (.+)$/, (m) => U(`· з країни: ${m[1]}`, `· z kraju: ${m[1]}`)],
    [/^([\d.]+) \/ 10( CVSS)?$/, (m) => `${m[1]} / 10${m[2] || ''}`],
    [/^If you use (.+), an attacker may be able to (.+?)\.((?: .+)?)$/, (m) => U(`Якщо ви користуєтеся ${m[1]}, зловмисник може ${verb(m[2])}.`, `Jeśli używasz ${m[1]}, atakujący może ${verb(m[2])}.`) + tail(m[3])],
    [/^If your software uses the (.+) package, an attacker may be able to (.+?)\.((?: .+)?)$/, (m) => U(`Якщо ваше ПЗ використовує пакет ${m[1]}, зловмисник може ${verb(m[2])}.`, `Jeśli twoje oprogramowanie używa pakietu ${m[1]}, atakujący może ${verb(m[2])}.`) + tail(m[3])],
    [/^Ask IT: do we run (.+?), and is it updated(?: before (.+))?\?$/, (m) => U(`Запитайте ІТ: чи є в нас ${m[1]} і чи оновлено${m[2] ? ` до ${m[2]}` : ''}?`, `Zapytaj IT: czy mamy ${m[1]} i czy jest zaktualizowany${m[2] ? ` przed ${m[2]}` : ''}?`)],
    [/^Ask your developers: do we depend on (.+), and is it updated\?$/, (m) => U(`Запитайте розробників: чи залежимо ми від ${m[1]} і чи оновлено?`, `Zapytaj programistów: czy zależymy od ${m[1]} i czy jest zaktualizowany?`)],
    [/^(.+) told California regulators that people's personal data was exposed in a breach\.$/, (m) => U(`${m[1]} повідомила регуляторів Каліфорнії, що персональні дані людей потрапили у витік.`, `${m[1]} poinformowała regulatorów w Kalifornii, że dane osobowe ludzi wyciekły.`)],
    [/^(.+) told US regulators that a cyberattack is serious enough to matter to its investors\.$/, (m) => U(`${m[1]} повідомила регуляторів США, що кібератака досить серйозна, щоб це було важливо для інвесторів.`, `${m[1]} poinformowała regulatorów w USA, że cyberatak jest na tyle poważny, że ma znaczenie dla inwestorów.`)],
    [/^If you had an account at (.+), your email( and password)? may be in criminals' hands\.$/, (m) => U(`Якщо у вас був акаунт у ${m[1]}, ваша пошта${m[2] ? ' й пароль можуть' : ' може'} бути в руках злочинців.`, `Jeśli miałeś konto w ${m[1]}, twój e-mail${m[2] ? ' i hasło mogą' : ' może'} być w rękach przestępców.`)],
    [/^A ransomware group says it stole data from (.+)\. That is the group's claim, not a confirmed breach\.$/, (m) => U(`Група вимагачів заявляє, що викрала дані компанії ${m[1]}. Це заява групи, а не підтверджений злам.`, `Grupa ransomware twierdzi, że ukradła dane firmy ${m[1]}. To deklaracja grupy, a nie potwierdzone włamanie.`)],
    [/^Internet access in (.+) dropped well below normal( \(seen by one signal only, not confirmed\))?\.$/, (m) => U(`${m[1] === 'this country' ? 'У цій країні' : m[1] + ':'} доступ до інтернету впав значно нижче норми${m[2] ? ' (бачить лише один сигнал, не підтверджено)' : ''}.`, `${m[1] === 'this country' ? 'W tym kraju' : m[1] + ':'} dostęp do internetu spadł znacznie poniżej normy${m[2] ? ' (widzi to tylko jeden sygnał, niepotwierdzone)' : ''}.`)],
    [/^(.+) listed (.+) as a victim on its leak site\. This is the group's claim, not a confirmed breach: groups exaggerate, re-post old leaks and sometimes name the wrong company\.$/, (m) => U(`${m[1] === 'A ransomware group' ? 'Група вимагачів' : m[1]} назвала ${m[2]} жертвою на своєму сайті витоків. Це заява групи, а не підтверджений злам: групи перебільшують, перевикладають старі витоки й часом називають не ту компанію.`, `${m[1] === 'A ransomware group' ? 'Grupa ransomware' : m[1]} wymieniła ${m[2]} jako ofiarę na swojej stronie z wyciekami. To deklaracja grupy, a nie potwierdzone włamanie: grupy przesadzają, publikują stare wycieki i czasem podają złą firmę.`)],
    [/^(\d+) affects? you in the last 30 days$/, (m) => U(`${m[1]} стосу${+m[1] === 1 ? 'ється' : 'ються'} вас за останні 30 днів`, `${m[1]} dotyczy cię w ostatnich 30 dniach`)],
    [/^ · (\d+) affect you in the last 30 days$/, (m) => U(` · ${m[1]} стосуються вас за останні 30 днів`, ` · ${m[1]} dotyczy cię w ostatnich 30 dniach`)],
    [/^(\d+) packages read: (.+)$/, (m) => U(`Прочитано пакетів: ${m[1]}: ${m[2]}`, `Odczytano pakietów: ${m[1]}: ${m[2]}`)],
    [/^Nothing for your software, (.+)\.$/, (m) => U(`Для вашого ПЗ нічого, ${tr2(m[1])}.`, `Nic dla twojego oprogramowania, ${tr2(m[1])}.`)],
    [/^Nothing in (.+) (last .+|today|this week)\.$/, (m) => U(`У ${m[1]} нічого, ${tr2(m[2])}.`, `W ${m[1]} nic, ${tr2(m[2])}.`)],
    [/^(.+) · data as of (.+) · checked: (.+) · last 30 days$/, (m) => U(`${m[1]} · дані на ${m[2]} · перевірено: ${tr2(m[3])} · останні 30 днів`, `${m[1]} · dane na ${m[2]} · sprawdzono: ${tr2(m[3])} · ostatnie 30 dni`)],
    [/^(\d+) products?$/, (m) => U(P(m[1], 'продукт', 'продукти', 'продуктів'), P(m[1], 'produkt', 'produkty', 'produktów'))],
    [/^Incidents per day in (.+), last 30 days$/, (m) => U(`Інциденти за днями: ${m[1]}, останні 30 днів`, `Incydenty dziennie: ${m[1]}, ostatnie 30 dni`)],
    [/^(.+): (\d+) incidents?$/, (m) => U(`${m[1]}: ${P(m[2], 'інцидент', 'інциденти', 'інцидентів')}`, `${m[1]}: ${P(m[2], 'incydent', 'incydenty', 'incydentów')}`)],
    [/^(.+) · (\d+) incidents?$/, (m) => U(`${m[1]} · ${P(m[2], 'інцидент', 'інциденти', 'інцидентів')}`, `${m[1]} · ${P(m[2], 'incydent', 'incydenty', 'incydentów')}`)],
    [/^(\d+) incidents?$/, (m) => U(P(m[1], 'інцидент', 'інциденти', 'інцидентів'), P(m[1], 'incydent', 'incydenty', 'incydentów'))],
    [/^fix by (.+)$/, (m) => U(`виправити до ${m[1]}`, `napraw do ${m[1]}`)],
    [/^matched: (.+)$/, (m) => U(`збіг: ${m[1]}`, `dopasowanie: ${m[1]}`)],
    [/^severity ([\d.]+)$/, (m) => U(`критичність ${m[1]}`, `krytyczność ${m[1]}`)],
    [/^(.+) · severity ([\d.]+)$/, (m) => `${m[1]} · ${U('критичність', 'krytyczność')} ${m[2]}`],
  ];
  // «4 дн. тому», «last 7 days» тощо всередині інших шаблонів
  function tr2(s) { const t = L(s); return t; }

  function L(s) {
    if (LANG === 'en' || s == null) return s;
    if (D[s]) return D[s][k];
    if (s.startsWith('· ')) { const r = L(s.slice(2)); return r === s.slice(2) ? s : '· ' + r; }
    for (const [re, fn] of R) { if (!fn) continue; const m = s.match(re); if (m) return fn(m); }
    return s;
  }
  window.L = L;
  window.__i18nMiss = new Set();

  // Перекладач DOM: цілі текстові вузли й атрибути. Код у <script>/<style> і дані з [data-raw] не чіпаємо.
  const ATTRS = ['title', 'aria-label', 'placeholder'];
  const skip = (el) => !el || el.closest?.('script,style,[data-raw]');
  function node(n) {
    const v = n.nodeValue, core = v.trim();
    if (!core || !/[A-Za-z]/.test(core)) return;
    const t = L(core);
    if (t !== core) n.nodeValue = v.replace(core, t);
    else if (window.__i18nDebug) window.__i18nMiss.add(core);
  }
  function attrs(el) {
    for (const a of ATTRS) { const v = el.getAttribute(a); if (v && /[A-Za-z]/.test(v)) { const t = L(v.trim()); if (t !== v.trim()) el.setAttribute(a, t); } }
  }
  function walk(root) {
    if (root.nodeType === 3) { if (!skip(root.parentElement)) node(root); return; }
    if (root.nodeType !== 1 || skip(root)) return;
    attrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: (x) => (x.nodeType === 1 && x.matches('script,style,[data-raw]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    let x; while ((x = w.nextNode())) { if (x.nodeType === 3) node(x); else attrs(x); }
  }
  window.i18nWalk = walk;
  if (LANG !== 'en') {
    const start = () => {
      walk(document.body);
      new MutationObserver((ms) => {
        for (const m of ms) {
          if (m.type === 'attributes') { if (!skip(m.target)) attrs(m.target); continue; }
          if (m.type === 'characterData') { if (!skip(m.target.parentElement)) node(m.target); continue; }
          m.addedNodes.forEach(walk);
        }
      }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
    const tt = document.querySelector('title'); if (tt) tt.textContent = L('Hack Map: what got hacked this week').replace(/^Hack Map: /, 'Hack Map · ');
  }

  // Перемикач UK · PL · EN у шапці
  const mark = () => document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === LANG)));
  if (document.body) mark(); else document.addEventListener('DOMContentLoaded', mark);
  window.langSwitch = () => `<div class="langsw" role="group" aria-label="${L('Language')}">${LANGS.map((l) => `<button type="button" data-lang="${l}" aria-pressed="${l === LANG}">${l.toUpperCase()}</button>`).join('')}</div>`;
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-lang]'); if (!b) return;
    const l = b.dataset.lang; if (l === LANG) return;
    try { localStorage.setItem('pmp-lang', l); } catch (er) {}
    const u = new URL(location.href); u.searchParams.set('lang', l); location.href = u.toString();
  });
})();
