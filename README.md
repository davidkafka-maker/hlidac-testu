# Hlídač testů 1.1.0

Sdílený JavaScript pro pilotní testy. Do GitHub repozitáře `hlidac-testu` nahrajte soubory z tohoto adresáře do kořene. V Settings → Pages zvolte publikování z větve a kořenový adresář. Ověřte, že adresa `https://UZIVATEL.github.io/hlidac-testu/hlidac.js` zobrazí JavaScript.

Pilotní `Lovci_predmetu_pilot_v2.html` patří do samostatného repozitáře aplikace. Na GitHub Pages jej můžete pojmenovat `index.html`. Relativní cesta `../hlidac-testu/hlidac.js` funguje, pokud jsou oba projekty na stejné doméně GitHub Pages v samostatných repozitářích pod stejným účtem. Při jiném umístění změňte v pilotním HTML adresu v atributu src na úplnou adresu hlídače. Před nasazením zachovejte zálohu původního HTML.

## Chování pilotu

TEST a VÝZVA spustí hlídače při zahájení. TRÉNINK se nehlídá. Při skrytí stránky, ztrátě fokusu, výrazné změně rozměrů nebo rozpoznaném kruhovém gestu se pokus přeruší. Žák uvidí upozornění a může přejít do menu. Po přibližně čtyřech sekundách viditelného upozornění se menu otevře automaticky. Hlídač nevyslovuje závěr o použití AI.

Při přerušení se pilot pokusí o jediný zápis do původní výsledkové tabulky s prázdnou známkou a poznámkou. Zápis závisí na existujícím Apps Scriptu a připojení. Režim no-cors nepotvrzuje uložení a odeslání při odchodu ze stránky může selhat. Ověřte, že váš skript přijímá prázdnou známku. Než pilot použijete na známky, ověřte zápis ve zkušební tabulce. Adresy tabulky a Apps Scriptu jsou převzaty z původní aplikace.

## Co lze zjistit

- Skrytí stránky a ztrátu fokusu jen tehdy, když je prohlížeč oznámí.
- Plovoucí okno či rozdělení pouze nepřímo podle fokusu nebo změny rozměrů. Stejné signály může způsobit běžné systémové rozhraní. Již otevřenou rozdělenou obrazovku nelze spolehlivě rozpoznat.
- Kroužení pouze pokud dotyky dostane stránka a jejich dráha odpovídá heuristice. Systémové gesto Google může stránce zůstat skryté.
- Použití Gemini, Circle to Search ani jiné AI web přímo nezjistí. Úprava nezakazuje snímání obrazovky. Nativní FLAG_SECURE vyžaduje samostatnou Android aplikaci.

Rozpoznání změny rozměrů porovnává stabilní velikost s počáteční velikostí při zahájení pokusu. Změnu orientace a přiblížení se snaží vyloučit. Klávesnice, oznámení, systémové dialogy a jiné běžné situace mohou přesto vyvolat výstrahu. Před ostrým použitím ověřte falešné poplachy. V nastavení startu v pilotním HTML lze jednotlivá přerušení vypnout pomocí `interruptOnBlur`, `interruptOnResize` a `interruptOnCircle`. Události se pak jen sledují v paměti.

## Zkouška

1. Na vlastním telefonu spusťte TEST, několikrát zkuste běžné odpovědi a ověřte, že se test nepřeruší.
2. Zopakujte s VÝZVOU a TRÉNINKEM.
3. V TESTU a VÝZVĚ samostatně vyzkoušejte Gemini, Kruh pro vyhledávání, rozdělení obrazovky a plovoucí okno. U každého poznamenejte skutečnou akci, reakci aplikace a případný řádek v tabulce.
4. Zkuste i běžná oznámení, otočení telefonu, klávesnici a návrat z jiné aplikace. Zkontrolujte omyly.
5. Ověřte chování při výpadku sítě. Bez načteného hlídače se TEST a VÝZVA nespustí.

Automatické testy geometrie a rozměrů spustíte příkazem `node hlidac.test.js`. Tyto testy neověřují systémové funkce Google.

## Rozhraní pro další aplikace

Načtěte `hlidac.js` před vlastním skriptem. Při startu volejte `HlidacTestu.start({mode: "test", question: ".question", onInterrupt: obsluha, interruptOnBlur: true, interruptOnResize: true, interruptOnCircle: true})`. Vrácenou relaci ukončete metodou `stop()` při dokončení nebo opuštění testu. Režim VÝZVA má hodnotu `challenge`. Funkce `onInterrupt` dostane objekt s typem, popisem a přehledem dosavadních událostí. Hlídač sám nic neposílá na server. Aplikace rozhoduje o zobrazení výstrahy a odeslání výsledku.

Pro stabilní nasazení používejte verzované adresy hlídače a změny nejdříve ověřte v pilotu. Veřejný JavaScript může uživatel obejít. Pro skutečnou ochranu odpovědí a hodnocení je potřeba serverové ověřování.

## Změny proti prvnímu pilotu
Kruhová geometrie pochází z funkce circleAroundSentence v dostupném Android pilotu Lovci druhů přísudku. Vyhodnocuje středy jednotlivých slov a vyžaduje obklopení alespoň 80 % z nich. Nejde o přímé zjištění běhu Gemini. Události pointercancel, touchcancel, změny výběru a změny vizuálního výřezu se počítají lokálně. Při výstraze lze rozbalit diagnostické počty. Každá událost se samostatně neodesílá. Původní záznamy T1–T4 samy neobsahují zdroj detektoru, takže shodu s tehdejším diagnostickým programem nelze potvrdit.

Testy simulovaných událostí spustíte příkazem `node hlidac.integration.test.js`.
Pilotní HTML načítá verzi 1.1.0 parametrem v adrese. Pokud jste nasadili první verzi, nahraďte soubory v repozitáři hlídače soubory z tohoto ZIPu a HTML pilotu verzí v2. Zdroj Android pilotu poskytl geometrickou funkci, která je shodná. Původní diagnostický program T1–T4 není součástí tohoto balíčku. Simulace nepotvrzuje detekci systémového gesta Google na telefonu.
