INSERT INTO style_guidelines (id, name, beverage_type) VALUES ('a909d6cd-2b55-55c7-aee3-eacca3d1c032', 'Danske Øldommere', 'BEER');
INSERT INTO style_guideline_versions (id, guideline_id, label) VALUES ('74c41668-bc2a-501c-b8fa-ff1bedc84be1', 'a909d6cd-2b55-55c7-aee3-eacca3d1c032', '2022');
INSERT INTO style_categories (id, version_id, category_number, name) VALUES
    ('50380589-e6ba-5f85-8f50-7b6f4aad0793', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', 1, 'Lys Lager'),
    ('36b96d45-3323-53a4-b7b0-42a4db47590a', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', 2, 'Mørk Lager'),
    ('a9135f5a-7771-5237-b12a-a74d5ccbb991', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', 3, 'Bock'),
    ('c39129d0-c54c-518c-a74a-c13432284f40', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', 4, 'Lys Ale'),
    ('32c6f79a-ee1b-590c-8ba9-85dad0d9a832', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', 5, 'Mørk Ale'),
    ('62f910af-89e6-50a2-89b5-05584082cd75', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', 6, 'Ipa'),
    ('86f5ef5e-4b12-5185-8b31-7012f0357183', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', 7, 'Hvedeøl'),
    ('1c72d4f3-8233-5385-a4fc-e7b291c0db39', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', 8, 'Porter/Stout'),
    ('deeb9ccf-64fc-5345-8df1-c4138c9ec23c', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', 9, 'Stærk Øl'),
    ('d7d0a86f-8c41-5bc3-9ce2-56c364494859', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', 10, 'Lys Belgisk Ale'),
    ('e38cb3be-4081-50b0-88ea-2a0354f15a44', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', 11, 'Mørk Belgisk Ale'),
    ('58527846-702b-5611-9450-61baa52f156a', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', 12, 'Syrlig Øl'),
    ('cf275249-3864-5130-82c1-e0f4ed7d04c5', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', 13, 'Historiske'),
    ('b9a9ae2d-38b5-5ebe-a820-ae09cb5c32ba', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', 14, 'Specialøl');
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('92e2e0b5-0a1a-560d-a16d-c65f8af30dca', '50380589-e6ba-5f85-8f50-7b6f4aad0793', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '1A', 'MODERNE LYS LAGER', '1A. MODERNE LYS LAGER
Aroma: Svag til middel maltaroma af brød og kiks.
Svag til middel krydret humlearoma af
mellemeuropæiske humletyper. Fraværende til middel
niveau af diacetyl. DMS må ikke forekomme.
Udseende: Halmgul til gylden. Kraftigt og tykt skum.
Klar til let tåget.
Smag: Middel til kraftig maltsmag med karakter af brød
og kiks. Middel til kraftig humlesmag med karakter af
græs og krydderurter. Høj restsødme balanceres af
middel til kraftig bitterhed.
Krop: Medium krop. Medium karbonering - lavere end
de fleste undergærede øltyper.
Eksempler: Pilsner Urquell, Budweiser Budvar,
Staropramen Pilsner, Nørrebro Ceske Böhmer.
OG FG Alk.(vol%) IBU EBC', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('28573386-685d-55eb-a464-fc2e653fbfc0', '50380589-e6ba-5f85-8f50-7b6f4aad0793', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '1D', 'TYSK PILSNER', '1D. TYSK PILSNER
1044-56 1008-15 4,5-5,6 35-50 7-15
En lys karakterfuld undergæret øl som kendetegnes ved
den rene maltsmag og et markant bidrag fra humlen.
Humle anvendes for at tilføje markant frugtagtig og
blomsterrig aroma og smag. Det er almindeligt at
tilsætte store mængder humle sent i kogningen.
Tørhumling er almindelig for stilarten. Humlekarakteren
i aroma og smag skal være frisk.
Aroma: Fraværende til svag maltaroma. Middel til
kraftig humlearoma. Alle humletyper tillades.
Fraværende til svagt niveau af DMS og diacetyl.
Udseende: Halmgul til gylden. Kraftigt skum. Klar til let
tåget.
Smag: Svag til middel, lys maltsmag, som ikke må
dominere. Middel til kraftig humlesmag og -bitterhed.
Krop: Let til medium krop. Kraftig karbonering.
Eksempler: Jämtland Hell, Victory Prima Pils, Hornbeer
Dryhop, Svaneke Pilsner.
OG FG Alk.(vol%) IBU EBC
1045-50 1006-12 4,5-5,3 30-45 5-10', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('151f393e-fd43-58e9-8345-1f7f8863716f', '50380589-e6ba-5f85-8f50-7b6f4aad0793', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '1B', 'INTERNATIONAL LAGER', '1B. INTERNATIONAL LAGER
Den tyske pilsner er en lys og tør pilsnerøl med markant
humlebitterhed og indslag af DMS. Det hårde og
sulfatrige vand i Nordtyskland gør, at øllet har en mere
kantet og humlebitter profil end de tjekkiske pilsnere.
Tyske ædelhumler anvendes generelt og giver
bitterheden en krydret note.
Aroma: Fraværende til svag lys maltaroma. Svag til
kraftig humlearoma af mellemeuropæiske humletyper.
Svagt til kraftigt niveau af DMS. Diacetyl må ikke
forekomme.
Udseende: Lys halmgul til halmgul. Kraftigt og tykt
skum. Klar.
Smag: Svag til middel smag af pilsnermalt, som ikke
må dominere. Middel til kraftig krydret humlesmag.
Middel til kraftig humlebitterhed, der kan virke skarp og
let metallisk.
Krop: Let til medium krop. Kraftig karbonering.
Eksempler: Jever, Bitburger, Warsteiner.
OG FG Alk.(vol%) IBU EBC
1044-51 1010-16 4,5-5,3 20-30 6-12', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('c51191b0-0cf6-5e43-9717-1d5128a6cd1e', '50380589-e6ba-5f85-8f50-7b6f4aad0793', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '1E', 'MÜNCHENER HELLES', '1E. MÜNCHENER HELLES
En industriel og let tilgængelig version af pilsneren.
Malten suppleres gerne med store mængder råfrugt
(normalt majs eller ris). Øllet skal fremstå rent og
elegant. Der skal anvendes mellemeuropæisk humle, og
ofte bruges kun bitterhumle. Øllet skal gære koldt, dog
et par grader varmere end normal pilsnergæring.
Aroma: Svag aroma af lys malt og mellemeuropæisk
humle. Svag til middel niveau af DMS. Diacetyl må ikke
forekomme.
Udseende: Lys halmgul til gylden. Medium til kraftigt
skum. Helt klar.
Smag: Fraværende til svag sød maltsmag. Svag
humlesmag og -bitterhed.
Krop: Let til medium krop. Kraftig karbonering.
Eksempler: Carlsberg, Heineken, Grøn Tuborg,
Budweiser (amerikansk).', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('479ab63f-3304-595f-8275-13c2a16e14c3', '50380589-e6ba-5f85-8f50-7b6f4aad0793', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '1C', 'TJEKKISK PILSNER', '1C. TJEKKISK PILSNER
OG FG Alk.(vol%) IBU EBC
1044-50 1008-12 4,8-5,5 18-25 7-14
OG FG Alk.(vol%) IBU EBC
1046-52 1012-17 4,1-5,0 35-45 7-15
Münchener helles er en blød og maltdomineret lys lager.
Farven er inspireret af den tjekkiske/bøhmiske pilsner,
men de andre karakteristika minder om de traditionelle
mørke pilsnere med vægt på maltkarakteren og med en
meget diskret humleprofil.
Aroma: Middel til kraftig maltaroma med karakter af
brød og korn. Svag humlearoma af mellemeuropæiske
typer. Fraværende til svagt niveau af DMS. Diacetyl må
ikke forekomme.
Udseende: Halmgul til gylden. Kraftigt og tykt skum.
Klar til let tåget.
Smag: Middel til kraftig maltsmag med karakter af brød
og korn, men ingen karamel. Svag til middel
humlesmag, af mellemeuropæiske humletyper. Svag
humlebitterhed.
Krop: Medium krop. Lav til medium karbonering -
lavere end de fleste undergærede øltyper.
Eksempler: Weltenburger Barock-Hell, Hacker-Pschorr
Münchner Hell.
Tjekkisk pilsner fra små tjekkiske bryggerier er ofte
mere humlet og mere diacetylpræget end de industrielt
bryggede øl, der typisk er tilgængelige i Danmark. Den
tjekkiske pilsner brygges med meget blødt,
mineralfattigt vand og er kendetegnet ved stor
maltfylde og restsødme samt brug af Saaz-humle.

2. MØRK LAGER
Mørkt lagerøl er undergæret og brygget på mørke
basismalte, specialmalte og evt. visse typer råfrugt. De
første undergærede øl var alle mørke, fordi man før
1830’erne endnu ikke var i stand til at masseproducere
lyse malte. Mørke lagerøl er især udbredt i
Skandinavien, Tyskland, Østrig, Tjekkiet og USA.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('cf993deb-5fae-5093-b09f-3c8828403a8a', '36b96d45-3323-53a4-b7b0-42a4db47590a', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '2A', 'MODERNE MØRK LAGER', '2A. MODERNE MØRK LAGER
Udseende: Gylden til kobberfarvet. Medium til kraftigt
skum. Klar til let tåget.
Smag: Middel til kraftig maltsmag, som er mere let-
ristet end karamelagtig. Svag, men mærkbar
humlesmag og -bitterhed.
Krop: Medium krop. Medium til kraftig karbonering.
Eksempler: Ayinger Oktober Fest Ur-Märzen,
Schwaben Bräu Das Echte Märzen, Späten Oktoberfest
Urmärzen.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('b3031046-f3e3-5091-b8a2-f846134b7e57', '36b96d45-3323-53a4-b7b0-42a4db47590a', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '2D', 'MÜNCHENER DUNKEL', '2D. MÜNCHENER DUNKEL
OG FG Alk.(vol%) IBU EBC
OG FG Alk.(vol%) IBU EBC
1044-58 1010-16 4,5-6,0 25-40 20-70
1052-56 1014-18 4,8-5,5 16-25 35-80
En mørk karakterfuld undergæret øl som kendetegnes
ved en god balance mellem malt og humle.
Humlekarakteren i aroma og smag skal være frisk.
Aroma: Middel til kraftig maltaroma med karakter af
brødskorpe/karamel/chokolade. Svag til kraftig
humlearoma. Alle humletyper tillades. Fraværende til
svagt niveau af DMS og diacetyl.
Udseende: Ravfarvet til mørkebrun. Medium til kraftigt
skum. Klar til let tåget.
Smag: Middel til kraftig maltkarakter, som kan have
karakter af brødskorpe, kiks, karamel og chokolade.
Middel til kraftig humlesmag, der balanceres af malten.
Svag til middel humlebitterhed.
Krop: Medium krop. Medium til kraftig karbonering.
Eksempler: Nørrebro New York Lager, Samuel Adams
Boston Lager, Brooklyn Lager.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('2027200a-5e2b-5662-8171-abe1f19d22f6', '36b96d45-3323-53a4-b7b0-42a4db47590a', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '2B', 'WIENER', '2B. WIENER
OG FG Alk.(vol%) IBU EBC
1048-56 1010-16 4,8-5,6 18-30 16-30
Den traditionsrige øltype fra München er en mørkere og
mere maltdomineret øl. En Münchener dunkel skal være
mørk maltet med ristede, men ikke brændte noter. En
god Münchener er fyldig, maltet og blød, mens en knap
så god er sød og vammel.
Aroma: Middel til kraftig maltaroma med karakter af
brød samt noter af chokolade og ristet malt. Svag
aroma af ugæret urt. Svag humlearoma af
mellemeuropæiske typer. Fraværende til svagt niveau af
DMS og diacetyl.
Udseende: Mørk kobberfarvet til mørk rødbrun.
Medium til kraftigt skum. Klar til let tåget.
Smag: Middel til kraftig, blød og fyldig maltsmag med
karakter af brød, karamel og chokolade fra Münchener
malt. Svag, men mærkbar humlesmag og -bitterhed
giver balance i øllet.
Krop: Medium krop. Medium til kraftig karbonering.
Eksempler: Ayinger Altbairisch Dunkel, König Ludwig
Dunkel, Hacker-Pschorr Münchner Dunkel, Paulaner
Original Münchner Dunkel, Weltenburger Kloster Barock
Dunkel.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('1b7f7701-ea5d-518a-834e-e9e080de674b', '36b96d45-3323-53a4-b7b0-42a4db47590a', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '2E', 'MØRK TJEKKISK LAGER', '2E. MØRK TJEKKISK LAGER
Wienerøl er en velbalanceret mørk lager. Farven
kommer fra wiener- og münchenermalt.
Aroma: Middel til kraftig maltaroma med karakter af
brød og karamel. Fraværende til svag humlearoma fra
mellemeuropæiske humletyper. Fraværende til svagt
niveau af DMS. Diacetyl må ikke forekomme.
Udseende: Ravfarvet til kobberfarvet. Medium til
kraftigt skum. Klar til let tåget.
Smag: Middel til kraftig maltsmag med karakter af brød
og karamel. Let ristede noter kan forekomme. Svag til
middel humlesmag og -bitterhed.
Krop: Let til medium krop. Medium til kraftig
karbonering.
Eksempler: Negra Modelo, Fur Vulcano Classic, Royal
Økologisk Classic.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('d80cbbf1-0a39-5dd9-b047-71777114e537', '36b96d45-3323-53a4-b7b0-42a4db47590a', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '2C', 'MÄRZEN', '2C. MÄRZEN
OG FG Alk.(vol%) IBU EBC
1044-52 1012-16 3,9-4,8 22-30 40-90
OG FG Alk.(vol%) IBU EBC
Mørk tjekkisk lager er ofte sød som urt, men mere
balancerede eksempler forekommer også.
Aroma: Middel til kraftig maltaroma med karakter af
toffee, karamel, mælkechokolade og ugæret urt.
Fraværende til svag humlearoma af mellemeuropæiske
typer. Svag til kraftigt niveau af diacetyl. DMS må ikke
forekomme.
Udseende: Mørk kobberfarvet til rødsort. Medium til
kraftigt skum. Klar til let tåget.
Smag: Middel til kraftig sød maltsmag med karakter af
karamel og mælkechokolade. Svag til middel ristet
maltkarakter, som kan bidrage med bitterhed.
Fraværende til svag humlesmag og humlebitterhed.
Krop: Medium krop. Medium karbonering.
Eksempler: Kozel Dark, Bohemia Regent Dark, 1795
Dark, B.B. Dark.
1052-60 1012-20 5,2-6,2 22-28 11-35
Denne stilart har ikke meget at gøre med de
moderne, industrielle oktoberfestøl, som i dag minder
mere om en standard lys lagerøl. Märzen er en udvikling
af wienerøllet med en lidt højere urtstyrke, som gør den
længere holdbar. Det vigtigste kendetegn er
maltkarakteren, som skal dominere, men balanceres af
humlen.
Aroma: Middel til kraftig maltaroma med karakter af
brød, kiks og karamel. Svag til middel humlearoma med
karakter af mellemeuropæiske humletyper. Fraværende
til svagt niveau af DMS. Diacetyl må ikke forekomme.

Stilartsdefinitioner 2022 - 1. udgave', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('a9178c6d-9660-5146-b4da-3abd6c655ad3', '36b96d45-3323-53a4-b7b0-42a4db47590a', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '2F', 'SCHWARZBIER', '2F. SCHWARZBIER
OG FG Alk.(vol%) IBU EBC
1044-52 1008-12 4,6-5,5 22-30 50-90
Schwarzbier er en undergæret øl med ristet karakter.
Traditionelt blev Schwartzbier brygget i områder, hvor
vandet var hårdt. Kan betegnes som en sort pilsner.
Aroma: Svag til middel ristet maltaroma. Svag til
middel humlearoma, der stammer fra
mellemeuropæiske humletyper. Humlen kan være
dominerende i forhold til malten. Fraværende til middel
niveau af DMS. Fraværende til svagt niveau af diacetyl.
Udseende: Rødbrun til rødsort. Medium til kraftigt
skum. Klar til let tåget.
Smag: Svag til kraftig ristet maltsmag med svag til
middel sødme. Svag til middel humlesmag og -
bitterhed.
Krop: Let til medium krop. Medium til kraftig
karbonering.
Eksempler: Köstritzer Schwarzbier, Kulmbacher
Mönchshof Schwarzbier, Krusovice Cerne (dark),
Kaiserdom Dark.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('521db007-2b6a-5f95-a23c-0cbc7c9e4ebd', '36b96d45-3323-53a4-b7b0-42a4db47590a', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '2G', 'KLASSISK RØGØL', '2G. KLASSISK RØGØL
OG FG Alk.(vol%) IBU EBC
1048-58 1012-16 4,5-6,0 20-30 20-75
En historisk specialitet i byen Bamberg i Tyskland. En
Märzen med tydelig røget karakter i både smag og
duft fra tysk røgmalt. Røgmaltens karakter varierer
efter malteri. Nogle bryggerier producerer deres egen
røgmalt (rauchmalz).
Aroma: Svag til kraftig røget maltaroma med karakter
af bacon og røget skinke. Humlearoma bemærkes ikke.
DMS og diacetyl må ikke forekomme.
Udseende: Ravfarvet til mørk rødbrun. Medium til
kraftigt skum. Klar til let tåget.
Smag: Middel til kraftig maltsmag med karakter af
brød, kiks og karamel. Svag til kraftig røgsmag. Svag til
middel bitterhed, men humlen bemærkes ikke i smagen.
Krop: Medium krop. Medium til kraftig karbonering.
Eksempler: Aecht Schlenkerla Rauchbier Märzen,
Spezial Rauchbier Märzen, Hummel-Bräu Räucherla
Märzen, Krenkerup Rauchbier.

3. BOCK
Bock har sin oprindelse fra det Nordlige Tyskland
Einbeck i Niedersachsen, men forbindes med Bayern,
hvor den er blevet brygget siden 1600-tallet.
Traditionelt er bockøl brune med en overvejende ren
maltkarakter og balance mellem maltsødme og ristede
noter. Bitterheden er diskret. I nyere tid er lys bockøl
kommet til - ofte som et sæsonbestemt produkt, fx om
foråret i form af Maibock. De lyse bockøl er også
domineret af en blød maltprofil, men er normalt gæret
længere ned end de traditionelle bockøl, hvilket betyder,
at bitterheden er tydeligere. Traditionelt er øl i denne
kategori brygget ved anvendelse af dekoktionsmæsk-
ning. Øllet fermenteres koldt og lagres i lang tid.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('7c7a2bcc-44ee-54b7-b79e-ed07f9064c8f', 'a9135f5a-7771-5237-b12a-a74d5ccbb991', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '3C', 'DOPPELBOCK', '3C. DOPPELBOCK
OG FG Alk.(vol%) IBU EBC
1074-80 1020-28 6,5-7,8 17-27 35-95', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('232ba058-3aa9-510b-ba25-942c5de4a5d3', 'a9135f5a-7771-5237-b12a-a74d5ccbb991', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '3A', 'HELLES BOCK/MAIBOCK', '3A. HELLES BOCK/MAIBOCK
OG FG Alk.(vol%) IBU EBC
1066-70 1012-20 6,3-7,5 20-35 11-20
En ret ny øl i forhold til andre medlemmer af bock-
familien. En relativ lys, stærk og maltdomineret lagerøl
med en behagelig afrundet afslutning, der gør øllet let
drikkeligt. Helles Bock/Maibock er typisk brygget til fest,
forår og sommer. Humlekarakteren er generelt mere
fremtrædende end i andre bocks. Servering af Maibock
er specifikt forbundet med foråret og maj måned.
Aroma: Svag til middel maltaroma af pilsnermalt,
eventuelt med yderligere karakter af brødskorpe og
ristet brød. Fraværende til middel humlearoma fra
mellemeuropæiske humler. Fraværende til svagt niveau
af frugtestere, alkohol og DMS. Diacetyl må ikke
forekomme.
Udseende: Gylden til lys ravfarvet. Medium til kraftigt
skum. Klar.
Smag: Middel til kraftig sød maltsmag. Middel til kraftig
bitterhed, men kun svag til middel humlesmag.
Krop: Medium til fyldig krop. Medium til kraftig
karbonering.
Eksempler: Ayinger Maibock, Einbecker Ur-Bock Hell,
Einbecker Mai-Ur-Bock, Andechser Bergbock Hell.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('2baae7f9-ef84-51ba-a2f3-144ca9f22340', 'a9135f5a-7771-5237-b12a-a74d5ccbb991', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '3B', 'BOCK', '3B. BOCK
En Bayersk øltype, som oprinder fra Paulaner-munkene
i München. En stærkere udgave af bock, der er vinøs og
kraftig. For munkene var doppelbock et flydende brød
og gav under de længere fasteperioder - bl.a. i
forbindelse med påsken - munkene vigtig næring.
Munkene fik i 1780 tilladelse til at sælge øllet til
befolkningen som kaldte det doppelbock, men munkene
navngav det navnet Salvator – et navn, der stadig
hænger fast, og som anvendes kommercielt for
doppelbock.
Aroma: Kraftig til meget kraftig maltaroma med
karakter af brød og karamel. Chokoladenoter kan
forekomme i mørkere udgaver, men aldrig ristet
karakter. En kombination af frugtestere, lagring og
alkohol kan give en vinøs karakter af tørret frugt.
Humlearoma må ikke bemærkes. DMS og diacetyl må
ikke forekomme.
Udseende: Mørk kobberfarvet til rødsort. Svagt til
kraftigt skum. Klar.
Smag: Kraftig til meget kraftig sød, vinøs og brødagtig
maltsmag med noter at tørret frugt og chokolade. Øllet
er sødt, men må ikke være vammelt. Varmende alkohol.
Svag humlesmag og -bitterhed. Bitterhed fra ristet malt
må ikke bemærkes.
Krop: Fyldig krop. Medium karbonering.
Eksempler: Andechser Doppelbock Dunkel,
Weltenburger Asam Bock, Ayinger Celebrator,
Weiheinstephaner Korbinian, Paulaner Salvator, Fur
Bock.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('92bb84f6-a17b-555b-8b35-819cdd496de7', 'a9135f5a-7771-5237-b12a-a74d5ccbb991', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '3D', 'EISBOCK', '3D. EISBOCK
OG FG Alk (vol%) IBU EBC
- - 8,5 - 13 25-50 30-70
OG FG Alk.(vol%) IBU EBC
1066-74 1018-24 6,3-7,0 20-30 30-60
Den klassiske bock har sin oprindelse i Hansestaden
Einbeck, men brygmestrene i Bayern tog den til sig, og i
folkemunde blev den til Bock. Bock betyder buk på tysk,
og derfor prydes mange kommercielle eksempler af en
buk på etiketten. Bock er en mørk og fyldig øl, der er
helt domineret af malt uden at være sød.
Aroma: Middel til meget kraftig maltaroma med
karakter af brødskorpe og kiks. Fraværende til svag
humlearoma. Fraværende til svagt niveau af frugtestere
og alkohol, som kan have karakter af tørret frugt. DMS
og diacetyl må ikke forekomme.
Udseende: Kobberfarvet til rødbrun. Medium til kraftigt
skum. Klar.
Smag: Middel til kraftig sød og maltet smag med
tydelige indslag af alkohol. Sødmen balanceres af
humlebitterhed, men humlen bemærkes ikke i smagen.
Svagt niveau af frugtestere.
Krop: Medium til fyldig krop. Medium til kraftig
karbonering.
Eksempler: Einbecker Ur-Bock Dunkel.
En specialitet fra Kulmbach i Bayern. En ekstra stærk
bock/doppelbock, hvis karakter koncentreres og
forstærkes ved at den fryses, og isen fjernes fra øllet.
Domineres af en vinøs karakter af alkohol.
Aroma: Kraftig til meget kraftig maltaroma med
karakter af brød og karamel. Humlearoma må ikke
bemærkes. Middel til kraftig aroma af alkohol med
vinøse noter af tørret frugt. DMS og diacetyl må ikke
forekomme.
Udseende: Kobberfarvet til mørk rødbrun. Fraværende
til medium skum. Klar.
Smag: Kraftig til meget kraftig sød maltsmag. Øllet er
sødt, men må ikke være vammelt. Varmende alkohol.
Svag humlebitterhed uden smag af humle.
Krop: Fyldig krop. Lav karbonering.
Eksempler: Kulmbacher EKU 28, Kulmbacher Eisbock.

Stilartsdefinitioner 2022 - 1. udgave', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('234e180c-3f1f-505f-b83b-1934bc52559d', 'a9135f5a-7771-5237-b12a-a74d5ccbb991', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '3E', 'WEIZENBOCK', '3E. WEIZENBOCK
OG FG Alk.(vol%) IBU EBC
1064-90 1015-22 6,5-8,5 15-30 26-90
En stærk og overgæret øl, der kombinerer
bock/doppelbock og weissbier. Karakteren af sydtysk
hvedeølsgær er tydelig. Aventinus er den ældste
Weitzenbock og er brygget siden 1907 på Schneider
Weisse Brauhaus i München.
Aroma: Middel til kraftig maltaroma med karakter af
brød, kiks, karamel og chokolade. Svag til kraftig
karakter af banan og nellike. Humlearoma må ikke
bemærkes. DMS og diacetyl må ikke forekomme.
Udseende: Kobberfarvet til brunsort. Medium til
kraftigt skum. Let til kraftigt tåget.
Smag: Middel til kraftig sød maltsmag. Let ristede noter
kan forekomme. Svag til kraftig karakter af banan og
nellike. Humlesmag og -bitterhed bemærkes ikke.
Varmende alkohol bemærkes, men må ikke virke
sprittet.
Krop: Medium til fyldig krop. Medium til kraftig
karbonering.
Eksempler: Schneider Aventinus, Erdinger Pikantus,
Indslev Hvede Bock.

4. LYS ALE
Lys Ale er overgæret og brygget på lyse malte og evt.
lyse typer råfrugt. De mest humlede lyse ales kaldes
IPA’er og har deres egen kategori.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('43d5d469-5b2a-5213-ad8e-f236d83d9682', 'c39129d0-c54c-518c-a74a-c13432284f40', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '4A', 'ENGELSK ORDINARY BITTER', '4A. ENGELSK ORDINARY BITTER
OG FG Alk.(vol%) IBU EBC
1033-39 1006-12 3,0-3,9 20-40 15-30
Udseende: Kobberfarvet til mørk kobberfarvet. Svagt
til kraftigt skum. Klar til let tåget.
Smag: Svag til middel maltsmag med karakter af
toffee, karamel og lyst brød. Nogen restsødme kan
forekomme. Middel til kraftig humlesmag og -bitterhed.
Krop: Medium til fyldig krop. Lav karbonering.
Eksempler: Fullers ESB, Morland Old Speckled Hen,
Shepherd Neame Bishops Finger, Greene King Abbot
Ale.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('336be1f3-c95f-50b1-b54a-6ed2b5802e0b', 'c39129d0-c54c-518c-a74a-c13432284f40', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '4D', 'ENGELSK GOLDEN ALE', '4D. ENGELSK GOLDEN ALE
Den mildeste af de lyse engelske ales. Kendetegnet ved
balance mellem malt, engelsk humle og frugtestere. De
tre typer Engelsk Bitter har de fleste karaktertræk til
fælles bortset fra styrken. Derfor vil et stilartseksempel i
den ene type også give et godt indtryk af, hvordan de to
andre typer smager.
Aroma: Svag til middel maltaroma med karakter af
toffee, karamel, kiks og lyst brød. Svag til middel
engelsk humlearoma, der kan beskrives som græs,
blomster og harpiks/fyrrenåle. Svag til middel niveau af
frugtestere. Fraværende til svagt niveau af diacetyl.
DMS må ikke forekomme.
Udseende: Lys ravfarvet til kobberfarvet. Svagt til
kraftigt skum. Klar til let tåget.
Smag: Svag til middel maltsmag med karakter af
toffee, karamel, kiks og lyst brød. Middel til kraftig
humlesmag og -bitterhed.
Krop: Let til medium krop. Lav karbonering.
Eksempler: Fullers Chiswick Bitter, Cains IPA, Jennings
Lakeland Bitter.
OG FG Alk.(vol%) IBU EBC
1040-50 1008-16 3,8-5,0 20-40 5-15
Udviklet som et alternativ til pilsnerøl. Skal være let og
forfriskende. Brygges typisk på pilsner-/pale ale malt,
evt. lidt hvedemalt og med rigelige mængder aroma-
humler.
Aroma: Svag til middel maltaroma typisk med karakter
af lyst brød. Middel til kraftig humlearoma med karakter
af engelske eller amerikanske typer. Fraværende til
svagt niveau af frugtestere. DMS og diacetyl må ikke
forekomme.
Udseende: Lys halmgul til gylden. Svagt til kraftigt
skum. Klar til let tåget.
Smag: Svag til middel lys maltsmag. Middel til kraftig
humlesmag og -bitterhed. Restsødmen kan være
tydelig, men i balance med humlen.
Krop: Let til medium krop. Lav til medium karbonering.
Eksempler: Badger Golden Champion, Williams
Brothers Gold, Brewdog Trashy Blonde, Crouch Vale
Amarillo.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('0c813e35-9e5a-51b4-bb61-5f5d1588cf0f', 'c39129d0-c54c-518c-a74a-c13432284f40', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '4B', 'ENGELSK BEST BITTER', '4B. ENGELSK BEST BITTER', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('c4ec60af-fdba-5f3a-a7ab-0b4a291fc5a2', 'c39129d0-c54c-518c-a74a-c13432284f40', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '4E', 'AMERIKANSK PALE ALE', '4E. AMERIKANSK PALE ALE
OG FG Alk.(vol%) IBU EBC
1040-46 1006-12 4,0-4,8 20-40 25-35
OG FG Alk.(vol%) IBU EBC
Den mellemste af de lyse engelske ales. Kendetegnet
ved balance mellem malt, engelsk humle og frugtestere.
Aroma: Svag til middel maltaroma med karakter af
toffee, karamel, kiks og lyst brød. Svag til middel
engelsk humlearoma, der kan beskrives som græs,
blomster og harpiks/fyrrenåle. Svag til middel niveau af
frugtestere. Fraværende til svagt niveau af diacetyl.
DMS må ikke forekomme.
Udseende: Kobberfarvet. Svagt til kraftigt skum. Klar
til let tåget.
Smag: Svag til middel maltsmag, med karakter af
toffee, karamel, kiks og lyst brød. Middel til kraftig
humlesmag og -bitterhed.
Krop: Medium krop. Lav karbonering.
Eksempler: Fullers London Pride, Shepherd Neame
Spitfire, Greene King Ruddles County Bitter.
1044-56 1008-16 4,4-5,9 20-40 12-28
En efterhånden klassisk amerikansk øltype, som er en
mere humlet udgave af engelske pale ales. Typisk med
markant duft og smag fra de amerikanske humletyper.
Aroma: Fraværende til svag maltaroma med karakter
af brød og karamel. Middel til kraftig humlearoma fra
amerikansk humle, som kan have karakter af citrus
(appelsin og grapefrugt), harpiks/fyrrenåle, fersken og
tropisk frugt. DMS og diacetyl må ikke forekomme.
Udseende: Gylden til kobberfarvet. Medium til kraftigt
skum. Klar til let tåget.
Smag: Svag maltsmag af brød og karamel. Middel til
kraftig humlesmag, som kan have karakter af citrus
(appelsin og grapefrugt), harpiks/fyrrenåle og fersken.
Middel humlebitterhed.
Krop: Medium krop. Medium til kraftig karbonering.
Eksempler: Sierra Nevada Pale Ale, Anchor Liberty Ale,
Amager Christianhavn Pale Ale, Beer Here Lupulus.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('fc31d643-f423-5414-a9a6-f08c1836b45e', 'c39129d0-c54c-518c-a74a-c13432284f40', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '4C', 'ENGELSK STRONG BITTER/ENGELSK PALE ALE', '4C. ENGELSK STRONG BITTER/ENGELSK PALE ALE
OG FG Alk.(vol%) IBU EBC
1046-60 1010-16 4,8-6,0 25-45 25-40
Pale ale er typisk etikettenavn for en flasket udgave af
den stærkeste engelske bitter. Kendetegnet ved balance
mellem malt, engelsk humle og frugtestere.
Aroma: Svag til middel maltaroma med karakter af
toffee, karamel, kiks og lyst brød. Svag til middel
engelsk humlearoma, der kan beskrives som græs,
blomster og harpiks/fyrrenåle. Svagt til middel niveau af
frugtestere. Fraværende til svagt niveau af diacetyl.
DMS må ikke forekomme.

Stilartsdefinitioner 2022 - 1. udgave', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('56422457-0ba1-5941-8b92-ee0c6b9c8445', 'c39129d0-c54c-518c-a74a-c13432284f40', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '4F', 'CALIFORNIA COMMON/STEAM BEER', '4F. CALIFORNIA COMMON/STEAM BEER
OG FG Alk.(vol%) IBU EBC
1044-55 1011-14 4,0-5,5 30-40 16-30
En øltype, der er opstået på den amerikansk vestkyst,
og som oprindelig er brygget som steam beer under
guldfeberen. Øltypen blev udviklet, da man ikke kunne
gære ved lagertemperatur i den californiske varme.
Øllet gæres med en pilsnergær, som er nøje udvalgt til
at gære relativt rent øl ved varmere temperaturer.
Anchor Brewing relancerede stilen i 1970''erne.
Aroma: Svag til middel maltaroma med karakter af
karamel og brødskorpe. Svag til middel humlearoma af
mellemeuropæiske typer. Svagt niveau af frugtestere,
der kan beskrives som røde æbler og blommer. Svag
svovlagtig aroma fra gæringen med lagergær. DMS og
diacetyl må ikke forekomme.
Udseende: Ravfarvet til kobberfarvet. Medium til
kraftigt skum. Klar til let tåget.
Smag: Middel maltsmag med karakter af karamel og
brødskorpe. Middel mellemeuropæisk humlesmag og -
bitterhed, som er i balance med malten. Eftersmagen
domineres af humle.
Krop: Medium krop. Medium til kraftig karbonering.
Eksempler: Anchor Steam Beer.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('08a516e0-70c3-595c-a628-7b96799d875a', 'c39129d0-c54c-518c-a74a-c13432284f40', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '4G', 'KÖLSCH', '4G. KÖLSCH
OG FG Alk.(vol%) IBU EBC
1042-46 1006-10 4,8-5,1 20-30 4-14
Kölsch er overgæret og lagret ved lav temperatur. En
tør og forfriskende øl, hvor malt, humle og frugtestere
er i elegant balance.
Aroma: Svag brødagtig maltaroma. Fraværende til svag
humlearoma af mellemeuropæiske typer. Svagt niveau
af vinøse frugtestere. Svage peberagtige krydrede noter
kan forekomme. Fraværende til svagt niveau af DMS.
Diacetyl må ikke forekomme.
Udseende: Lys halmgul til gylden. Medium til kraftigt
skum. Klar til let tåget.
Smag: Fraværende til svag brødagtig maltsmag.
Fraværende til svag humlesmag med en svag til middel
bitterhed.
Krop: Let krop. Medium til kraftig karbonering.
Eksempler: Gaffel Kölsch, Dom Kölsch, Früh Kölsch,
Gilden Kölsch, Sion Kölsch, Reissdorf Kölsch.

5. MØRK ALE
Mørk ale er overgæret og ofte brygget med
karamelmalt. Andre mørke malttyper kan også indgå.
Mørk ale kan fremstå med et frugtigt indtryk fra gæren,
især i de engelske øltyper. Maltsmagen skal være rund
og præget af let sødme, men i alle stilarter balanceres
sødmen af bitterhed. Humlekarakteren varierer mellem
stilarterne, hvor den amerikanske brown ale har tydeligt
indslag af humlearoma, mens de skotske øltyper er helt
uden humlearoma.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('575936b5-e6f7-55cf-a5be-362aaa3f019d', '32c6f79a-ee1b-590c-8ba9-85dad0d9a832', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '5C', 'ENGELSK DARK MILD', '5C. ENGELSK DARK MILD
OG FG Alk.(vol%) IBU EBC
<1040 1006-10 3,0-4,0 10-24 35-80', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('b8f59ad5-6e2a-5393-93d3-2ef8f435fe3b', '32c6f79a-ee1b-590c-8ba9-85dad0d9a832', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '5A', 'ENGELSK BROWN ALE', '5A. ENGELSK BROWN ALE
OG FG Alk.(vol%) IBU EBC
1040-50 1008-14 4,1-5,2 15-25 35-50
Engelsk brown ale er en maltpræget øl med tydelig
karamelsmag. Øllet må dog ikke være for sødt.
Maltsmagen opnås med tilsætning af karamelmalt og
ved brug af engelske basismalttyper. Humlen er især
engelske typer, og den må ikke dominere øllet.
Aroma: Middel til kraftig maltaroma med karakter af
karamel og toffee. Fraværende til svag humlearoma.
Svagt til middel niveau af frugtestere. Fraværende til
svagt niveau af diacetyl. DMS må ikke forekomme.
Udseende: Mørk kobberfarvet til rødbrun. Medium til
kraftigt skum. Klar til let tåget.
Smag: Middel til kraftig maltsmag med karakter af
karamel og toffee. En svag note af ristet brød kan
forekomme. Svag til middel bitterhed, men humlesmag
bemærkes ikke.
Krop: Let til medium krop. Medium karbonering.
Eksempler: Newcastle Brown Ale, Wychwood
Hobgoblin, Samuel Smith’s Nut Brown Ale, Ørbæk
Brown Ale.
Engelsk dark mild er en let og maltfokuseret øl, der
oftest kun er tilgængelig på fad, da holdbarheden er
meget kort. Øllet et let drikkeligt, men med tydelig
maltkrop på trods af den lave alkoholprocent. Malten er
især engelske basismalte og karamelmalte. Humlen er
engelske typer, og den må ikke dominere øllet.
Aroma: Svag til middel maltaroma, der kan have
karakter af karamel, toffee, kiks, lys chokolade og ristet
brød. Svagt til middel niveau af frugtestere, der kan
have karakter af blommer og rosiner. Fraværende til
svag engelsk humlearoma. Fraværende til svagt niveau
af diacetyl. DMS må ikke forekomme.
Udseende: Kobberfarvet til mørkebrun. Svagt til
kraftigt skum. Klar til let tåget.
Smag: Svag til middel maltsmag, der kan have karakter
af karamel, toffee, kiks, chokolade, lakrids, mørk sirup
og ristet malt. Middel til kraftig maltsødme. Svagt til
middel niveau af frugtestere, der kan have karakter af
blommer og rosiner. Svag bitterhed, men humlesmag
bemærkes ikke.
Krop: Let til medium krop. Lav karbonering.
Eksempler: Brains Dark Mild, St. Peters Mild, Cains
Dark Mild, JW Lees Brewers Dark.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('0e380483-8cc2-5958-8e34-45d92d8b6b28', '32c6f79a-ee1b-590c-8ba9-85dad0d9a832', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '5D', 'ALTBIER', '5D. ALTBIER
OG FG Alk.(vol%) IBU EBC
1046-52 1009-14 4,5-5,2 25-50 25-40', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('6d1c1734-4e20-55ed-8763-107c6474611f', '32c6f79a-ee1b-590c-8ba9-85dad0d9a832', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '5B', 'AMERIKANSK BROWN ALE', '5B. AMERIKANSK BROWN ALE
OG FG Alk.(vol%) IBU EBC
1040-60 1010-17 5,0-6,0 25-60 40-60
Mørkere og kraftigere end engelsk brown ale med
karakter af amerikanske humletyper. Maltsmagen opnås
ved brug af karamelmalte og af og til også små
mængder af ristede malttyper. Humlen må ikke
dominere, men skal balancere malten.
Aroma: Middel til kraftig maltaroma med karakter af
chokolade og karamel. Svag til middel humlearoma af
amerikanske typer. Fraværende til svagt niveau af
frugtestere. DMS og diacetyl må ikke forekomme.
Udseende: Mørk kobberfarvet til rødbrun. Medium til
kraftigt skum. Klar til let tåget.
Smag: Middel til kraftig maltsmag med karakter af
chokolade, ristet brød og karamel. Svag til middel
humlesmag og -bitterhed. Let ristet eftersmag kan
forekomme, men øllet må ikke blive porter-/stoutagtig.
Krop: Let til medium krop. Medium til kraftig
karbonering.
Eksempler: Brooklyn Brown Ale, Jacobsen Brown Ale,
Mikkeller Brown.
Altbier er en overgæret, koldt lagret og traditionel tysk
øltype fra Düsseldorf og omegn. Malten er oftest tyske
basismalte, især pilsnermalt og münchnermalt. Der kan
være små tilsætninger af karamelmalte eller ristede
malte, men de må ikke dominere øllet. Humlen er
traditionelt spalt-humle, men andre kontinentale
humletyper kan også anvendes.
Aroma: Svag til middel maltaroma med karakter af
brød, karamel og evt. lys chokolade. Svag til middel
mellemeuropæisk humlearoma. Fraværende til svagt
niveau af frugtestere. DMS og diacetyl må ikke
forekomme.
Udseende: Kobberfarvet til mørk kobberfarvet. Medium
til kraftigt skum. Klar til let tåget.
Smag: Middel til kraftig maltsmag med karakter af
brød, karamel og evt. lys chokolade. Middel humlesmag
og -bitterhed.
Krop: Medium krop. Medium til kraftig karbonering.
Eksempler: Diebels Alt, Uerige Alt, Schlösser Alt.

Stilartsdefinitioner 2022 - 1. udgave', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('e630fa28-0d6b-5e05-a348-2be65d68161b', '32c6f79a-ee1b-590c-8ba9-85dad0d9a832', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '5E', 'SKOTSK ALE', '5E. SKOTSK ALE', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('3a7bc3cf-89d9-5198-bb5d-85bb08ecb9dc', '32c6f79a-ee1b-590c-8ba9-85dad0d9a832', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '5G', 'OLD ALE', '5G. OLD ALE
OG FG Alk.(vol%) IBU EBC
OG FG Alk.(vol%) IBU EBC
1042-55 1012-18 3,8-5,2 9-25 16-60
1060-80 1008-20 5,6-8,0 30-50 20-45
Den skotske ale er ifølge traditionen mere maltet og
mindre humlet end den engelske bitter. Malten kan
variere fra sødlig og karamelagtig til mere tør. Malten er
ofte karamelmalt, men traditionelt bruges der også
ristet byg og lang kogetid til at opnå den mørkere
maltsmag.
Aroma: Svag til middel maltaroma med karakter af
kiks/brød/karamel. Fraværende til svag humlearoma af
engelske humletyper. Fraværende til svagt niveau af
frugtestere og diacetyl. DMS må ikke forekomme.
Udseende: Ravfarvet til brun. Svagt til kraftigt skum.
Klar til let tåget.
Smag: Svag til middel maltsmag og maltsødme med
karakter af kiks/brød/karamel. Svag humlebitterhed. En
svag ristet karakter kan bidrage til en tør afslutning.
Krop: Let til medium krop. Lav til medium karbonering.
Eksempler: Belhaven St. Andrews Ale, Belhaven
Scottish Ale.
En sød og maltdomineret øl i området mellem engelsk
strong bitter og barley wine. Malten er oftest engelske
basismalte og karamelmalte. Old ale er traditionelt
lagret (deraf navnet), så øllet kan indeholde en svag
oxideret note, men den må ikke være fremtrædende.
Aroma: Kraftig maltaroma med karakter af kiks og
karamel. Fraværende til svag humlearoma af engelske
typer. Middel til kraftigt niveau af frugtestere, herunder
et vinøst præg af tørret frugt. Fraværende til svagt
niveau af alkohol. DMS og diacetyl må ikke forekomme.
Udseende: Ravfarvet til mørk kobberfarvet. Svagt til
kraftigt skum. Klar til let tåget.
Smag: Kraftig maltsmag med karakter af kiks og
karamel. Noter af ristet malt og chokolade kan
forekomme. Svag til kraftig maltsødme. Svag til middel
humlesmag og -bitterhed. Svagt til middel niveau af
tørret frugt og vinøs alkohol.
Krop: Medium til fyldig krop. Lav karbonering.
Eksempler: Theakston Old Peculier, Fullers 1845.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('0b8ea895-825a-5fc6-b73e-2e8525ede7ca', '32c6f79a-ee1b-590c-8ba9-85dad0d9a832', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '5F', 'SKOTSK STÆRK ALE/WEE HEAVY', '5F. SKOTSK STÆRK ALE/WEE HEAVY
OG FG Alk.(vol%) IBU EBC
1065-86 1012-24 6,5-8,4 25-35 40-90
Sød og vinøs, kraftig udgave af den skotske ale. Øllet er
præget af malt og kun svag humlearoma og -smag.
Malten kan variere fra sødlig og karamelagtig til mere
tør. Malten er ofte karamelmalt, men traditionelt bruges
der også ristet byg og lang kogetid til at opnå den
mørke maltsmag.
Aroma: Middel til kraftig maltaroma med karakter af
kiks og karamel. Humlearoma må ikke bemærkes.
Svagt til middel niveau af vinøse frugtestere og alkohol.
Fraværende til svagt niveau af diacetyl. DMS må ikke
forekomme.
Udseende: Mørk kobberfarvet til rødsort. Svagt til
kraftigt skum. Klar til let tåget.
Smag: Kraftig maltsmag med karakter af karamel.
Middel til kraftig maltsødme, dog balanceret af bitterhed
så øllet ikke bliver vammelt. Fraværende til svag
humlesmag. Svag til middel vinøs alkoholkarakter med
præg af rosiner og andre tørrede frugter. En svag ristet
karakter kan forekomme.
Krop: Fyldig krop. Lav til medium karbonering.
Eksempler: Traquair House Ale, Belhaven Wee Heavy.

6. IPA (India pale ale)
IPA er overgæret og størstedelen er brygget på lyse
malte og lyse typer råfrugt. Dertil rigelige mængder
humle. IPA har rødder i britisk eksportøl fra det 19.
århundrede og er øl med ekstra humlebitterhed og
humlearoma, og som i princippet kunne holde sig frisk
under hele den lange rejse over søvejen til Indien.
Amerikansk IPA er blevet en verdensomspændende
succes, hvor der klassisk er anvendt amerikanske
humletyper og gær, men her har også mere moderne
humletyper fra hele verden vundet indpas. IPA fortolkes
i dag i hele verden, hvor der benyttes mere humle,
nyere aromahumlesorter og teknikker til maksimering af
humlearomaen. IPA findes ligeledes i en kraftigere/
dobbelt udgave, i en sort version og i den uklare, mere
juice-/frugtagtige NEIPA. Fælles for alle er, at det er
humlen, der er i centrum.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('fa442f11-9157-5246-9bc6-78b8e10f8776', '62f910af-89e6-50a2-89b5-05584082cd75', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '6C', 'IMPERIAL IPA', '6C. IMPERIAL IPA
OG FG Alk.(vol%) IBU EBC
≥1075 1008-20 ≥7,5 ≥60 20-45', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('923cd2cf-49f2-528f-bf75-2e87661ce3ce', '62f910af-89e6-50a2-89b5-05584082cd75', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '6A', 'ENGELSK IPA', '6A. ENGELSK IPA
OG FG Alk.(vol%) IBU EBC
1050-75 1010-18 5,0-7,5 40-60 15-35
Imperial IPA eller Dobbelt IPA er en kraftigere udgave af
den "klassiske" amerikanske IPA med et dominerende
præg af amerikanske eller moderne humletyper.
Aroma: Svag til kraftig maltaroma med karakter af
brød, kiks og karamel. Kraftig til meget kraftig
humlearoma, som kan have karakter af citrus (appelsin,
citron, lime, grapefrugt), blomster, harpiks/fyrrenåle,
fersken og tropisk frugt. Vinøs alkohol kan bemærkes,
men må ikke dominere eller virke sprittet. DMS og
diacetyl må ikke forekomme.
Udseende: Ravfarvet til mørk kobberfarvet. Kraftigt og
holdbart skum. Klar til let tåget.
Smag: Svag til kraftig maltsmag, som kan være lidt sød
til meget sød. Kraftig til meget kraftig humlesmag og
-bitterhed.
Krop: Medium til fyldig krop. Medium karbonering.
Eksempler: Stone Ruination, Great Divide Hercules
Double IPA, To Øl/Mikkeller Overall IIPA, Amager The
Sinner Series Gluttony, Midtfyns Bryghus Double IPA,
Lagunitas Maximus.
En kraftig humlet pale ale med engelske humletyper.
Blandt engelske bryggerier bruges benævnelsen IPA i
flæng - ofte til øl, der hverken er stærkere eller mere
humlet end deres standardøl. Sådanne øl hører ikke til i
denne stilart.
Aroma: Svag til middel maltaroma med karakter af
karamel og kiks. Middel til kraftig humlearoma, som kan
have karakter af græs, blomster og harpiks/fyrrenåle.
Fraværende til svagt niveau af frugtestere. DMS og
diacetyl må ikke forekomme.
Udseende: Lys ravfarvet til kobberfarvet. Kraftigt og
holdbart skum. Klar til let tåget.
Smag: Svag til middel sødlig maltsmag med karakter af
karamel og kiks. Middel til kraftig humlesmag og -
bitterhed.
Krop: Medium krop. Medium karbonering.
Eksempler: Fullers IPA, Shepherd Neame IPA, Nørrebro
Bombay Pale Ale, St. Austell Proper Job.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('523e5cfb-0168-577f-9f9f-07def781e698', '62f910af-89e6-50a2-89b5-05584082cd75', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '6D', 'BLACK IPA', '6D. BLACK IPA
OG FG Alk.(vol%) IBU EBC
1050-95 1010-18 5,5-9,5 50-90 60-90', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('84d098e6-d604-5a70-add1-23ecbd01b9ae', '62f910af-89e6-50a2-89b5-05584082cd75', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '6B', 'AMERIKANSK IPA', '6B. AMERIKANSK IPA
OG FG Alk.(vol%) IBU EBC
1056-75 1010-18 5,5-7,5 40-70 11-35
En kraftig humlet pale ale med markant præg af
amerikanske og moderne humletyper.
Aroma: Svag maltaroma med karakter af karamel.
Middel til kraftig humlearoma, som kan have karakter af
citrus (appelsin, citron, lime, grapefrugt), blomster,
harpiks/fyrrenåle, fersken og tropisk frugt. DMS og
diacetyl må ikke forekomme.
Udseende: Gylden til kobberfarvet. Kraftigt og holdbart
skum. Klar til let tåget.
Smag: Svag maltsmag, som kan have karakter af brød,
kiks og karamel. Kan variere fra meget tørre til let søde.
Middel til kraftig humlesmag og -bitterhed.
Krop: Medium krop. Medium karbonering.
Eksempler: Sierra Nevada Torpedo Extra IPA, Mikeller
Green Gold, Stone IPA, Brewdog Punk IPA, Lagunitas
IPA.
En sort IPA, der kombinerer mørke malte med kraftig
humling. Som i den almindelige IPA skal der være et
markant præg af amerikanske og/eller moderne
humletyper. Bliver de mørke malte dominerende, er der
måske nærmere tale om en moderne porter/stout eller
imperial stout. Findes både i styrke svarende til
almindelig og imperial IPA.
Aroma: Svag til middel maltaroma, der kan have
karakter af lakrids, brød, kiks, karamel og chokolade.
Middel til kraftig humlearoma, som kan have karakter af
citrus (appelsin, citron, lime, grapefrugt), blomster,
harpiks/fyrrenåle, fersken og tropisk frugt. DMS og
diacetyl må ikke forekomme.
Udseende: Mørkebrun til brunsort. Kraftigt og holdbart
skum. Klar til let tåget.
Smag: Svag til middel maltsmag, der kan have karakter
af lakrids, brød, kiks, karamel, kaffe, ristet brød og
chokolade. Kun fraværende eller meget svage brændte
eller hårdt ristede noter. Middel til kraftig humlesmag og
-bitterhed.
Krop: Medium til fyldig krop. Medium karbonering.
Eksempler: Beer Here Dark Hops, St. Austell Proper
Black, Brew Age Dunkle Materie, Hornbeer Hophorn,
Herslev India Dark Ale.

Stilartsdefinitioner 2022 - 1. udgave', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('ebf14040-7afb-54a7-aa45-5d1731ef293c', '62f910af-89e6-50a2-89b5-05584082cd75', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '6E', 'NEW ENGLAND IPA', '6E. NEW ENGLAND IPA
OG FG Alk.(vol%) IBU EBC
1050-80 1010-18 5,0-8,5 20-50 7-20
En tåget pale ale med kraftig frugtig karakter uden den
typiske bitterhed, som forbindes med IPA. Stilarten og
eksemplerne bør nydes så friske som muligt.
Aroma: Svag maltaroma med karakter af brød/korn.
Kraftig humlearoma, som kan have karakter af tropiske
frugter (fx abrikos, fersken, ananas, mango) og citrus
(fx appelsin, citron, grapefrugt), men uden noter af
græs eller krydderurt. Estere fra gæren kan forekomme,
men skal være frugtagtige og understøtte humlen. DMS
og diacetyl må ikke forekomme.
Udseende: Strågul til gul, muligvis med orange skær.
Kraftigt og holdbart skum. Medium til kraftig tåget, dog
uden synlige partikler af humle eller gær.
Smag: Svag til medium maltsmag med karakter af
brød/korn. Kraftig humlesmag og lav til medium
bitterhed. Restsødmen kan være tydelig, men skal være
i balance med humlen. Svag til middel alkohol kan
forekomme, men må ikke virke sprittet. Humlen må
ikke virke brændende.
Krop: Medium til fyldig krop. Medium karbonering.
Eksempler: Lervig Tasty Juice, Amager / Trillium
Sigtebrød, Ebeltoft Wildflower IPA, Lervig Perler For
Svin.

7. HVEDEØL
Hvedeøl er overgæret og brygget med et varierende
indhold af hvede. Hvedeøl opdeles generelt i en tysk og
en belgisk stilart, hvor førstnævnte er brygget efter
Reinheitsgebot og altså kun på malt, mens den belgiske
er kendt for også at indeholde råfrugt såvel som
krydderier.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('ab61a67b-c23e-56c2-b651-0bd113f91dc9', '86f5ef5e-4b12-5185-8b31-7012f0357183', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '7B', 'DUNKELWEIZEN', '7B. DUNKELWEIZEN
OG FG Alk.(vol%) IBU EBC
1046-52 1008-14 4,9-5,6 10-15 30-80', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('7e85833b-636c-5f3b-90b8-1ad19b52c480', '86f5ef5e-4b12-5185-8b31-7012f0357183', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '7A', 'WEIZEN/WEISSBEER', '7A. WEIZEN/WEISSBEER
OG FG Alk.(vol%) IBU EBC
1046-52 1008-14 4,9-5,6 10-15 8-20
En traditionel sydtysk hvedeøl med markant præg af
den særlige hvedeølsgær, som gærer ved en
overgærstemperatur, der understøtter produktion af
frugtestere og krydderfenoler. Gæren er let
flokkulerende og giver gærtåge i glasset. Det høje
proteinindhold i hvede giver et stabilt lyst skum.
Brygges typisk med mindst 50 % hvedemalt og med
kun lidt humletilsætning.
Aroma: Svag til middel maltaroma med karakter af
friskbagt franskbrød. Humlearoma bemærkes ikke.
Middel til kraftigt niveau af frugtestere og fenoler.
Frugtesterne er særligt banan, og den fenoliske karakter
beskrives ofte som kryddernellike, evt. med noter af
muskat og vanilje. En ganske svag røget fenolisk
undertone kan forekomme. Svag aroma af gær. DMS og
diacetyl må ikke forekomme.
Udseende: Halmgul til ravfarvet. Kraftigt og holdbart
skum. Let til kraftig tåget.
Smag: Svag til middel maltsmag med karakter af
friskbagt franskbrød. Fraværende til svag bitterhed
uden smag af humle. Svagt til kraftigt niveau af
frugtestere og fenoler. Kan have en frugtagtig sødme.
Krop: Medium til fyldig krop. Kraftig karbonering.
Eksempler: Weihenstephaner Hefe, Schneider Weisse
Tap 1 Mein Blondes, Maisel''s Weisse Original, Erdinger
Hefe Weisse.
Den traditionelle sydtyske hvedeøl med indslag af
mørkere malte, som er ristet i forskellige grader, fx
chokolade- og cafémalt. Malten er tydeligere i
Dunkelweizen i forhold til den lyse Weizen.
Aroma: Svag til middel maltaroma med karakter af
friskbagt franskbrød, karamel og lys chokolade.
Humlearoma bemærkes ikke. Middel til kraftigt niveau
af frugtestere og fenoler. Frugtesterne er særligt banan,
og den fenoliske karakter beskrives ofte som
kryddernellike, evt. med noter af muskat og vanilje. En
ganske svag røget fenolisk undertone kan forekomme.
Svag aroma af gær. DMS og diacetyl må ikke
forekomme.
Udseende: Kobberfarvet til mørkebrun. Kraftigt og
holdbart skum. Let til kraftig tåget.
Smag: Svag til middel maltsmag, som kan have
karakter af ristet brød, friskbagt franskbrød, karamel,
chokolade og en smule lakrids. Den ristede karakter er
ikke en nødvendighed. Fraværende til svag bitterhed
uden smag af humlen. Svagt til kraftigt niveau af
frugtestere og fenoler. Kan have en frugtagtig sødme.
Krop: Medium krop. Kraftig karbonering.
Eksempler: Weihenstephaner HefeWeissbier Dunkel,
Paulaner Hefe-Weissbier Dunkel, Erdinger Dunkel,
Franziskaner Hefe-Weissbier Dunkel.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('b7639769-a35c-588a-add0-ca6e762ee848', '86f5ef5e-4b12-5185-8b31-7012f0357183', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '7C', 'BELGISK WIT', '7C. BELGISK WIT
OG FG Alk.(vol%) IBU EBC
1044-50 1006-10 4,8-5,3 15-25 5-10
Traditionel belgisk hvedeøl er brygget med en stor andel
umaltet hvede. Adskiller sig tydeligt fra Weizen ved at
der under kogningen tilsættes krydderier i form af
korianderfrø og appelsinskal. Belgisk Wit gæres med
overgær og er ligesom Weizen kendetegnet ved
smagsbidrag fra frugtestere og fenoler fra gæringen.
Desuden med markant karakter af bitter appelsinskal og
koriander i både aroma og smag.
Aroma: Svag brødagtig aroma af hvede. Humlearoma
bemærkes ikke. Middel til kraftig duft af koriander og
appelsinskal. DMS og diacetyl må ikke forekomme.
Udseende: Lys halmgul til halmgul. Kraftigt og holdbart
skum. Let til kraftig tåget.
Smag: Svag til middel brød- og kornagtig smag af
umaltet hvede. Svag bitterhed fra både humle og
appelsinskal. Middel til kraftig smag af koriander og
appelsinskal. Noter af vanilje kan forekomme. Øllet skal
være tørt og kan have et svagt syrligt indslag af
mælkesyre.
Krop: Let til medium krop. Kraftig karbonering.
Eksempler: Hoegaarden Wit, St. Bernardus Blanche.

8. PORTER/STOUT
Porter og stout er generelt karakteriseret ved deres
mørke farve og tunge maltfylde. Disse overgærede øl
stammer oprindeligt fra England, hvor betegnelsen stout
generelt blev anvendt om de drøje portere. Øllet var en
populær eksportvare, så i nogle importlande blev lokale
varianter udviklet, bl.a. undergærede typer.
I kommerciel sammenhæng bruges navnene stout og
porter oftest i flæng.
I håndbryggersammenhæng er forskellen på stout og
porter, at stouten har en hårdt ristet karakter fra fx
ristet byg, mens porteren er rundere og blødere.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('bfa00ff2-deb4-55f8-bc13-f8d759a63b07', '1c72d4f3-8233-5385-a4fc-e7b291c0db39', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '8C', 'OATMEAL STOUT', '8C. OATMEAL STOUT
OG FG Alk.(vol%) IBU EBC
1047-60 1011-18 4,5-6,0 20-45 70-100', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('efe201bf-d9e2-5ac5-9eff-966917a1dcd8', '1c72d4f3-8233-5385-a4fc-e7b291c0db39', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '8A', 'DRY STOUT', '8A. DRY STOUT
OG FG Alk.(vol%) IBU EBC
1036-50 1007-11 4,0-5,0 30-50 ≥80
En overgæret sort stout, der tager karakter fra et vist
indhold af havre. I forhold til sødme ligger ølstilen
imellem Dry Stout og Sweet Stout.
Aroma: Middel til kraftig maltaroma, som kan have
karakter af toffee, karamel, chokolade, kiks, korn,
lakrids og kaffe. Humle bemærkes ikke. Fraværende til
svagt niveau af frugtestere. DMS og diacetyl må ikke
forekomme.
Udseende: Mørkebrun til sort. Kraftigt skum, der er
hvidt til cremefarvet. Klar til let tåget.
Smag: Middel til kraftig ristet smag, der balanceres af
en vis maltsødme med karakter af chokolade/toffee/
karamel/lakrids. Svag til kraftig karakter af havre.
Humlesmagen skal være fraværende til svag, og
bitterheden skal være svag til middel.
Krop: Medium til fyldig krop med en fed og silkeblød
tekstur. Lav til medium karbonering.
Eksempler: Samuel Smith’s Oatmeal Stout.
En overgæret, sort, let og tør stout med ristet karakter.
Også kaldet Irish Stout.
De store irske bryggerier bruger blandingsgas, der kan
give øllet en speciel mundfylde, men det skal man i
håndbryggersammenhæng se bort fra.
Aroma: Middel til kraftig maltaroma domineret af en
hårdt ristet og kaffeagtig karakter, der følges af
chokolade og toffee. Fraværende til svag humlearoma af
engelske humletyper. Fraværende til middel niveau af
frugtestere. DMS og diacetyl må ikke forekomme.
Udseende: Rødsort til sort. Kraftigt skum, der er hvidt
til cremefarvet. Klar til let tåget.
Smag: Middel til kraftig ristet maltsmag, som kan have
karakter af kaffe, chokolade, lakrids og korn. Brændt
karakter og middel humlebitterhed karakteriserer
eftersmagen. Humlesmag bemærkes ikke. En vis
syrlighed fra det ristede korn kan forekomme, men er
ikke nødvendig.
Krop: Let krop. Lav karbonering.
Eksempler: Guinness Draught, Murphy’s Stout.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('1d332c2d-c172-5d3d-b58c-f833bddd9190', '1c72d4f3-8233-5385-a4fc-e7b291c0db39', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '8D', 'PORTER', '8D. PORTER
OG FG Alk.(vol%) IBU EBC
1046-63 1012-20 4,5-6,2 20-40 50-80', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('77ee0e84-6142-55ac-8496-6147e68b65b2', '1c72d4f3-8233-5385-a4fc-e7b291c0db39', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '8B', 'SWEET STOUT', '8B. SWEET STOUT
OG FG Alk.(vol%) IBU EBC
1035-66 1010-22 3,0-5,7 15-25 70-100
En overgæret, brunsort øl med en blød, rund karakter.
Også kendt som English Porter eller London Porter.
Aroma: Middel til kraftig maltaroma, der kan have
karakter af toffee, karamel, chokolade og lakrids.
Fraværende til svag humlearoma af engelske typer.
Svag til middel niveau af frugtestere, som kan have
karakter af tørret frugt. DMS og diacetyl må ikke
forekomme.
Udseende: Brun til mørkebrun. Kraftigt skum, der er
cremefarvet til lyst brunt. Klar til let tåget.
Smag: Middel til kraftig maltsmag, der kan have
karakter af toffee, karamel, chokolade, kaffe, ristet brød
og lakrids. Humlesmagen skal være fraværende til svag,
og bitterheden skal være svag til middel.
Krop: Medium til fyldig krop. Lav til medium
karbonering.
Eksempler: Samuel Smith’s Taddy Porter, Fullers
London Porter, Anchor Porter.
Sweet stout er en samlet betegnelse for forskellige
typer sorte søde stouts. Milk stout er traditionelt
brygget med laktose og markedsført som en nærende øl
til børn og gravide. Andre typer sweet stouts, fx oyster
stout eller cream stout, adskiller sig fra dry stout med
en grundlæggende sødme.
Aroma: Middel til kraftig maltaroma med karakter af
toffee/karamel/sød lakrids/mælkechokolade/kaffe.
Humle bemærkes ikke. Fraværende til svagt niveau af
frugtestere. Fraværende til svagt niveau af diacetyl.
DMS må ikke forekomme.
Udseende: Mørkebrun til sort. Kraftigt skum, der er
hvidt til cremefarvet. Klar til let tåget.
Smag: Middel til kraftig ristet maltsmag, der balanceres
af en grundlæggende sødme. Karakter af
chokolade/toffee/karamel/lakrids. En brændt note kan
forekomme. I meget søde eksempler kan laktosen
smage som sukker og lys mælkechokolade. I andre
eksempler kan det være ren maltsødme. Humlesmagen
skal være fraværende og bitterheden skal være svag.
Krop: Medium til fyldig krop. Lav karbonering.
Eksempler: Refsvindinge Mors Stout, Marstons Oyster
Stout.

Stilartsdefinitioner 2022 - 1. udgave', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('80a1415b-1d25-5a62-9e8f-cde4d3ead9a0', '1c72d4f3-8233-5385-a4fc-e7b291c0db39', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '8E', 'MODERNE PORTER OG STOUT', '8E. MODERNE PORTER OG STOUT
OG FG Alk.(vol%) IBU EBC
1048-63 1010-22 4,8-6,2 30-60 ≥50
Overgærede amerikansk-inspirerede portere og stouts,
der er kendetegnet ved at være kraftigere humlet end
de traditionelle typer, og som præges af markant
aromahumle.
Aroma: Svag til middel maltaroma, der både kan være
mild som en porter eller hårdt ristet som en stout. Der
kan være noter af toffee, karamel, chokolade, lakrids,
kaffe, ristet brød, kiks og korn. Middel til kraftig
humlearoma. Alle humletyper tillades. Svag til middel
niveau af frugtestere, som kan være overdøvet af
humlen. DMS og diacetyl må ikke forekomme.
Udseende: Brun til sort. Kraftigt skum, der er hvidt til
lyst brunt. Klar til let tåget.
Smag: Svag til middel maltsmag, der kan have karakter
af toffee, karamel, chokolade, lakrids, kaffe, ristet brød,
kiks og korn. Middel til kraftig humlesmag. Middel
bitterhed.
Krop: Let til fyldig krop. Lav til medium karbonering.
Eksempler: Sierra Nevada Stout, Amager Sundby
Stout, Sierra Nevada Porter.

9. STÆRK ØL
Stærk øl er en bred kategori af øl, som har ret
forskellige karaktertræk. Barley wine er en stærk og
kraftig ale med fyldig krop og varmende alkohol. Barley
wine udvikler sig ofte positivt ved lagring, som kan give
øllet noter af tørret frugt og en sherryagtig karakter.
Stouts og portere i denne kategori er kraftige og mørke
øl, der kan være undergærede eller overgærede alt
efter stilart. Fælles for dem alle er en ristet karakter -
dog i forskellige grader.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('8f443107-2896-51f3-a3d8-37ca2838e43d', 'deeb9ccf-64fc-5345-8df1-c4138c9ec23c', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '9B', 'AMERIKANSK BARLEY WINE', '9B. AMERIKANSK BARLEY WINE
OG FG Alk.(vol%) IBU EBC
≥1075 1018-32 ≥7,5 ≥70 20-60', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('94ea77b0-df72-5968-af58-ae633f43c382', 'deeb9ccf-64fc-5345-8df1-c4138c9ec23c', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '9A', 'ENGELSK BARLEY WINE', '9A. ENGELSK BARLEY WINE
OG FG Alk.(vol%) IBU EBC
≥1080 1018-32 ≥8,0 50-100 25-60
De amerikanske varianter er ofte med tydelig
humlekarakter, der dog stadig er i balance.
Kombinationen af den stærke alkoholprocent og
bitterheden fra humlen giver en lang vedvarende
eftersmag. Der brygges hovedsageligt med en god pale
ale malt som base og mere specielle malte til at give
øllet karakter. Mørkere malttyper bør ikke udgøre en
væsentlig del af malten, da farven typisk kommer af
længere kogetid. Det er almindeligt at benytte
amerikansk humle, men det udelukker ikke brugen af
andre typer humle. Der gæres ofte med en amerikansk
ale-gær eller gærtyper med høj forgæringsgrad.
Aroma: Middel til kraftig maltaroma med karakter af
kiks/karamel/brødskorpe. Middel til kraftig humlearoma
af amerikanske typer. Middel til kraftigt niveau af
frugtestere og alkohol. DMS og diacetyl må ikke
forekomme.
Udseende: Mørk ravfarvet til rødbrun. Svagt til kraftigt
skum. Klar til let tåget.
Smag: Middel til kraftig sød maltsmag. Middel til kraftig
smag af amerikanske humletyper med høj bitterhed.
Tydelig alkohol. Høj restsødme, som balanceres af
bitterheden.
Krop: Fyldig krop. Lav til medium karbonering.
Eksempler: Anchor Old Foghorn, Sierra Nevada
Bigfoot, Stone Old Guardian.
Den engelske version er domineret af en kraftig
maltkarakter og frugtige noter. Øllet fremstår komplekst
og vinøst. Der brygges hovedsageligt med en god pale
ale malt som base og en vis mængde karamelmalt.
Mørkere malttyper bør ikke udgøre en væsentlig del af
malten, da farven typisk kommer af længere kogetid.
Humlerne bør være engelske, fx Northdown, Target,
East Kent Golding og Fuggles. Der bør benyttes en
karakterfuld engelsk gær.
Aroma: Middel til kraftig maltaroma med karakter af
kiks og brødskorpe. Fraværende til svag humlearoma,
af engelske typer. Middel til kraftigt niveau af
frugtestere og alkohol, der giver et vinøst præg - ofte
med noter af tørret frugt og hedvin. En sherryagtig
oxideret note kan være en del af karakteren. DMS og
diacetyl må ikke forekomme.
Udseende: Kobberfarvet til rødbrun. Fraværende til
medium skum. Klar til let tåget.
Smag: Kraftig og kompleks maltsmag. Fraværende til
svag humlesmag. Middel til kraftigt niveau af
frugtestere, der har karakter af tørret frugt. Tydelig
vinøs alkohol, som ikke må virke sprittet. Høj
restsødme, som balanceres af en vis humlebitterhed. En
let, frugtagtig syrlighed, der kan minde om tørret
abrikos, kan forekomme.
Krop: Fyldig krop. Lav karbonering.
Eksempler: Thomas Hardy’s Ale, J. W. Lees Harvest
Ale, Fullers Vintage Ale.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('84862a9b-2b6e-5ce8-8d90-92838301a43b', 'deeb9ccf-64fc-5345-8df1-c4138c9ec23c', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '9C', 'FOREIGN EXTRA STOUT', '9C. FOREIGN EXTRA STOUT
OG FG Alk.(vol%) IBU EBC
1057-76 1011-18 6,1-8,0 30-70 ≥80
En kraftigere udgave af enten dry eller sweet stout.
Oprindeligt brygget med henblik på eksport til de
tropiske markeder. Ikke så kraftig som en imperial
stout. Brygges med pale ale malt, mørk ristet malt og
korn. Humle tilsættes mest for bitterhed, og der
anvendes typisk engelske humler.
Der kan tilsættes sukker for at øge OG.
Aroma: Middel til kraftig ristet maltaroma, som kan
have karakter af lakrids, mørk chokolade, karamel og
brun farin. Fraværende til svag humlearoma. Svagt til
middel niveau af frugtestere, der kan have karakter af
tørret frugt. Fraværende til svagt niveau af vinøs
alkohol, som ikke må virke sprittet. DMS og diacetyl må
ikke forekomme.
Udseende: Brunsort til sort. Middel til kraftigt og
holdbart skum, der er hvidt til cremefarvet. Klar til let
tåget.
Smag: Middel til kraftig ristet maltsmag, som kan have
karakter af lakrids, mørk chokolade, karamel og brun
farin. Både søde og mere tørre eksempler findes. Middel
til kraftig humlebitterhed. Humlesmag bemærkes ikke.
Kraftig ristet eller brændt eftersmag.
Krop: Medium til fyldig krop. Medium karbonering.
Eksempler: Guinness Foreign Extra Stout, Guinness
Special Export, Lion Stout (Sri Lanka).

Stilartsdefinitioner 2022 - 1. udgave', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('437f770b-3687-5243-81c5-7ca6b7f087dd', 'deeb9ccf-64fc-5345-8df1-c4138c9ec23c', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '9D', 'BALTISK PORTER', '9D. BALTISK PORTER', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('279c6ec9-5225-5b76-8552-0172fbd60e21', 'deeb9ccf-64fc-5345-8df1-c4138c9ec23c', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '9E', 'IMPERIAL STOUT', '9E. IMPERIAL STOUT
OG FG Alk.(vol%) IBU EBC
OG FG Alk.(vol%) IBU EBC
≥1064 1015-30 6,3-9,5 35-65 60-100
≥1070 1014-28 ≥7,0 ≥50 ≥80
En undergæret porter, udviklet som østersølandenes
version af den engelske imperial stout.
Baltisk porter har ofte maltsmag som en engelsk porter
og en begrænset ristet karakter som en schwarzbier,
men med en højere OG og et højere alkoholindhold end
dem begge. Meget kompleks med karakter af malt og
mørk frugt. Oprindeligt overgæret, men mange
bryggerier tilpassede deres opskrifter til undergæring.
Generelt anvendes lagergær (eller man gærer koldt,
hvis der anvendes ale-gær, som det kræves i Rusland).
Der bruges münchnermalt eller wienermalt som
basismalt og derudover chokolademalt eller sort malt.
Der anvendes europæiske humler (typisk Saaz). Der
kan tilsættes karamelmalte og/eller sukker.
Aroma: Svag til middel ristet maltaroma, som kan have
karakter af lakrids, karamel og brun farin. Fraværende
til svag humlearoma. Svag til kraftig alkoholkarakter,
som eventuelt kan virke sprittet. Fraværende til middel
niveau af frugtestere, der kan have karakter af tørret
frugt. Fraværende til svagt niveau af DMS. Diacetyl må
ikke forekomme.
Udseende: Mørkebrun til sort. Kraftigt og holdbart
skum, der er hvidt til lysebrunt. Klar til let tåget.
Smag: Middel til kraftig sødlig maltsmag, som kan have
karakter af lakrids, karamel og brun farin. Ingen
brændte eller hårdt ristede noter. Svag til middel
humlebitterhed, som kun netop balancerer sødmen.
Humlesmag bemærkes ikke. Middel til kraftig vinøs
alkohol.
Krop: Medium til fyldig krop. Medium til kraftig
karbonering.
Eksempler: Royal Stout, Zywiec Porter, Baltika 6
Porter.
En bred kategori af kraftige stouts, som inkluderer
afdæmpede engelsk-inspirerede versioner og
voldsommere amerikansk-inspirerede versioner.
Der er tale om intenst smagende mørke ales med ristet
maltsmag og smag af mørk eller tørret frugt. Varmende
og bittersød afrunding. De enkelte komponenter skal
smelte sammen til en kompleks, men harmonisk øl.
Imperial Stout har ingen øvre alkoholgrænse. Øllet må
dog ikke virke sprittet. Amerikanske versioner har
typisk mere bitterhed, ristet karakter og humlesmag
end de engelske, som har en kompleks
maltsammensætning. Alt imellem engelsk og
amerikansk er tilladt. Alle typer humle må anvendes.
Amerikansk eller engelsk ale-gær benyttes.
Aroma: Middel til kraftig ristet maltaroma, som kan
have karakter af chokolade, karamel, kaffe, lakrids,
brændt malt og aske. Svag til kraftig humlearoma. Alle
humletyper tillades. Svag til middel vinøs alkohol, som
ikke må virke sprittet. Fraværende til middel niveau af
frugtestere, der kan have karakter af tørret frugt. DMS
og diacetyl må ikke forekomme.
Udseende: Mørk rødbrun til sort. Svagt til kraftigt
skum. Klar til let tåget.
Smag: Middel til kraftig ristet maltsmag, som kan have
karakter af chokolade, karamel, kaffe, lakrids, brændt
malt og aske. Svag til kraftig humlesmag. Middel til
kraftig humlebitterhed. Maltsødmen skal være i balance
med humlebitterhed og den ristede bitterhed.
Krop: Fyldig krop. Svag til kraftig karbonering.
Eksempler: Mikkeller George, Samuel Smith’s Imperial
Stout, Amager Hr. Fredriksen, Brooklyn Black Chocolate
Stout, De Molen Hel & Verdoemenis.

10. LYS BELGISK ALE
Lys belgisk ale er overgæret og brygget på lyse malte
og råfrugt. I nogle eksempler er specialmalte tilsat i
mindre omfang. I mange eksempler udgør tilsatte
sukkerarter en betragtelig del af det forgærbare sukker.
I sin helhed favner kategorien over et bredt spektrum af
øl. Med undtagelse af Bière De Garde kendetegnes
kategorien lys belgisk ale ved både estere og fenoler i
aromaen, der stammer fra gæringen med belgiske
gærtyper. Stilarten har oprindelse i Belgien og det
nordlige Frankrig, men grundet stor popularitet brygges
øllet nu mange steder i verden.
-bitterhed. Kendetegnet ved høj kompleksitet og en tør
afslutning. Svag til kraftig varmende alkohol.
Krop: Let til medium krop. Kraftig karbonering.
Eksempler: Westmalle Tripel, Duvel, St. Bernardus
Tripel, St. Feuillien Tripel, Hvid Chimay.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('0b12395b-e6ed-5d45-ba6e-181f2828c36d', 'd7d0a86f-8c41-5bc3-9ce2-56c364494859', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '10C', 'BIÈRE DE GARDE', '10C. BIÈRE DE GARDE
OG FG Alk.(vol%) IBU EBC
1055-80 1011-18 5,5-8,5 20-35 12-30', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('19e46890-24dd-5c03-9e6b-70f5e18c4db4', 'd7d0a86f-8c41-5bc3-9ce2-56c364494859', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '10A', 'BELGISK BLOND', '10A. BELGISK BLOND
OG FG Alk.(vol%) IBU EBC
1055-65 1008-14 5,5-6,9 20-30 7-20
En lys ale med en frugtig og krydret kompleksitet fra
belgiske gærtyper. Belgisk blond kendetegnes ved en
moderat styrke, en svag til middel sødlig maltsmag og
en lettere tør afslutning. Bemærk, at navnet Blond
(Belgien) eller Blonde (Frankrig) bruges generelt om
lysere øl, og ikke alle falder ind under denne stilart.
Aroma: Svag til middel maltaroma med karakter af
karamel og brødskorpe. Fraværende til svag
humlearoma med karakter af europæiske humletyper.
Svag til middel niveau af frugtestere, som kan have
karakter af banan, ananas og bobletyggegummi. Middel
til kraftigt niveau af fenoler, som kan være krydrede og
syrlige. Fraværende til svagt niveau af alkohol, som ikke
må dominere. DMS og diacetyl må ikke forekomme.
Udseende: Halmgul til lys ravfarvet. Kraftigt skum. Klar
til medium tåget.
Smag: Svag til middel sødlig maltsmag med karakter af
karamel og brødskorpe. Svag til middel humlesmag og
-bitterhed.
Krop: Let til medium krop. Kraftig karbonering.
Eksempler: La Trappe Blond, Troubadour Blond, Leffe
Blond.
Bière De Garde, der betyder øl til at gemme, er en
traditionel nordfransk overgæret landøl. Oprindeligt blev
øllet brygget i det tidlige forår og gemt i kølige kældre
til brug senere på året. Bière De Garde er en
maltfokuseret øl og i sammenligning med de øvrige lyse
belgiske ales, er øllet hverken præget af estere eller
fenoler. Øllet er rent og afrundet i smagen og har en tør
afslutning.
Aroma: Svag til middel maltaroma, som kan have
karakter af brødskorpe og karamel. Svag humlearoma
med karakter af krydderurter. En svag note af jord og
kælder. De lysere eksempler skal have mere
humlekarakter, mens de mørkere vil have mere
maltkarakter. DMS og diacetyl må ikke forekomme.
Udseende: Gylden til kobberfarvet. Medium til kraftigt
skum. Klar til let tåget.
Smag: Svag til middel maltsmag med en markant
maltsødme. Svag humlesmag og -bitterhed.
Krop: Medium krop. Medium til kraftig karbonering.
Eksempler: Jenlain Blond, Ch’Ti Blond, Jenlain Ambrée,
Thiriez La Blonde d’Esquelbecq.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('32d1640c-47c1-51eb-9ce2-d458eb78ce1a', 'd7d0a86f-8c41-5bc3-9ce2-56c364494859', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '10D', 'SAISON', '10D. SAISON
OG FG Alk.(vol%) IBU EBC
1050-70 1008-15 5,0-7,0 20-50 7-25', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('71a0a525-b049-59de-83d9-414f9c576406', 'd7d0a86f-8c41-5bc3-9ce2-56c364494859', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '10B', 'LYS STÆRK BELGISK ALE/TRIPEL', '10B. LYS STÆRK BELGISK ALE/TRIPEL
OG FG Alk.(vol%) IBU EBC
≥1066 1007-15 ≥7,0 20-40 7-25
Lys stærk belgisk ale/tripel-stilarten favner to historiske
bryggetraditioner med ophav i Westmalle trappist-
munkenes tripel og Moortgats stærke gyldne ale Duvel.
De belgiske stærke gyldne ales er ofte lysere i farven og
har en mere markant tørhed end tripel, som oftest har
en kraftigere maltkarakter. I praksis er der dog et stort
overlap i øllets karakter.
Aroma: Svag til middel maltaroma med karakter af
karamel og brødskorpe. Fraværende til svag
humlearoma med karakter af europæiske humletyper.
Svagt til kraftigt niveau af frugtestere, som kan have
karakter af banan, ananas, citrus, bobletyggegummi
mm. Middel til kraftigt niveau af fenoler, som kan være
krydrede (fx nelliker, peber, koriander og
kardemomme), marcipanagtige, syrlige mm. Svagt til
middel niveau af alkohol, som ikke må virke sprittet.
DMS og diacetyl må ikke forekomme.
Udseende: Halmgul til ravfarvet. Kraftigt skum. Klar til
medium tåget.
Smag: Svag til middel sødlig maltsmag med karakter af
karamel og brødskorpe. Svag til middel humlesmag og
Saison er som oftest en lys frisk belgisk landøl med
moderat til kraftig styrke og bitterhed. Øllet er typisk
meget nedgæret og har ofte en høj karbonering, der
sammen med humlebitterheden gør, at øllet virker
meget tørt og forfriskende. Saison er i høj grad præget
af gærkarakter fra de specielle saisongærstammer, der
giver frugtige og krydrede noter i øllet - uden dog at det
virker alt for fenolisk. Der tilsættes ofte andre typer
korn end bygmalt, og der kan også tilsættes krydderier
for at komplementere gærens karakter.
Aroma: Fraværende til svag maltaroma, som kan have
karakter af lyst brød og karamel. Svag til kraftig
humlearoma, som kan have karakter af græs,
krydderurter og blomster. Middel til kraftigt niveau af
frugtestere og fenoler med karakter af ananas, appelsin
og peber, mens fx banan, koriander, vanilje og nelliker
kan forekomme. Fraværende til svagt niveau af alkohol.
DMS og diacetyl må ikke forekomme.
Udseende: Halmgul til ravfarvet. Kraftigt skum. Klar til
medium tåget.
Smag: Fraværende til svag maltsmag, som kan have
karakter af lyst brød og karamel. Svag til kraftig
humlesmag, som kan have karakter af græs,
krydderurter og blomster. Middel til kraftig
humlebitterhed. Middel til kraftigt niveau af frugtestere
og fenoler med karakter af ananas, appelsin og peber,
mens fx banan, koriander, vanilje og nelliker kan
forekomme.
Krop: Medium krop. Kraftig karbonering.
Eksempler: Saison Dupont, Ebeltoft Saison, St Feuillien
Saison.

11. MØRK BELGISK ALE
Mørk Belgisk ale er normalt let at drikke selv i tilfælde,
hvor alkoholstyrken er høj. Øllet vil normalt være
fermenteret mellem 25℃ og 30℃. Den høje
gæringstemperatur sammen med gærstammer - som
bør være karakteristiske for regionen - giver fenoliske
og frugtagtige aromaer og smag. Ligesom i de lyse
belgiske øl anvendes betragtelige mængder af lyst eller
mørkt sukker i fast eller flydende form. Belgisk øl er ofte
meget kulsyreholdigt og har et kraftigt skum. Øllet har
sjældent en tydelig humlekarakter.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('9cb70ecc-e1bf-50a2-b14b-cf9650435c02', 'e38cb3be-4081-50b0-88ea-2a0354f15a44', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '11B', 'MØRK STÆRK BELGISK ALE', '11B. MØRK STÆRK BELGISK ALE
OG FG Alk.(vol%) IBU EBC
≥1076 1012-24 ≥8,0 20-50 35-70', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('1690a63e-0447-51a2-a9d7-44049bec34a6', 'e38cb3be-4081-50b0-88ea-2a0354f15a44', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '11A', 'BELGISK DUBBEL/BRUIN', '11A. BELGISK DUBBEL/BRUIN
OG FG Alk.(vol%) IBU EBC
1056-70 1010-16 5,9-7,4 18-25 30-70
Denne mørke belgiske stilart, som er moderat i
alkoholstyrke, kendes både fra klostre og andre belgiske
bryggerier. Dubbel blev brygget allerede i
middelalderen, men den første moderne dubbel blev
brygget af Westmalle i 1856. Navnet dubbel begyndte
først at blive brugt efter 2. Verdenskrig, da trappistøl
begyndte at nå ud til et større publikum. Traditionelt
brygges dubbel hovedsageligt med belgisk pilsnermalt
og mørk sirup eller uraffineret sukker. Men det er helt
acceptabelt også at bruge Münchnermalt, mørk
karamelmalt og andre specialmalte. Bruin beskrives
som en lidt sødere variant af den nært beslægtede
dubbel. Bruin er ekstrem velafbalanceret, så hvis noget
skiller sig ud eller dominerer, er det ikke en god bruin.
Aroma: Svag til middel maltaroma, som kan have
karakter af karamel, nødder, brød og chokolade.
Fraværende til svag humlearoma med karakter af
europæiske humletyper. Middel til kraftig vinøs karakter
af tørrede frugter fra alkohol og frugtestere. Svag
fenolisk krydret karakter. DMS og diacetyl må ikke
forekomme.
Udseende: Lys kobberfarvet til mørk rødbrun. Kraftigt
cremefarvet skum. Klar til medium tåget.
Smag: Svag til middel maltsmag, som kan have
karakter af karamel, nødder, brød og chokolade.
Fraværende til svag humlesmag med middel bitterhed.
Middel til kraftig vinøs karakter af tørrede frugter fra
alkohol og frugtestere.
Krop: Medium til fyldig krop. Kraftig karbonering.
Eksempler: Westmalle Dubbel, Leffe Brune, Rød
Chimay, St. Bernardus Prior 8.
Denne er den stærkeste af de mørke belgiske klosterøl,
oftest benævnt abt eller quadrupel. Øllet skal opleves
som harmonisk og afbalanceret, men samtidig meget
kraftfuldt. De fleste versioner har en unik karakter og
afspejler karakteren ved det individuelle bryggeri.
Enkelte udgaver produceres i begrænsede mængder og
bliver dermed vældig eftertragtede.
Aroma: Svag til middel maltaroma, som kan have
karakter af brød, nødder og karamel. Derudover mulig
aroma af karamel, kandis og brun farin fra forgærede
sukkerarter. Fraværende til svag humlearoma. Middel til
kraftig vinøs karakter af tørrede frugter fra alkohol og
frugtestere. Fraværende til middel fenolisk krydret
karakter. DMS og diacetyl må ikke forekomme.
Udseende: Mørk kobberfarvet til mørk rødbrun. Kraftigt
cremefarvet skum. Klar til medium tåget.
Smag: Svag til middel maltsmag, som kan have
karakter af brød, nødder og karamel. Derudover mulig
smag af karamel, kandis og brun farin fra forgærede
sukkerarter. Fraværende til svag humlesmag. Svag til
middel humlebitterhed, som oftest kun lige balancerer
sødmen. Middel til kraftig vinøs karakter af tørrede
frugter fra alkohol og frugtestere. Alkoholen kan opleves
som kraftig varmende, men må ikke virke sprittet.
Krop: Medium til fyldig krop. Kraftig karbonering.
Eksempler: Rochefort 10, La Trappe Quadrupel, Blå
Chimay, St. Bernardus Abt 12.

12. SYRLIG ØL
Historisk set var det almindeligt, at øl blev surt ved
opbevaring. Med nutidens mikrobiologiske kontrol af øl
er det dog en sjældenhed. I Belgien fortsætter man dog
traditionen med spontangæring af øl. Under spontan-
gæring tilføjer bryggeren ikke en gærkultur, men
tillader gær og bakterier fra luften at starte gæringen.
Dette giver en sur øl med stor kompleksitet. En anden
metode er, at bryggeren tilføjer andre mikroorganismer
end en almindelig bryggergær. Andre typer gær- eller
mælkesyrebakterier frembringer den sure karakter. En
tredje måde at opnå surhed på er at opbevare den
gærede øl i lang tid i trætønder, hvor syredannende
mikroorganismer kan trænge ind. En fjerde metode er
kettle sour, hvor man tilføjer mælkesyrekultur i
kedlen/gryden for at syrne urten inden kogning.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('85d43b42-ecf8-5cf7-a56c-a553fdbe16d2', '58527846-702b-5611-9450-61baa52f156a', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '12B', 'BELGISK FRUGT LAMBIC', '12B. BELGISK FRUGT LAMBIC
OG FG Alk.(vol%) IBU EBC
1040-72 1000-14 4,2-7,0 15-21 ---', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('16c4ee4a-6feb-526c-b65e-2f1651c9dfa8', '58527846-702b-5611-9450-61baa52f156a', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '12A', 'GUEUZE LAMBIC', '12A. GUEUZE LAMBIC
OG FG Alk.(vol%) IBU EBC
1044-63 1000-10 4,0-8,5 11-23 8-25
Gueuze lambic er i daglig tale oftest kendt som geuze.
Øllet er spontangæret og har derved opnået en
kompleks smagsprofil. Geuze er kendt ved at være en
blandingsøl, der består af frisk lambic blandet med
flerårige lambics - typisk blandinger af 3 årgange.
Geuze er en markant mere kompleks øl end den rene
lambic grundet blandingen af flere årgange, hvilket
skyldes udvikling af øllet ved lagring, som fx kan være
påvirket af brettanomyces. Trods den komplekse
karakter vil en geuze ofte føles meget frisk, da den er
gæret helt ud, har et meget lavt niveau af restsødme og
en relativ høj karbonering.
Historisk set er geuze brygget med en stor mængde
umaltet hvede og pilsnermalt samt ældet humle (typisk
3 år gammelt). En klassisk geuze vil være fermenteret
med naturligt forekommet gær og bakterier i ældre
egefade, der dog ikke efterlader fadkarakter til øllet.
Hos hjemmebryggere vil øllet typisk være gæret ved en
blanding af flere gærtyper, fx saccharomyces,
peddicoccus, brettanomyces og lactobacillus. Den
ældede humle er primært tilsat for en konserverende
effekt og efterlader ikke megen bitterhed til selve øllet.
Aroma: Den komplekse blanding af vildgær og
bakterietyper kan give indtryk af grapefrugt, stald,
krydderurter, halm, læder og jordslået kælder. Malt- og
humlearoma bemærkes stort set ikke. DMS og diacetyl
må ikke forekomme.
Udseende: Halmgul til ravfarvet. Svagt til kraftigt
skum. Let til medium tåget.
Smag: Middel til kraftig syrlighed dominerer smagen.
Syrligheden stammer hovedsageligt fra mælkesyre og
må ikke være domineret af eddike. Svag til kraftig
grapefrugtkarakter som også kan virke bitter. Indtryk af
græs, krydderurter, træ, stald, læder og frugt kan
bidrage yderligere til kompleksiteten. Svag til middel
maltsødme kan balancere syrligheden i større eller
mindre grad. Humlesmag må ikke bemærkes.
Krop: Medium krop. Medium til kraftig karbonering.
Eksempler: Tilquin Oude Gueuze, Cantillon Gueuze,
Boon Oude Geuze, Gueuze Girardin (sort etiket), Boon
Geuze Mariage Parfait.
Frugt lambic er en typisk spontangæret øl, der
undervejs i fermenteringen tilsættes frugt eller bær.
Ofte vil basen før frugttilsætning være en geuze eller en
lambic. Typiske eksempler på frugt er kirsebær (kriek),
hindbær (frambois) eller muscatdruer (druiven lambic),
men andet frugt, fx solbær, fersken, blåbær og abrikos
findes også i kommercielle udgaver. En frugt lambic skal
have en syrlig karakter. Derfor passer de sødede
varianter fra fx Lindemans og St. Louis ikke ind i denne
stilart. Ofte er 10-30 % syrlig frugt tilsat for at udbygge
karakteren af øllet – og ikke for at søde øllet. Hvis øllet
lagres på træfade for at følge de traditionelle
brygmetoder, skal det foregå i ældre fade, så øllet ikke
får karakter af fadet.
Basen for øllet er en stor mængde umaltet hvede og
pilsnermalt. Derudover anvendes ældet humle for opnå
en konserverende effekt, der ikke giver smag eller
bitterhed til selve øllet.
Aroma: Svag til kraftig karakter af det valgte bær eller
frugt. Den komplekse blanding af vildgær og
bakterietyper kan give indtryk af grapefrugt, stald,
krydderurter, halm, læder og jordslået kælder. Malt- og
humlearoma bemærkes stort set ikke. DMS og diacetyl
må ikke forekomme.
Udseende: Tager ofte farve efter frugten - dog giver
ikke alle frugter eller bær meget farve. Svagt til kraftigt
skum. Let til medium tåget.
Smag: Middel til kraftig syrlighed dominerer smagen.
Syrligheden stammer hovedsagelig fra mælkesyre og
må ikke være domineret af eddike. Svag til kraftig
karakter af det valgte bær eller frugt. Svag til middel
grapefrugt-karakter, som også kan forekomme bitter.
Indtryk af græs, krydderurter, træ, stald, læder og frugt
kan bidrage yderligere til kompleksiteten. Svag til
middel maltsødme kan balancere syrligheden i større
eller mindre grad. Humlesmag bemærkes ikke.
Krop: Medium krop. Medium til kraftig karbonering.
Eksempler: 3 Fonteinen Kriek, Cantillon Kriek,
Cantillon Rose de Gambrinus, Cantillon Vigneronne,
Girardin Framboise, Girardin Kriek, Oud Beersel Oude
Kriek Vieille.
OBS! Disse nævnes i alfabetisk orden, da de er så
forskellige, at de ikke kan rangordnes.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('cd5c3e55-eb07-535b-b521-5e58047bba10', '58527846-702b-5611-9450-61baa52f156a', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '12C', 'FLAMSK RØD', '12C. FLAMSK RØD
OG FG Alk.(vol%) IBU EBC
1046-57 1003-12 4,5-6,5 15-25 30-70
En lagret og kompleks syrlig øl med oprindelse i den
vestlige del af Flandern, hvor den ofte bliver lagret på
træfade. Flamsk rød sælges både i en ren lagret og
dermed meget syrlig udgave, og i en udgave hvor det
syrlige øl er blandet med en sødere frisk øl. Den
markante forskel mellem flamsk rød og brun er, at den
flamsk røde er mere syrlig og holder en vis
eddikekarakter, mens flamsk brun er mere sød og
karamelagtig.
Maltbasen for en flamsk rød består typisk af Vienna-
og/eller Münchnermalt kombineret med karamelmalt og
til tider en mængde special B for at opbygge øllets
karakter.
Øllet lagres typisk på store egefade, der holder på
bakteriekulturen, som er med til at give øllet den
genkendelige syrlige karakter. Gennem årene er det
lagrede øl blevet blandet med friskere og mere sødligt øl
for at skabe en balance mellem det sure og det søde.

Det bliver dog mest anvendt af de større bryggerier i
dag for at skabe en konsistent oplevelse af øllet.
Aroma: Svag til middel syrlig aroma med karakter af
mælkesyre og balsamisk eddike. Svag til middel
karamelagtig maltaroma. Svagt til middel niveau af
frugtestere med karakter af tørret frugt og kirsebær. Et
svagt niveau af krydrede fenoler bidrager til
kompleksiteten. Humle bemærkes ikke. Fraværende til
svagt niveau af diacetyl. DMS må ikke forekomme.
Udseende: Kobberfarvet til mørk rødbrun. Medium til
kraftigt skum. Klar til let tåget.
Smag: Svag til kraftig syrlig eller sur/sød karakter, som
balanceres af karamelagtig maltsødme. Balancen kan gå
både i meget syrlig og ret sød retning. Syrligheden
opleves kompleks med tydelige indslag af balsamisk
eddike. Indtryk af kirsebær, appelsin, egetræ (dog ikke
bourbon/vaniljeagtig) og peber kan bidrage yderligere
til kompleksiteten. Humlesmag og -bitterhed bemærkes
ikke.
Krop: Let til medium krop. Medium karbonering.
Eksempler: Rodenbach Grand Cru, Duchesse de
Bourgogne, Rodenbach Classic.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('c0808a72-288d-513d-8537-7635f8a56563', '58527846-702b-5611-9450-61baa52f156a', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '12E', 'BERLINER WEISSE', '12E. BERLINER WEISSE
OG FG Alk.(vol%) IBU EBC
1025-32 1004-06 2,8-3,6 3-8 5-10', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('5a59e0c4-77ed-58ab-9c36-9bb6a3035701', '58527846-702b-5611-9450-61baa52f156a', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '12D', 'FLAMSK BRUN/OUD BRUIN', '12D. FLAMSK BRUN/OUD BRUIN
OG FG Alk.(vol%) IBU EBC
En let tysk hvedeøl med oprindelse fra Berlin. Gennem
årene fik øllet tilnavnet ”nordens champagne”, da
karakteren er let og elegant. Grundet øllets lave
kompleksitet blev det i Tyskland ofte serveret med
mulighed for at tilsætte frugtsirup (mit schuss) for at
give øllet mere karakter. Tilsætning af frugtsirup hører
dog ikke til i denne kategori.
Maltprofilen for øllet er typisk 50 % hvedemalt - som
det er tradition i tysk hvedeøl - mens den resterende
mængde ofte er ren pilsnermalt. Der gæres typisk med
en overgær kombineret med lactobacillus, men historisk
har man også anvendt brettanomyces.
Aroma: Svag til middel syrlig aroma med karakter af
mælkesyre og citronsaft. Humle bemærkes ikke. DMS
og diacetyl må ikke forekomme.
Udseende: Lys halmgul til halmgul. Kraftigt og holdbart
skum. Let til kraftig tåget.
Smag: Ren og syrlig smag med karakter af mælkesyre
og citronsaft. Svag brødagtig og sødlig maltsmag.
Humle bemærkes ikke.
Krop: Let krop. Kraftig karbonering.
Eksempler: Kindl Berliner Weisse, Mikeller Drink’in
Berliner.
1046-74 1008-12 5,0-8,0 15-25 30-70
En kompleks maltet og syrlig øl, der oprinder fra den
østlige del af Flandern, hvor den typisk bliver lagret på
stålfade. Øllet adskiller sig fra flamsk rød ved at være
mere maltsød og mindre syrlig. Typisk lagres og blandes
øllet for at opbygge en mere kompleks karakter og for
at få mere frisk øl i blandingen, der bringer den syrlige
karakter i baggrunden.
Maltbasen for en oud bruin er typisk store mængder
pilsnermalt, hvortil der tilsættes rimelige mængder
karamelmalt for at opbygge den sødelig karakter i øllet.
Typisk anvendes en kontinental humle med lav
alphasyre, der sikrer, at øllet ikke får for megen
humlekarakter. Gærmæssigt anvendes der typisk både
saccharomyces og lactobacillus, der er med til at give
øllet den forventede karakter.
Aroma: Middel til kraftig maltaroma med karakter af
karamel, kiks og brød. Svag syrlig aroma med karakter
af mælkesyre. Svagt til middel niveau af frugtestere
med karakter af tørret frugt og kirsebær. Et svagt
niveau af krydrede fenoler bidrager til kompleksiteten.
Humle bemærkes ikke. Fraværende til svagt niveau af
diacetyl. DMS må ikke forekomme.
Udseende: Kobberfarvet til mørk rødbrun. Medium til
kraftigt skum. Klar til let tåget.
Smag: Svag til middel syrlig eller sur/sød karakter, som
balanceres af karamelagtig maltsødme. Balancen går
overvejende i en sød retning. Indtryk af kirsebær,
appelsin og peber kan bidrage yderligere til
kompleksiteten. Humlesmag og -bitterhed bemærkes
ikke.
Krop: Let til medium krop. Medium karbonering.
Eksempler: Liefmans Goudenband, Liefmans Oud
Bruin, Petrus Oud Bruin.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('956f616e-89e4-5756-a43d-c6633b61fa0b', '58527846-702b-5611-9450-61baa52f156a', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '12F', 'GOSE', '12F. GOSE
OG FG Alk.(vol%) IBU EBC
1036-50 1006-10 4,2-5,3 5-12 5-10
Historisk tysk hvedeøl, der stammer fra området
omkring Goslar. Øllet er kendt ved at have et saltet
præg, der tydeligt adskiller det fra berliner weisse.
Historisk set blev Gose ikke brygget syrlig, men grundet
manglende rendyrkning af gær og fermentering i åbne
kar blev Gose hurtigt syrligt – specielt under transport
til andre byer i Tyskland. Gose skulle drikkes meget
frisk. Den Gose, som vi kender i dag, er meget lig den,
som blev drukket i Leipzig, hvor øllet havde syrnet
under transport fra Goslar. I dag er øllet dog mere
balanceret, da det sjældent er spontangæret.
En gose er typisk brygget på hvede- og pilsnermalt -
ligesom en berliner weisse. Dog anvendes der typisk
korianderfrø og salt i små mængder for at give øllet en
anden karakter end berliner weisse. Det saltede præg
kendes ofte som havsalt eller rent salt (frem for at have
indtryk af mange andre mineraler, som kan forekomme
i meget af det salt, der sælges som gourmetsalt i dag).
Aroma: Svag til middel maltaroma med karakter af
brød. Humle bemærkes ikke. Frugtig syrlig lugt som kan
minde om citrusfrugt. Stenfrugtaroma kan også
forekomme (fx abrikos, fersken, blommer og kirsebær).
Fraværende til svag karakter af koriander.
Udseende: Lys halmgul til lys gylden. Moderat til
kraftigt lyst skum. Svagt til kraftigt tåget.
Smag: Svag til moderat brødagtig maltsmag.
Fraværende til svag bitter ikke-tydelig humlekarakter.
Svagt til moderat præg af frugtestere - specielt
stenfrugt og citrus. Svag til moderat syrlig, hvor syren
balancerer malten. Knap mærkbar til moderat saltsmag.
Syrlig eftersmag.
Krop: Let til medium krop. Kraftig karbonering.
Eksempler: Bayerischer Bahnhof Leipziger Gose,
Haandbryggeriet Drofn Gose, Westbrook Gose, Brekeriet
Beer Whatever Gose, Mohawk Anything Gose.

13. HISTORISKE DANSKE ØL
Kategorien historiske øl er et forsøg på at opretholde
kendskabet til tidligere tiders traditionelle danske øl.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('deb67d97-f085-5bd7-a6cd-a9849d2a285e', 'cf275249-3864-5130-82c1-e0f4ed7d04c5', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '13A', 'SKIBSØL', '13A. SKIBSØL
OG FG Alk.(vol%) IBU EBC
1018-60 1005-24 1,7-4,8 10-50 15-60
En unik traditionel dansk overgæret, normalt
alkoholsvag, mørk øltype med relativ kraftig humlesmag
og brygget på røgmalt. Skibsøl fandtes i flere urtstyrker,
bl.a. marineøl, kahytsøl og vestindisk skibsøl, som pga.
det høje humleindhold kunne holde den lange sørejse til
Vestindien. Skibsøl har været en del af provianten
ombord på de danske skibe og har været et
kærkomment supplement til den daglige diæt ombord.
Traditionelt stammer syrligheden hovedsageligt fra
brettanomyces og mælkesyre. Undertiden har lagringen
bidraget til en mælkesyre-fermentering, som har givet
øllet en syrlig, frisk og tørstslukkende karakter.
Aroma: Fraværende til svag maltaroma. Middel til
kraftig humlearoma. Alle humletyper tillades. Svagt til
kraftig røgaroma. Fraværende til svagt niveau af DMS
og diacetyl.
Udseende: Gylden til mørkebrun. Medium til kraftigt
skum. Klar til let tåget.
Smag: Svag til kraftig røgsmag. Fraværende til kraftig
syrlighed, som kan dominere smagen. Må ikke være
domineret af eddike. Kraftig maltsødme kan balancere
syrligheden i større eller mindre grad. Fraværende til
svag humlesmag med middel efterbitterhed.
Krop: Let til medium krop. Kraftig karbonering.
Eksempler: Refsvindinge skibsøl.', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('d3854301-a4a6-5880-b42c-eab5bc867f3f', 'cf275249-3864-5130-82c1-e0f4ed7d04c5', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '13B', 'HVIDTØL', '13B. HVIDTØL
OG FG Alk.(vol%) IBU EBC
1020-50 1014-20 0,8-4,0 10-50 15-60
En traditionel dansk ølstil der frem til 1930 var den
mest udbredte ølstil i Danmark. Traditionelt hvidtøl kan
både være lyst og mørkt, er alkoholsvagt og har
maltsødme – dog ikke som nutidens sukkersøde nisseøl.
Hvidtøl drikkes friskt allerede en uge efter brygningen.
Hvidtøl blev fremstillet i op til 4 forskellige urtstyrker -
typisk havde prima hvidtøl den kraftigste urtstyrke.
Aroma: Fraværende til svag maltaroma. Svag til middel
humlearoma. Alle humletyper tillades. Fraværende til
svagt niveau af DMS og diacetyl.
Udseende: Gylden til mørkebrun. Kraftigt skum. Klar til
let tåget.
Smag: Medium til kraftig maltsødme. Fraværende til
svag humlesmag med middel efterbitterhed.
Krop: Let til medium krop. Kraftig karbonering.
Eksempler: KB Hvidtøl, Ceres Jule hvidtøl.

14. SPECIALØL
Bemærk, at denne kategori ikke er en kategori, hvor alt
er tilladt, men en kategori, hvor det gælder om at
forny/løfte/komplementere en klassisk stilart ved brug
af tilsætning(er).', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('c7937fe7-c7db-52b9-999d-4aca7035dd9d', 'b9a9ae2d-38b5-5ebe-a820-ae09cb5c32ba', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '14C', 'TRÆLAGRET ØL', '14C. TRÆLAGRET ØL
OG FG Alk.(vol%) IBU EBC
- - - - -', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('8fe4ce4b-6acb-5f29-b50d-172b7cb31095', 'b9a9ae2d-38b5-5ebe-a820-ae09cb5c32ba', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '14A', 'FRUGT-/GRØNTSAGSØL', '14A. FRUGT-/GRØNTSAGSØL
OG FG Alk.(vol%) IBU EBC
- - - - -
En harmonisk forening af frugt/grønt og øl. Den
grundlæggende øl skal følge en klassisk stilart, og i
konkurrencer skal både stilart og tilsætning angives.
Bemærk, at de kommercielle bryggerier - og dermed
eksemplerne - sjældent går efter at ramme en specifik
grundlæggende stilart.
Aroma: Øllet skal følge den grundlæggende stilart. Den
valgte tilsætning skal bemærkes og samtidig være i
harmoni med øllet. Forskellige tilsætninger kan være
mere eller mindre markante i deres karakter.
Udseende: Farve og skum skal følge den
grundlæggende stilart, men den valgte tilsætning kan
afspejles.
Smag: Øllet skal følge den grundlæggende stilart. Den
valgte tilsætning skal bemærkes og samtidig være i
harmoni med øllet. Forskellige tilsætninger kan være
mere eller mindre markante i deres karakter.
Krop: Krop og karbonering skal følge den
grundlæggende stilart.
Eksempler: Wittekerke Rosé (wit med hindbær),
Brasserie de Silly Pink Killer (belgisk blond med pink
grape), Herslev Asparges (weissbier med asparges).
Øl lagret på træfade eller –spåner. Der kan være noter
fra spiritus enten fra tidligere brug af fadet, eller hvis
spånerne har trukket i det. Den grundlæggende øl skal
følge en klassisk stilart og fungere harmonisk med
trækarakteren. I konkurrencer skal den grundlæggende
stilart angives.
Aroma: Øllet skal følge den grundlæggende stilart.
Trælagring skal bemærkes og samtidig være i harmoni
med øllet.
Udseende: Farve og skum skal følge den
grundlæggende stilart.
Smag: Øllet skal følge den grundlæggende stilart.
Trælagring skal bemærkes og samtidig være i harmoni
med øllet.
Krop: Krop og karbonering skal følge den
grundlæggende stilart.
Eksempler: Mikkeller George Barrel Aged (imperial
stout på forskellige træfade), Harviestoun Ola Dubh
(imperial stout på røget whiskyfad).', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('2e2d0da4-618f-5cc6-bd5d-4e7a1efe661c', 'b9a9ae2d-38b5-5ebe-a820-ae09cb5c32ba', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '14D', 'ANDRE RØGØL', '14D. ANDRE RØGØL
OG FG Alk.(vol%) IBU EBC
- - - - -', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('83b95d3f-4afe-5075-b395-cc56d5fa2e94', 'b9a9ae2d-38b5-5ebe-a820-ae09cb5c32ba', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '14B', 'KRYDRET ØL', '14B. KRYDRET ØL
OG FG Alk.(vol%) IBU EBC
- - - - -
En harmonisk forening af krydderier og øl. Den
grundlæggende øl skal følge en klassisk stilart, og i
konkurrencer skal både stilart og tilsætninger angives.
Juleøl, hvor fx appelsinskal indgår sammen med
krydderier, hører til i denne stilart. Bemærk, at de
kommercielle bryggerier - og dermed eksemplerne -
sjældent går efter at ramme en specifik grundlæggende
stilart.
Aroma: Øllet skal følge den grundlæggende stilart. Den
valgte tilsætning skal bemærkes og samtidig være i
harmoni med øllet. Forskellige tilsætninger kan være
mere eller mindre markante i deres karakter.
Udseende: Farve og skum skal følge den
grundlæggende stilart, men den valgte tilsætning kan
afspejles.
Smag: Øllet skal følge den grundlæggende stilart. Den
valgte tilsætning skal bemærkes og samtidig være i
harmoni med øllet. Forskellige tilsætninger kan være
mere eller mindre markante i deres karakter.
Krop: Krop og karbonering skal følge den
grundlæggende stilart.
Eksempler: Herslev Stjernebryg (old ale med
stjerneanis og andre julekrydderier), Grauballe Enebær
Stout (moderne stout med enebær), Skands Esrum
Kloster (old ale med blandede krydderier), Thisted Porse
Guld (helles bock med porse), Hornbeer Viking Chili
Stout (imperial stout med chili).
Øl brygget med røgmalt, og som falder uden for
stilarten klassisk røgøl. En harmonisk forening af røg og
øl. Den grundlæggende øl skal følge en klassisk stilart,
som i konkurrencer skal angives.
Aroma: Øllet skal følge den grundlæggende stilart.
Røgen skal bemærkes og samtidig være i harmoni med
øllet.
Udseende: Farve og skum skal følge den
grundlæggende stilart.
Smag: Øllet skal følge den grundlæggende stilart.
Røgen skal bemærkes og samtidig være i harmoni med
øllet.
Krop: Krop og karbonering skal følge den
grundlæggende stilart.
Eksempler: Thisted Limfjordsporter (baltisk porter),
Schlenkerla Weizen Rauchbier (weissbier) og Ur-Bock
Rauchbier (doppelbock), Jacobsen Porter (porter).

Stilartsdefinitioner 2022 - 1. udgave', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO beer_styles (id, category_id, version_id, style_code, name, notes, og_min, og_max, fg_min, fg_max, abv_min, abv_max, ibu_min, ibu_max, ebc_min, ebc_max, aroma, look, flavor, mouthfeel, examples) VALUES ('a8dc2eb7-49e0-50a7-9188-e367c36e6fad', 'b9a9ae2d-38b5-5ebe-a820-ae09cb5c32ba', '74c41668-bc2a-501c-b8fa-ff1bedc84be1', '14E', 'ANDRE TILSÆTNINGER', '14E. ANDRE TILSÆTNINGER
OG FG Alk.(vol%) IBU EBC
- - - - -
Øl med tilsætninger (fx kaffe, chokolade, honning og
hyldeblomst), der falder uden for frugt, grøntsager,
krydderier, krydderurter, træ og røg - eller som
kombinerer flere typer tilsætninger. Malt, humle og gær
er ikke at betragte som tilsætning. Øllet skal være
domineret af en klassisk stilart, og i konkurrencer skal
både stilart og tilsætning angives. Bemærk, at de
kommercielle bryggerier - og dermed eksemplerne –
sjældent går efter at ramme en specifik grundlæggende
stilart. (Juleøl, hvor fx appelsinskal indgår sammen med
krydderier, hører til i stilarten krydret øl.)
Aroma: Øllet skal følge den grundlæggende stilart. Den
eller de valgte tilsætninger skal bemærkes og samtidig
være i harmoni med øllet. Forskellige tilsætninger kan
være mere eller mindre markante i deres karakter.
Udseende: Farve og skum skal følge den
grundlæggende stilart, men den valgte tilsætning kan
afspejles.
Smag: Øllet skal følge den grundlæggende stilart. Den
eller de valgte tilsætninger skal bemærkes og samtidig
være i harmoni med øllet. Forskellige tilsætninger kan
være mere eller mindre markante i deres karakter.
Krop: Krop og karbonering skal følge den
grundlæggende stilart.
Eksempler: Mikkeller Beer Geek Brunch (imperial stout
med kaffe), Fraoch Heather Ale (engelsk pale ale med
lyng), Youngs Double Chocolate Stout (sweet stout med
chokolade), Svaneke Liquorice Stout (sweet stout med
lakrids).', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO style_version_sources (version_id, source_json, original_file, import_source_json) VALUES ('74c41668-bc2a-501c-b8fa-ff1bedc84be1', '{"label":"2022","categories":[{"number":1,"name":"Lys Lager","styles":[{"code":"1A","name":"MODERNE LYS LAGER","updated":null,"updatedNotes":null,"notes":"1A. MODERNE LYS LAGER\\nAroma: Svag til middel maltaroma af brød og kiks.\\nSvag til middel krydret humlearoma af\\nmellemeuropæiske humletyper. Fraværende til middel\\nniveau af diacetyl. DMS må ikke forekomme.\\nUdseende: Halmgul til gylden. Kraftigt og tykt skum.\\nKlar til let tåget.\\nSmag: Middel til kraftig maltsmag med karakter af brød\\nog kiks. Middel til kraftig humlesmag med karakter af\\ngræs og krydderurter. Høj restsødme balanceres af\\nmiddel til kraftig bitterhed.\\nKrop: Medium krop. Medium karbonering - lavere end\\nde fleste undergærede øltyper.\\nEksempler: Pilsner Urquell, Budweiser Budvar,\\nStaropramen Pilsner, Nørrebro Ceske Böhmer.\\nOG FG Alk.(vol%) IBU EBC","vitals":null,"profile":null,"entryFields":[]},{"code":"1D","name":"TYSK PILSNER","updated":null,"updatedNotes":null,"notes":"1D. TYSK PILSNER\\n1044-56 1008-15 4,5-5,6 35-50 7-15\\nEn lys karakterfuld undergæret øl som kendetegnes ved\\nden rene maltsmag og et markant bidrag fra humlen.\\nHumle anvendes for at tilføje markant frugtagtig og\\nblomsterrig aroma og smag. Det er almindeligt at\\ntilsætte store mængder humle sent i kogningen.\\nTørhumling er almindelig for stilarten. Humlekarakteren\\ni aroma og smag skal være frisk.\\nAroma: Fraværende til svag maltaroma. Middel til\\nkraftig humlearoma. Alle humletyper tillades.\\nFraværende til svagt niveau af DMS og diacetyl.\\nUdseende: Halmgul til gylden. Kraftigt skum. Klar til let\\ntåget.\\nSmag: Svag til middel, lys maltsmag, som ikke må\\ndominere. Middel til kraftig humlesmag og -bitterhed.\\nKrop: Let til medium krop. Kraftig karbonering.\\nEksempler: Jämtland Hell, Victory Prima Pils, Hornbeer\\nDryhop, Svaneke Pilsner.\\nOG FG Alk.(vol%) IBU EBC\\n1045-50 1006-12 4,5-5,3 30-45 5-10","vitals":null,"profile":null,"entryFields":[]},{"code":"1B","name":"INTERNATIONAL LAGER","updated":null,"updatedNotes":null,"notes":"1B. INTERNATIONAL LAGER\\nDen tyske pilsner er en lys og tør pilsnerøl med markant\\nhumlebitterhed og indslag af DMS. Det hårde og\\nsulfatrige vand i Nordtyskland gør, at øllet har en mere\\nkantet og humlebitter profil end de tjekkiske pilsnere.\\nTyske ædelhumler anvendes generelt og giver\\nbitterheden en krydret note.\\nAroma: Fraværende til svag lys maltaroma. Svag til\\nkraftig humlearoma af mellemeuropæiske humletyper.\\nSvagt til kraftigt niveau af DMS. Diacetyl må ikke\\nforekomme.\\nUdseende: Lys halmgul til halmgul. Kraftigt og tykt\\nskum. Klar.\\nSmag: Svag til middel smag af pilsnermalt, som ikke\\nmå dominere. Middel til kraftig krydret humlesmag.\\nMiddel til kraftig humlebitterhed, der kan virke skarp og\\nlet metallisk.\\nKrop: Let til medium krop. Kraftig karbonering.\\nEksempler: Jever, Bitburger, Warsteiner.\\nOG FG Alk.(vol%) IBU EBC\\n1044-51 1010-16 4,5-5,3 20-30 6-12","vitals":null,"profile":null,"entryFields":[]},{"code":"1E","name":"MÜNCHENER HELLES","updated":null,"updatedNotes":null,"notes":"1E. MÜNCHENER HELLES\\nEn industriel og let tilgængelig version af pilsneren.\\nMalten suppleres gerne med store mængder råfrugt\\n(normalt majs eller ris). Øllet skal fremstå rent og\\nelegant. Der skal anvendes mellemeuropæisk humle, og\\nofte bruges kun bitterhumle. Øllet skal gære koldt, dog\\net par grader varmere end normal pilsnergæring.\\nAroma: Svag aroma af lys malt og mellemeuropæisk\\nhumle. Svag til middel niveau af DMS. Diacetyl må ikke\\nforekomme.\\nUdseende: Lys halmgul til gylden. Medium til kraftigt\\nskum. Helt klar.\\nSmag: Fraværende til svag sød maltsmag. Svag\\nhumlesmag og -bitterhed.\\nKrop: Let til medium krop. Kraftig karbonering.\\nEksempler: Carlsberg, Heineken, Grøn Tuborg,\\nBudweiser (amerikansk).","vitals":null,"profile":null,"entryFields":[]},{"code":"1C","name":"TJEKKISK PILSNER","updated":null,"updatedNotes":null,"notes":"1C. TJEKKISK PILSNER\\nOG FG Alk.(vol%) IBU EBC\\n1044-50 1008-12 4,8-5,5 18-25 7-14\\nOG FG Alk.(vol%) IBU EBC\\n1046-52 1012-17 4,1-5,0 35-45 7-15\\nMünchener helles er en blød og maltdomineret lys lager.\\nFarven er inspireret af den tjekkiske/bøhmiske pilsner,\\nmen de andre karakteristika minder om de traditionelle\\nmørke pilsnere med vægt på maltkarakteren og med en\\nmeget diskret humleprofil.\\nAroma: Middel til kraftig maltaroma med karakter af\\nbrød og korn. Svag humlearoma af mellemeuropæiske\\ntyper. Fraværende til svagt niveau af DMS. Diacetyl må\\nikke forekomme.\\nUdseende: Halmgul til gylden. Kraftigt og tykt skum.\\nKlar til let tåget.\\nSmag: Middel til kraftig maltsmag med karakter af brød\\nog korn, men ingen karamel. Svag til middel\\nhumlesmag, af mellemeuropæiske humletyper. Svag\\nhumlebitterhed.\\nKrop: Medium krop. Lav til medium karbonering -\\nlavere end de fleste undergærede øltyper.\\nEksempler: Weltenburger Barock-Hell, Hacker-Pschorr\\nMünchner Hell.\\nTjekkisk pilsner fra små tjekkiske bryggerier er ofte\\nmere humlet og mere diacetylpræget end de industrielt\\nbryggede øl, der typisk er tilgængelige i Danmark. Den\\ntjekkiske pilsner brygges med meget blødt,\\nmineralfattigt vand og er kendetegnet ved stor\\nmaltfylde og restsødme samt brug af Saaz-humle.\\n\\n2. MØRK LAGER\\nMørkt lagerøl er undergæret og brygget på mørke\\nbasismalte, specialmalte og evt. visse typer råfrugt. De\\nførste undergærede øl var alle mørke, fordi man før\\n1830’erne endnu ikke var i stand til at masseproducere\\nlyse malte. Mørke lagerøl er især udbredt i\\nSkandinavien, Tyskland, Østrig, Tjekkiet og USA.","vitals":null,"profile":null,"entryFields":[]}]},{"number":2,"name":"Mørk Lager","styles":[{"code":"2A","name":"MODERNE MØRK LAGER","updated":null,"updatedNotes":null,"notes":"2A. MODERNE MØRK LAGER\\nUdseende: Gylden til kobberfarvet. Medium til kraftigt\\nskum. Klar til let tåget.\\nSmag: Middel til kraftig maltsmag, som er mere let-\\nristet end karamelagtig. Svag, men mærkbar\\nhumlesmag og -bitterhed.\\nKrop: Medium krop. Medium til kraftig karbonering.\\nEksempler: Ayinger Oktober Fest Ur-Märzen,\\nSchwaben Bräu Das Echte Märzen, Späten Oktoberfest\\nUrmärzen.","vitals":null,"profile":null,"entryFields":[]},{"code":"2D","name":"MÜNCHENER DUNKEL","updated":null,"updatedNotes":null,"notes":"2D. MÜNCHENER DUNKEL\\nOG FG Alk.(vol%) IBU EBC\\nOG FG Alk.(vol%) IBU EBC\\n1044-58 1010-16 4,5-6,0 25-40 20-70\\n1052-56 1014-18 4,8-5,5 16-25 35-80\\nEn mørk karakterfuld undergæret øl som kendetegnes\\nved en god balance mellem malt og humle.\\nHumlekarakteren i aroma og smag skal være frisk.\\nAroma: Middel til kraftig maltaroma med karakter af\\nbrødskorpe/karamel/chokolade. Svag til kraftig\\nhumlearoma. Alle humletyper tillades. Fraværende til\\nsvagt niveau af DMS og diacetyl.\\nUdseende: Ravfarvet til mørkebrun. Medium til kraftigt\\nskum. Klar til let tåget.\\nSmag: Middel til kraftig maltkarakter, som kan have\\nkarakter af brødskorpe, kiks, karamel og chokolade.\\nMiddel til kraftig humlesmag, der balanceres af malten.\\nSvag til middel humlebitterhed.\\nKrop: Medium krop. Medium til kraftig karbonering.\\nEksempler: Nørrebro New York Lager, Samuel Adams\\nBoston Lager, Brooklyn Lager.","vitals":null,"profile":null,"entryFields":[]},{"code":"2B","name":"WIENER","updated":null,"updatedNotes":null,"notes":"2B. WIENER\\nOG FG Alk.(vol%) IBU EBC\\n1048-56 1010-16 4,8-5,6 18-30 16-30\\nDen traditionsrige øltype fra München er en mørkere og\\nmere maltdomineret øl. En Münchener dunkel skal være\\nmørk maltet med ristede, men ikke brændte noter. En\\ngod Münchener er fyldig, maltet og blød, mens en knap\\nså god er sød og vammel.\\nAroma: Middel til kraftig maltaroma med karakter af\\nbrød samt noter af chokolade og ristet malt. Svag\\naroma af ugæret urt. Svag humlearoma af\\nmellemeuropæiske typer. Fraværende til svagt niveau af\\nDMS og diacetyl.\\nUdseende: Mørk kobberfarvet til mørk rødbrun.\\nMedium til kraftigt skum. Klar til let tåget.\\nSmag: Middel til kraftig, blød og fyldig maltsmag med\\nkarakter af brød, karamel og chokolade fra Münchener\\nmalt. Svag, men mærkbar humlesmag og -bitterhed\\ngiver balance i øllet.\\nKrop: Medium krop. Medium til kraftig karbonering.\\nEksempler: Ayinger Altbairisch Dunkel, König Ludwig\\nDunkel, Hacker-Pschorr Münchner Dunkel, Paulaner\\nOriginal Münchner Dunkel, Weltenburger Kloster Barock\\nDunkel.","vitals":null,"profile":null,"entryFields":[]},{"code":"2E","name":"MØRK TJEKKISK LAGER","updated":null,"updatedNotes":null,"notes":"2E. MØRK TJEKKISK LAGER\\nWienerøl er en velbalanceret mørk lager. Farven\\nkommer fra wiener- og münchenermalt.\\nAroma: Middel til kraftig maltaroma med karakter af\\nbrød og karamel. Fraværende til svag humlearoma fra\\nmellemeuropæiske humletyper. Fraværende til svagt\\nniveau af DMS. Diacetyl må ikke forekomme.\\nUdseende: Ravfarvet til kobberfarvet. Medium til\\nkraftigt skum. Klar til let tåget.\\nSmag: Middel til kraftig maltsmag med karakter af brød\\nog karamel. Let ristede noter kan forekomme. Svag til\\nmiddel humlesmag og -bitterhed.\\nKrop: Let til medium krop. Medium til kraftig\\nkarbonering.\\nEksempler: Negra Modelo, Fur Vulcano Classic, Royal\\nØkologisk Classic.","vitals":null,"profile":null,"entryFields":[]},{"code":"2C","name":"MÄRZEN","updated":null,"updatedNotes":null,"notes":"2C. MÄRZEN\\nOG FG Alk.(vol%) IBU EBC\\n1044-52 1012-16 3,9-4,8 22-30 40-90\\nOG FG Alk.(vol%) IBU EBC\\nMørk tjekkisk lager er ofte sød som urt, men mere\\nbalancerede eksempler forekommer også.\\nAroma: Middel til kraftig maltaroma med karakter af\\ntoffee, karamel, mælkechokolade og ugæret urt.\\nFraværende til svag humlearoma af mellemeuropæiske\\ntyper. Svag til kraftigt niveau af diacetyl. DMS må ikke\\nforekomme.\\nUdseende: Mørk kobberfarvet til rødsort. Medium til\\nkraftigt skum. Klar til let tåget.\\nSmag: Middel til kraftig sød maltsmag med karakter af\\nkaramel og mælkechokolade. Svag til middel ristet\\nmaltkarakter, som kan bidrage med bitterhed.\\nFraværende til svag humlesmag og humlebitterhed.\\nKrop: Medium krop. Medium karbonering.\\nEksempler: Kozel Dark, Bohemia Regent Dark, 1795\\nDark, B.B. Dark.\\n1052-60 1012-20 5,2-6,2 22-28 11-35\\nDenne stilart har ikke meget at gøre med de\\nmoderne, industrielle oktoberfestøl, som i dag minder\\nmere om en standard lys lagerøl. Märzen er en udvikling\\naf wienerøllet med en lidt højere urtstyrke, som gør den\\nlængere holdbar. Det vigtigste kendetegn er\\nmaltkarakteren, som skal dominere, men balanceres af\\nhumlen.\\nAroma: Middel til kraftig maltaroma med karakter af\\nbrød, kiks og karamel. Svag til middel humlearoma med\\nkarakter af mellemeuropæiske humletyper. Fraværende\\ntil svagt niveau af DMS. Diacetyl må ikke forekomme.\\n\\nStilartsdefinitioner 2022 - 1. udgave","vitals":null,"profile":null,"entryFields":[]},{"code":"2F","name":"SCHWARZBIER","updated":null,"updatedNotes":null,"notes":"2F. SCHWARZBIER\\nOG FG Alk.(vol%) IBU EBC\\n1044-52 1008-12 4,6-5,5 22-30 50-90\\nSchwarzbier er en undergæret øl med ristet karakter.\\nTraditionelt blev Schwartzbier brygget i områder, hvor\\nvandet var hårdt. Kan betegnes som en sort pilsner.\\nAroma: Svag til middel ristet maltaroma. Svag til\\nmiddel humlearoma, der stammer fra\\nmellemeuropæiske humletyper. Humlen kan være\\ndominerende i forhold til malten. Fraværende til middel\\nniveau af DMS. Fraværende til svagt niveau af diacetyl.\\nUdseende: Rødbrun til rødsort. Medium til kraftigt\\nskum. Klar til let tåget.\\nSmag: Svag til kraftig ristet maltsmag med svag til\\nmiddel sødme. Svag til middel humlesmag og -\\nbitterhed.\\nKrop: Let til medium krop. Medium til kraftig\\nkarbonering.\\nEksempler: Köstritzer Schwarzbier, Kulmbacher\\nMönchshof Schwarzbier, Krusovice Cerne (dark),\\nKaiserdom Dark.","vitals":null,"profile":null,"entryFields":[]},{"code":"2G","name":"KLASSISK RØGØL","updated":null,"updatedNotes":null,"notes":"2G. KLASSISK RØGØL\\nOG FG Alk.(vol%) IBU EBC\\n1048-58 1012-16 4,5-6,0 20-30 20-75\\nEn historisk specialitet i byen Bamberg i Tyskland. En\\nMärzen med tydelig røget karakter i både smag og\\nduft fra tysk røgmalt. Røgmaltens karakter varierer\\nefter malteri. Nogle bryggerier producerer deres egen\\nrøgmalt (rauchmalz).\\nAroma: Svag til kraftig røget maltaroma med karakter\\naf bacon og røget skinke. Humlearoma bemærkes ikke.\\nDMS og diacetyl må ikke forekomme.\\nUdseende: Ravfarvet til mørk rødbrun. Medium til\\nkraftigt skum. Klar til let tåget.\\nSmag: Middel til kraftig maltsmag med karakter af\\nbrød, kiks og karamel. Svag til kraftig røgsmag. Svag til\\nmiddel bitterhed, men humlen bemærkes ikke i smagen.\\nKrop: Medium krop. Medium til kraftig karbonering.\\nEksempler: Aecht Schlenkerla Rauchbier Märzen,\\nSpezial Rauchbier Märzen, Hummel-Bräu Räucherla\\nMärzen, Krenkerup Rauchbier.\\n\\n3. BOCK\\nBock har sin oprindelse fra det Nordlige Tyskland\\nEinbeck i Niedersachsen, men forbindes med Bayern,\\nhvor den er blevet brygget siden 1600-tallet.\\nTraditionelt er bockøl brune med en overvejende ren\\nmaltkarakter og balance mellem maltsødme og ristede\\nnoter. Bitterheden er diskret. I nyere tid er lys bockøl\\nkommet til - ofte som et sæsonbestemt produkt, fx om\\nforåret i form af Maibock. De lyse bockøl er også\\ndomineret af en blød maltprofil, men er normalt gæret\\nlængere ned end de traditionelle bockøl, hvilket betyder,\\nat bitterheden er tydeligere. Traditionelt er øl i denne\\nkategori brygget ved anvendelse af dekoktionsmæsk-\\nning. Øllet fermenteres koldt og lagres i lang tid.","vitals":null,"profile":null,"entryFields":[]}]},{"number":3,"name":"Bock","styles":[{"code":"3C","name":"DOPPELBOCK","updated":null,"updatedNotes":null,"notes":"3C. DOPPELBOCK\\nOG FG Alk.(vol%) IBU EBC\\n1074-80 1020-28 6,5-7,8 17-27 35-95","vitals":null,"profile":null,"entryFields":[]},{"code":"3A","name":"HELLES BOCK/MAIBOCK","updated":null,"updatedNotes":null,"notes":"3A. HELLES BOCK/MAIBOCK\\nOG FG Alk.(vol%) IBU EBC\\n1066-70 1012-20 6,3-7,5 20-35 11-20\\nEn ret ny øl i forhold til andre medlemmer af bock-\\nfamilien. En relativ lys, stærk og maltdomineret lagerøl\\nmed en behagelig afrundet afslutning, der gør øllet let\\ndrikkeligt. Helles Bock/Maibock er typisk brygget til fest,\\nforår og sommer. Humlekarakteren er generelt mere\\nfremtrædende end i andre bocks. Servering af Maibock\\ner specifikt forbundet med foråret og maj måned.\\nAroma: Svag til middel maltaroma af pilsnermalt,\\neventuelt med yderligere karakter af brødskorpe og\\nristet brød. Fraværende til middel humlearoma fra\\nmellemeuropæiske humler. Fraværende til svagt niveau\\naf frugtestere, alkohol og DMS. Diacetyl må ikke\\nforekomme.\\nUdseende: Gylden til lys ravfarvet. Medium til kraftigt\\nskum. Klar.\\nSmag: Middel til kraftig sød maltsmag. Middel til kraftig\\nbitterhed, men kun svag til middel humlesmag.\\nKrop: Medium til fyldig krop. Medium til kraftig\\nkarbonering.\\nEksempler: Ayinger Maibock, Einbecker Ur-Bock Hell,\\nEinbecker Mai-Ur-Bock, Andechser Bergbock Hell.","vitals":null,"profile":null,"entryFields":[]},{"code":"3B","name":"BOCK","updated":null,"updatedNotes":null,"notes":"3B. BOCK\\nEn Bayersk øltype, som oprinder fra Paulaner-munkene\\ni München. En stærkere udgave af bock, der er vinøs og\\nkraftig. For munkene var doppelbock et flydende brød\\nog gav under de længere fasteperioder - bl.a. i\\nforbindelse med påsken - munkene vigtig næring.\\nMunkene fik i 1780 tilladelse til at sælge øllet til\\nbefolkningen som kaldte det doppelbock, men munkene\\nnavngav det navnet Salvator – et navn, der stadig\\nhænger fast, og som anvendes kommercielt for\\ndoppelbock.\\nAroma: Kraftig til meget kraftig maltaroma med\\nkarakter af brød og karamel. Chokoladenoter kan\\nforekomme i mørkere udgaver, men aldrig ristet\\nkarakter. En kombination af frugtestere, lagring og\\nalkohol kan give en vinøs karakter af tørret frugt.\\nHumlearoma må ikke bemærkes. DMS og diacetyl må\\nikke forekomme.\\nUdseende: Mørk kobberfarvet til rødsort. Svagt til\\nkraftigt skum. Klar.\\nSmag: Kraftig til meget kraftig sød, vinøs og brødagtig\\nmaltsmag med noter at tørret frugt og chokolade. Øllet\\ner sødt, men må ikke være vammelt. Varmende alkohol.\\nSvag humlesmag og -bitterhed. Bitterhed fra ristet malt\\nmå ikke bemærkes.\\nKrop: Fyldig krop. Medium karbonering.\\nEksempler: Andechser Doppelbock Dunkel,\\nWeltenburger Asam Bock, Ayinger Celebrator,\\nWeiheinstephaner Korbinian, Paulaner Salvator, Fur\\nBock.","vitals":null,"profile":null,"entryFields":[]},{"code":"3D","name":"EISBOCK","updated":null,"updatedNotes":null,"notes":"3D. EISBOCK\\nOG FG Alk (vol%) IBU EBC\\n- - 8,5 - 13 25-50 30-70\\nOG FG Alk.(vol%) IBU EBC\\n1066-74 1018-24 6,3-7,0 20-30 30-60\\nDen klassiske bock har sin oprindelse i Hansestaden\\nEinbeck, men brygmestrene i Bayern tog den til sig, og i\\nfolkemunde blev den til Bock. Bock betyder buk på tysk,\\nog derfor prydes mange kommercielle eksempler af en\\nbuk på etiketten. Bock er en mørk og fyldig øl, der er\\nhelt domineret af malt uden at være sød.\\nAroma: Middel til meget kraftig maltaroma med\\nkarakter af brødskorpe og kiks. Fraværende til svag\\nhumlearoma. Fraværende til svagt niveau af frugtestere\\nog alkohol, som kan have karakter af tørret frugt. DMS\\nog diacetyl må ikke forekomme.\\nUdseende: Kobberfarvet til rødbrun. Medium til kraftigt\\nskum. Klar.\\nSmag: Middel til kraftig sød og maltet smag med\\ntydelige indslag af alkohol. Sødmen balanceres af\\nhumlebitterhed, men humlen bemærkes ikke i smagen.\\nSvagt niveau af frugtestere.\\nKrop: Medium til fyldig krop. Medium til kraftig\\nkarbonering.\\nEksempler: Einbecker Ur-Bock Dunkel.\\nEn specialitet fra Kulmbach i Bayern. En ekstra stærk\\nbock/doppelbock, hvis karakter koncentreres og\\nforstærkes ved at den fryses, og isen fjernes fra øllet.\\nDomineres af en vinøs karakter af alkohol.\\nAroma: Kraftig til meget kraftig maltaroma med\\nkarakter af brød og karamel. Humlearoma må ikke\\nbemærkes. Middel til kraftig aroma af alkohol med\\nvinøse noter af tørret frugt. DMS og diacetyl må ikke\\nforekomme.\\nUdseende: Kobberfarvet til mørk rødbrun. Fraværende\\ntil medium skum. Klar.\\nSmag: Kraftig til meget kraftig sød maltsmag. Øllet er\\nsødt, men må ikke være vammelt. Varmende alkohol.\\nSvag humlebitterhed uden smag af humle.\\nKrop: Fyldig krop. Lav karbonering.\\nEksempler: Kulmbacher EKU 28, Kulmbacher Eisbock.\\n\\nStilartsdefinitioner 2022 - 1. udgave","vitals":null,"profile":null,"entryFields":[]},{"code":"3E","name":"WEIZENBOCK","updated":null,"updatedNotes":null,"notes":"3E. WEIZENBOCK\\nOG FG Alk.(vol%) IBU EBC\\n1064-90 1015-22 6,5-8,5 15-30 26-90\\nEn stærk og overgæret øl, der kombinerer\\nbock/doppelbock og weissbier. Karakteren af sydtysk\\nhvedeølsgær er tydelig. Aventinus er den ældste\\nWeitzenbock og er brygget siden 1907 på Schneider\\nWeisse Brauhaus i München.\\nAroma: Middel til kraftig maltaroma med karakter af\\nbrød, kiks, karamel og chokolade. Svag til kraftig\\nkarakter af banan og nellike. Humlearoma må ikke\\nbemærkes. DMS og diacetyl må ikke forekomme.\\nUdseende: Kobberfarvet til brunsort. Medium til\\nkraftigt skum. Let til kraftigt tåget.\\nSmag: Middel til kraftig sød maltsmag. Let ristede noter\\nkan forekomme. Svag til kraftig karakter af banan og\\nnellike. Humlesmag og -bitterhed bemærkes ikke.\\nVarmende alkohol bemærkes, men må ikke virke\\nsprittet.\\nKrop: Medium til fyldig krop. Medium til kraftig\\nkarbonering.\\nEksempler: Schneider Aventinus, Erdinger Pikantus,\\nIndslev Hvede Bock.\\n\\n4. LYS ALE\\nLys Ale er overgæret og brygget på lyse malte og evt.\\nlyse typer råfrugt. De mest humlede lyse ales kaldes\\nIPA’er og har deres egen kategori.","vitals":null,"profile":null,"entryFields":[]}]},{"number":4,"name":"Lys Ale","styles":[{"code":"4A","name":"ENGELSK ORDINARY BITTER","updated":null,"updatedNotes":null,"notes":"4A. ENGELSK ORDINARY BITTER\\nOG FG Alk.(vol%) IBU EBC\\n1033-39 1006-12 3,0-3,9 20-40 15-30\\nUdseende: Kobberfarvet til mørk kobberfarvet. Svagt\\ntil kraftigt skum. Klar til let tåget.\\nSmag: Svag til middel maltsmag med karakter af\\ntoffee, karamel og lyst brød. Nogen restsødme kan\\nforekomme. Middel til kraftig humlesmag og -bitterhed.\\nKrop: Medium til fyldig krop. Lav karbonering.\\nEksempler: Fullers ESB, Morland Old Speckled Hen,\\nShepherd Neame Bishops Finger, Greene King Abbot\\nAle.","vitals":null,"profile":null,"entryFields":[]},{"code":"4D","name":"ENGELSK GOLDEN ALE","updated":null,"updatedNotes":null,"notes":"4D. ENGELSK GOLDEN ALE\\nDen mildeste af de lyse engelske ales. Kendetegnet ved\\nbalance mellem malt, engelsk humle og frugtestere. De\\ntre typer Engelsk Bitter har de fleste karaktertræk til\\nfælles bortset fra styrken. Derfor vil et stilartseksempel i\\nden ene type også give et godt indtryk af, hvordan de to\\nandre typer smager.\\nAroma: Svag til middel maltaroma med karakter af\\ntoffee, karamel, kiks og lyst brød. Svag til middel\\nengelsk humlearoma, der kan beskrives som græs,\\nblomster og harpiks/fyrrenåle. Svag til middel niveau af\\nfrugtestere. Fraværende til svagt niveau af diacetyl.\\nDMS må ikke forekomme.\\nUdseende: Lys ravfarvet til kobberfarvet. Svagt til\\nkraftigt skum. Klar til let tåget.\\nSmag: Svag til middel maltsmag med karakter af\\ntoffee, karamel, kiks og lyst brød. Middel til kraftig\\nhumlesmag og -bitterhed.\\nKrop: Let til medium krop. Lav karbonering.\\nEksempler: Fullers Chiswick Bitter, Cains IPA, Jennings\\nLakeland Bitter.\\nOG FG Alk.(vol%) IBU EBC\\n1040-50 1008-16 3,8-5,0 20-40 5-15\\nUdviklet som et alternativ til pilsnerøl. Skal være let og\\nforfriskende. Brygges typisk på pilsner-/pale ale malt,\\nevt. lidt hvedemalt og med rigelige mængder aroma-\\nhumler.\\nAroma: Svag til middel maltaroma typisk med karakter\\naf lyst brød. Middel til kraftig humlearoma med karakter\\naf engelske eller amerikanske typer. Fraværende til\\nsvagt niveau af frugtestere. DMS og diacetyl må ikke\\nforekomme.\\nUdseende: Lys halmgul til gylden. Svagt til kraftigt\\nskum. Klar til let tåget.\\nSmag: Svag til middel lys maltsmag. Middel til kraftig\\nhumlesmag og -bitterhed. Restsødmen kan være\\ntydelig, men i balance med humlen.\\nKrop: Let til medium krop. Lav til medium karbonering.\\nEksempler: Badger Golden Champion, Williams\\nBrothers Gold, Brewdog Trashy Blonde, Crouch Vale\\nAmarillo.","vitals":null,"profile":null,"entryFields":[]},{"code":"4B","name":"ENGELSK BEST BITTER","updated":null,"updatedNotes":null,"notes":"4B. ENGELSK BEST BITTER","vitals":null,"profile":null,"entryFields":[]},{"code":"4E","name":"AMERIKANSK PALE ALE","updated":null,"updatedNotes":null,"notes":"4E. AMERIKANSK PALE ALE\\nOG FG Alk.(vol%) IBU EBC\\n1040-46 1006-12 4,0-4,8 20-40 25-35\\nOG FG Alk.(vol%) IBU EBC\\nDen mellemste af de lyse engelske ales. Kendetegnet\\nved balance mellem malt, engelsk humle og frugtestere.\\nAroma: Svag til middel maltaroma med karakter af\\ntoffee, karamel, kiks og lyst brød. Svag til middel\\nengelsk humlearoma, der kan beskrives som græs,\\nblomster og harpiks/fyrrenåle. Svag til middel niveau af\\nfrugtestere. Fraværende til svagt niveau af diacetyl.\\nDMS må ikke forekomme.\\nUdseende: Kobberfarvet. Svagt til kraftigt skum. Klar\\ntil let tåget.\\nSmag: Svag til middel maltsmag, med karakter af\\ntoffee, karamel, kiks og lyst brød. Middel til kraftig\\nhumlesmag og -bitterhed.\\nKrop: Medium krop. Lav karbonering.\\nEksempler: Fullers London Pride, Shepherd Neame\\nSpitfire, Greene King Ruddles County Bitter.\\n1044-56 1008-16 4,4-5,9 20-40 12-28\\nEn efterhånden klassisk amerikansk øltype, som er en\\nmere humlet udgave af engelske pale ales. Typisk med\\nmarkant duft og smag fra de amerikanske humletyper.\\nAroma: Fraværende til svag maltaroma med karakter\\naf brød og karamel. Middel til kraftig humlearoma fra\\namerikansk humle, som kan have karakter af citrus\\n(appelsin og grapefrugt), harpiks/fyrrenåle, fersken og\\ntropisk frugt. DMS og diacetyl må ikke forekomme.\\nUdseende: Gylden til kobberfarvet. Medium til kraftigt\\nskum. Klar til let tåget.\\nSmag: Svag maltsmag af brød og karamel. Middel til\\nkraftig humlesmag, som kan have karakter af citrus\\n(appelsin og grapefrugt), harpiks/fyrrenåle og fersken.\\nMiddel humlebitterhed.\\nKrop: Medium krop. Medium til kraftig karbonering.\\nEksempler: Sierra Nevada Pale Ale, Anchor Liberty Ale,\\nAmager Christianhavn Pale Ale, Beer Here Lupulus.","vitals":null,"profile":null,"entryFields":[]},{"code":"4C","name":"ENGELSK STRONG BITTER/ENGELSK PALE ALE","updated":null,"updatedNotes":null,"notes":"4C. ENGELSK STRONG BITTER/ENGELSK PALE ALE\\nOG FG Alk.(vol%) IBU EBC\\n1046-60 1010-16 4,8-6,0 25-45 25-40\\nPale ale er typisk etikettenavn for en flasket udgave af\\nden stærkeste engelske bitter. Kendetegnet ved balance\\nmellem malt, engelsk humle og frugtestere.\\nAroma: Svag til middel maltaroma med karakter af\\ntoffee, karamel, kiks og lyst brød. Svag til middel\\nengelsk humlearoma, der kan beskrives som græs,\\nblomster og harpiks/fyrrenåle. Svagt til middel niveau af\\nfrugtestere. Fraværende til svagt niveau af diacetyl.\\nDMS må ikke forekomme.\\n\\nStilartsdefinitioner 2022 - 1. udgave","vitals":null,"profile":null,"entryFields":[]},{"code":"4F","name":"CALIFORNIA COMMON/STEAM BEER","updated":null,"updatedNotes":null,"notes":"4F. CALIFORNIA COMMON/STEAM BEER\\nOG FG Alk.(vol%) IBU EBC\\n1044-55 1011-14 4,0-5,5 30-40 16-30\\nEn øltype, der er opstået på den amerikansk vestkyst,\\nog som oprindelig er brygget som steam beer under\\nguldfeberen. Øltypen blev udviklet, da man ikke kunne\\ngære ved lagertemperatur i den californiske varme.\\nØllet gæres med en pilsnergær, som er nøje udvalgt til\\nat gære relativt rent øl ved varmere temperaturer.\\nAnchor Brewing relancerede stilen i 1970''erne.\\nAroma: Svag til middel maltaroma med karakter af\\nkaramel og brødskorpe. Svag til middel humlearoma af\\nmellemeuropæiske typer. Svagt niveau af frugtestere,\\nder kan beskrives som røde æbler og blommer. Svag\\nsvovlagtig aroma fra gæringen med lagergær. DMS og\\ndiacetyl må ikke forekomme.\\nUdseende: Ravfarvet til kobberfarvet. Medium til\\nkraftigt skum. Klar til let tåget.\\nSmag: Middel maltsmag med karakter af karamel og\\nbrødskorpe. Middel mellemeuropæisk humlesmag og -\\nbitterhed, som er i balance med malten. Eftersmagen\\ndomineres af humle.\\nKrop: Medium krop. Medium til kraftig karbonering.\\nEksempler: Anchor Steam Beer.","vitals":null,"profile":null,"entryFields":[]},{"code":"4G","name":"KÖLSCH","updated":null,"updatedNotes":null,"notes":"4G. KÖLSCH\\nOG FG Alk.(vol%) IBU EBC\\n1042-46 1006-10 4,8-5,1 20-30 4-14\\nKölsch er overgæret og lagret ved lav temperatur. En\\ntør og forfriskende øl, hvor malt, humle og frugtestere\\ner i elegant balance.\\nAroma: Svag brødagtig maltaroma. Fraværende til svag\\nhumlearoma af mellemeuropæiske typer. Svagt niveau\\naf vinøse frugtestere. Svage peberagtige krydrede noter\\nkan forekomme. Fraværende til svagt niveau af DMS.\\nDiacetyl må ikke forekomme.\\nUdseende: Lys halmgul til gylden. Medium til kraftigt\\nskum. Klar til let tåget.\\nSmag: Fraværende til svag brødagtig maltsmag.\\nFraværende til svag humlesmag med en svag til middel\\nbitterhed.\\nKrop: Let krop. Medium til kraftig karbonering.\\nEksempler: Gaffel Kölsch, Dom Kölsch, Früh Kölsch,\\nGilden Kölsch, Sion Kölsch, Reissdorf Kölsch.\\n\\n5. MØRK ALE\\nMørk ale er overgæret og ofte brygget med\\nkaramelmalt. Andre mørke malttyper kan også indgå.\\nMørk ale kan fremstå med et frugtigt indtryk fra gæren,\\nisær i de engelske øltyper. Maltsmagen skal være rund\\nog præget af let sødme, men i alle stilarter balanceres\\nsødmen af bitterhed. Humlekarakteren varierer mellem\\nstilarterne, hvor den amerikanske brown ale har tydeligt\\nindslag af humlearoma, mens de skotske øltyper er helt\\nuden humlearoma.","vitals":null,"profile":null,"entryFields":[]}]},{"number":5,"name":"Mørk Ale","styles":[{"code":"5C","name":"ENGELSK DARK MILD","updated":null,"updatedNotes":null,"notes":"5C. ENGELSK DARK MILD\\nOG FG Alk.(vol%) IBU EBC\\n<1040 1006-10 3,0-4,0 10-24 35-80","vitals":null,"profile":null,"entryFields":[]},{"code":"5A","name":"ENGELSK BROWN ALE","updated":null,"updatedNotes":null,"notes":"5A. ENGELSK BROWN ALE\\nOG FG Alk.(vol%) IBU EBC\\n1040-50 1008-14 4,1-5,2 15-25 35-50\\nEngelsk brown ale er en maltpræget øl med tydelig\\nkaramelsmag. Øllet må dog ikke være for sødt.\\nMaltsmagen opnås med tilsætning af karamelmalt og\\nved brug af engelske basismalttyper. Humlen er især\\nengelske typer, og den må ikke dominere øllet.\\nAroma: Middel til kraftig maltaroma med karakter af\\nkaramel og toffee. Fraværende til svag humlearoma.\\nSvagt til middel niveau af frugtestere. Fraværende til\\nsvagt niveau af diacetyl. DMS må ikke forekomme.\\nUdseende: Mørk kobberfarvet til rødbrun. Medium til\\nkraftigt skum. Klar til let tåget.\\nSmag: Middel til kraftig maltsmag med karakter af\\nkaramel og toffee. En svag note af ristet brød kan\\nforekomme. Svag til middel bitterhed, men humlesmag\\nbemærkes ikke.\\nKrop: Let til medium krop. Medium karbonering.\\nEksempler: Newcastle Brown Ale, Wychwood\\nHobgoblin, Samuel Smith’s Nut Brown Ale, Ørbæk\\nBrown Ale.\\nEngelsk dark mild er en let og maltfokuseret øl, der\\noftest kun er tilgængelig på fad, da holdbarheden er\\nmeget kort. Øllet et let drikkeligt, men med tydelig\\nmaltkrop på trods af den lave alkoholprocent. Malten er\\nisær engelske basismalte og karamelmalte. Humlen er\\nengelske typer, og den må ikke dominere øllet.\\nAroma: Svag til middel maltaroma, der kan have\\nkarakter af karamel, toffee, kiks, lys chokolade og ristet\\nbrød. Svagt til middel niveau af frugtestere, der kan\\nhave karakter af blommer og rosiner. Fraværende til\\nsvag engelsk humlearoma. Fraværende til svagt niveau\\naf diacetyl. DMS må ikke forekomme.\\nUdseende: Kobberfarvet til mørkebrun. Svagt til\\nkraftigt skum. Klar til let tåget.\\nSmag: Svag til middel maltsmag, der kan have karakter\\naf karamel, toffee, kiks, chokolade, lakrids, mørk sirup\\nog ristet malt. Middel til kraftig maltsødme. Svagt til\\nmiddel niveau af frugtestere, der kan have karakter af\\nblommer og rosiner. Svag bitterhed, men humlesmag\\nbemærkes ikke.\\nKrop: Let til medium krop. Lav karbonering.\\nEksempler: Brains Dark Mild, St. Peters Mild, Cains\\nDark Mild, JW Lees Brewers Dark.","vitals":null,"profile":null,"entryFields":[]},{"code":"5D","name":"ALTBIER","updated":null,"updatedNotes":null,"notes":"5D. ALTBIER\\nOG FG Alk.(vol%) IBU EBC\\n1046-52 1009-14 4,5-5,2 25-50 25-40","vitals":null,"profile":null,"entryFields":[]},{"code":"5B","name":"AMERIKANSK BROWN ALE","updated":null,"updatedNotes":null,"notes":"5B. AMERIKANSK BROWN ALE\\nOG FG Alk.(vol%) IBU EBC\\n1040-60 1010-17 5,0-6,0 25-60 40-60\\nMørkere og kraftigere end engelsk brown ale med\\nkarakter af amerikanske humletyper. Maltsmagen opnås\\nved brug af karamelmalte og af og til også små\\nmængder af ristede malttyper. Humlen må ikke\\ndominere, men skal balancere malten.\\nAroma: Middel til kraftig maltaroma med karakter af\\nchokolade og karamel. Svag til middel humlearoma af\\namerikanske typer. Fraværende til svagt niveau af\\nfrugtestere. DMS og diacetyl må ikke forekomme.\\nUdseende: Mørk kobberfarvet til rødbrun. Medium til\\nkraftigt skum. Klar til let tåget.\\nSmag: Middel til kraftig maltsmag med karakter af\\nchokolade, ristet brød og karamel. Svag til middel\\nhumlesmag og -bitterhed. Let ristet eftersmag kan\\nforekomme, men øllet må ikke blive porter-/stoutagtig.\\nKrop: Let til medium krop. Medium til kraftig\\nkarbonering.\\nEksempler: Brooklyn Brown Ale, Jacobsen Brown Ale,\\nMikkeller Brown.\\nAltbier er en overgæret, koldt lagret og traditionel tysk\\nøltype fra Düsseldorf og omegn. Malten er oftest tyske\\nbasismalte, især pilsnermalt og münchnermalt. Der kan\\nvære små tilsætninger af karamelmalte eller ristede\\nmalte, men de må ikke dominere øllet. Humlen er\\ntraditionelt spalt-humle, men andre kontinentale\\nhumletyper kan også anvendes.\\nAroma: Svag til middel maltaroma med karakter af\\nbrød, karamel og evt. lys chokolade. Svag til middel\\nmellemeuropæisk humlearoma. Fraværende til svagt\\nniveau af frugtestere. DMS og diacetyl må ikke\\nforekomme.\\nUdseende: Kobberfarvet til mørk kobberfarvet. Medium\\ntil kraftigt skum. Klar til let tåget.\\nSmag: Middel til kraftig maltsmag med karakter af\\nbrød, karamel og evt. lys chokolade. Middel humlesmag\\nog -bitterhed.\\nKrop: Medium krop. Medium til kraftig karbonering.\\nEksempler: Diebels Alt, Uerige Alt, Schlösser Alt.\\n\\nStilartsdefinitioner 2022 - 1. udgave","vitals":null,"profile":null,"entryFields":[]},{"code":"5E","name":"SKOTSK ALE","updated":null,"updatedNotes":null,"notes":"5E. SKOTSK ALE","vitals":null,"profile":null,"entryFields":[]},{"code":"5G","name":"OLD ALE","updated":null,"updatedNotes":null,"notes":"5G. OLD ALE\\nOG FG Alk.(vol%) IBU EBC\\nOG FG Alk.(vol%) IBU EBC\\n1042-55 1012-18 3,8-5,2 9-25 16-60\\n1060-80 1008-20 5,6-8,0 30-50 20-45\\nDen skotske ale er ifølge traditionen mere maltet og\\nmindre humlet end den engelske bitter. Malten kan\\nvariere fra sødlig og karamelagtig til mere tør. Malten er\\nofte karamelmalt, men traditionelt bruges der også\\nristet byg og lang kogetid til at opnå den mørkere\\nmaltsmag.\\nAroma: Svag til middel maltaroma med karakter af\\nkiks/brød/karamel. Fraværende til svag humlearoma af\\nengelske humletyper. Fraværende til svagt niveau af\\nfrugtestere og diacetyl. DMS må ikke forekomme.\\nUdseende: Ravfarvet til brun. Svagt til kraftigt skum.\\nKlar til let tåget.\\nSmag: Svag til middel maltsmag og maltsødme med\\nkarakter af kiks/brød/karamel. Svag humlebitterhed. En\\nsvag ristet karakter kan bidrage til en tør afslutning.\\nKrop: Let til medium krop. Lav til medium karbonering.\\nEksempler: Belhaven St. Andrews Ale, Belhaven\\nScottish Ale.\\nEn sød og maltdomineret øl i området mellem engelsk\\nstrong bitter og barley wine. Malten er oftest engelske\\nbasismalte og karamelmalte. Old ale er traditionelt\\nlagret (deraf navnet), så øllet kan indeholde en svag\\noxideret note, men den må ikke være fremtrædende.\\nAroma: Kraftig maltaroma med karakter af kiks og\\nkaramel. Fraværende til svag humlearoma af engelske\\ntyper. Middel til kraftigt niveau af frugtestere, herunder\\net vinøst præg af tørret frugt. Fraværende til svagt\\nniveau af alkohol. DMS og diacetyl må ikke forekomme.\\nUdseende: Ravfarvet til mørk kobberfarvet. Svagt til\\nkraftigt skum. Klar til let tåget.\\nSmag: Kraftig maltsmag med karakter af kiks og\\nkaramel. Noter af ristet malt og chokolade kan\\nforekomme. Svag til kraftig maltsødme. Svag til middel\\nhumlesmag og -bitterhed. Svagt til middel niveau af\\ntørret frugt og vinøs alkohol.\\nKrop: Medium til fyldig krop. Lav karbonering.\\nEksempler: Theakston Old Peculier, Fullers 1845.","vitals":null,"profile":null,"entryFields":[]},{"code":"5F","name":"SKOTSK STÆRK ALE/WEE HEAVY","updated":null,"updatedNotes":null,"notes":"5F. SKOTSK STÆRK ALE/WEE HEAVY\\nOG FG Alk.(vol%) IBU EBC\\n1065-86 1012-24 6,5-8,4 25-35 40-90\\nSød og vinøs, kraftig udgave af den skotske ale. Øllet er\\npræget af malt og kun svag humlearoma og -smag.\\nMalten kan variere fra sødlig og karamelagtig til mere\\ntør. Malten er ofte karamelmalt, men traditionelt bruges\\nder også ristet byg og lang kogetid til at opnå den\\nmørke maltsmag.\\nAroma: Middel til kraftig maltaroma med karakter af\\nkiks og karamel. Humlearoma må ikke bemærkes.\\nSvagt til middel niveau af vinøse frugtestere og alkohol.\\nFraværende til svagt niveau af diacetyl. DMS må ikke\\nforekomme.\\nUdseende: Mørk kobberfarvet til rødsort. Svagt til\\nkraftigt skum. Klar til let tåget.\\nSmag: Kraftig maltsmag med karakter af karamel.\\nMiddel til kraftig maltsødme, dog balanceret af bitterhed\\nså øllet ikke bliver vammelt. Fraværende til svag\\nhumlesmag. Svag til middel vinøs alkoholkarakter med\\npræg af rosiner og andre tørrede frugter. En svag ristet\\nkarakter kan forekomme.\\nKrop: Fyldig krop. Lav til medium karbonering.\\nEksempler: Traquair House Ale, Belhaven Wee Heavy.\\n\\n6. IPA (India pale ale)\\nIPA er overgæret og størstedelen er brygget på lyse\\nmalte og lyse typer råfrugt. Dertil rigelige mængder\\nhumle. IPA har rødder i britisk eksportøl fra det 19.\\nårhundrede og er øl med ekstra humlebitterhed og\\nhumlearoma, og som i princippet kunne holde sig frisk\\nunder hele den lange rejse over søvejen til Indien.\\nAmerikansk IPA er blevet en verdensomspændende\\nsucces, hvor der klassisk er anvendt amerikanske\\nhumletyper og gær, men her har også mere moderne\\nhumletyper fra hele verden vundet indpas. IPA fortolkes\\ni dag i hele verden, hvor der benyttes mere humle,\\nnyere aromahumlesorter og teknikker til maksimering af\\nhumlearomaen. IPA findes ligeledes i en kraftigere/\\ndobbelt udgave, i en sort version og i den uklare, mere\\njuice-/frugtagtige NEIPA. Fælles for alle er, at det er\\nhumlen, der er i centrum.","vitals":null,"profile":null,"entryFields":[]}]},{"number":6,"name":"Ipa","styles":[{"code":"6C","name":"IMPERIAL IPA","updated":null,"updatedNotes":null,"notes":"6C. IMPERIAL IPA\\nOG FG Alk.(vol%) IBU EBC\\n≥1075 1008-20 ≥7,5 ≥60 20-45","vitals":null,"profile":null,"entryFields":[]},{"code":"6A","name":"ENGELSK IPA","updated":null,"updatedNotes":null,"notes":"6A. ENGELSK IPA\\nOG FG Alk.(vol%) IBU EBC\\n1050-75 1010-18 5,0-7,5 40-60 15-35\\nImperial IPA eller Dobbelt IPA er en kraftigere udgave af\\nden \\"klassiske\\" amerikanske IPA med et dominerende\\npræg af amerikanske eller moderne humletyper.\\nAroma: Svag til kraftig maltaroma med karakter af\\nbrød, kiks og karamel. Kraftig til meget kraftig\\nhumlearoma, som kan have karakter af citrus (appelsin,\\ncitron, lime, grapefrugt), blomster, harpiks/fyrrenåle,\\nfersken og tropisk frugt. Vinøs alkohol kan bemærkes,\\nmen må ikke dominere eller virke sprittet. DMS og\\ndiacetyl må ikke forekomme.\\nUdseende: Ravfarvet til mørk kobberfarvet. Kraftigt og\\nholdbart skum. Klar til let tåget.\\nSmag: Svag til kraftig maltsmag, som kan være lidt sød\\ntil meget sød. Kraftig til meget kraftig humlesmag og\\n-bitterhed.\\nKrop: Medium til fyldig krop. Medium karbonering.\\nEksempler: Stone Ruination, Great Divide Hercules\\nDouble IPA, To Øl/Mikkeller Overall IIPA, Amager The\\nSinner Series Gluttony, Midtfyns Bryghus Double IPA,\\nLagunitas Maximus.\\nEn kraftig humlet pale ale med engelske humletyper.\\nBlandt engelske bryggerier bruges benævnelsen IPA i\\nflæng - ofte til øl, der hverken er stærkere eller mere\\nhumlet end deres standardøl. Sådanne øl hører ikke til i\\ndenne stilart.\\nAroma: Svag til middel maltaroma med karakter af\\nkaramel og kiks. Middel til kraftig humlearoma, som kan\\nhave karakter af græs, blomster og harpiks/fyrrenåle.\\nFraværende til svagt niveau af frugtestere. DMS og\\ndiacetyl må ikke forekomme.\\nUdseende: Lys ravfarvet til kobberfarvet. Kraftigt og\\nholdbart skum. Klar til let tåget.\\nSmag: Svag til middel sødlig maltsmag med karakter af\\nkaramel og kiks. Middel til kraftig humlesmag og -\\nbitterhed.\\nKrop: Medium krop. Medium karbonering.\\nEksempler: Fullers IPA, Shepherd Neame IPA, Nørrebro\\nBombay Pale Ale, St. Austell Proper Job.","vitals":null,"profile":null,"entryFields":[]},{"code":"6D","name":"BLACK IPA","updated":null,"updatedNotes":null,"notes":"6D. BLACK IPA\\nOG FG Alk.(vol%) IBU EBC\\n1050-95 1010-18 5,5-9,5 50-90 60-90","vitals":null,"profile":null,"entryFields":[]},{"code":"6B","name":"AMERIKANSK IPA","updated":null,"updatedNotes":null,"notes":"6B. AMERIKANSK IPA\\nOG FG Alk.(vol%) IBU EBC\\n1056-75 1010-18 5,5-7,5 40-70 11-35\\nEn kraftig humlet pale ale med markant præg af\\namerikanske og moderne humletyper.\\nAroma: Svag maltaroma med karakter af karamel.\\nMiddel til kraftig humlearoma, som kan have karakter af\\ncitrus (appelsin, citron, lime, grapefrugt), blomster,\\nharpiks/fyrrenåle, fersken og tropisk frugt. DMS og\\ndiacetyl må ikke forekomme.\\nUdseende: Gylden til kobberfarvet. Kraftigt og holdbart\\nskum. Klar til let tåget.\\nSmag: Svag maltsmag, som kan have karakter af brød,\\nkiks og karamel. Kan variere fra meget tørre til let søde.\\nMiddel til kraftig humlesmag og -bitterhed.\\nKrop: Medium krop. Medium karbonering.\\nEksempler: Sierra Nevada Torpedo Extra IPA, Mikeller\\nGreen Gold, Stone IPA, Brewdog Punk IPA, Lagunitas\\nIPA.\\nEn sort IPA, der kombinerer mørke malte med kraftig\\nhumling. Som i den almindelige IPA skal der være et\\nmarkant præg af amerikanske og/eller moderne\\nhumletyper. Bliver de mørke malte dominerende, er der\\nmåske nærmere tale om en moderne porter/stout eller\\nimperial stout. Findes både i styrke svarende til\\nalmindelig og imperial IPA.\\nAroma: Svag til middel maltaroma, der kan have\\nkarakter af lakrids, brød, kiks, karamel og chokolade.\\nMiddel til kraftig humlearoma, som kan have karakter af\\ncitrus (appelsin, citron, lime, grapefrugt), blomster,\\nharpiks/fyrrenåle, fersken og tropisk frugt. DMS og\\ndiacetyl må ikke forekomme.\\nUdseende: Mørkebrun til brunsort. Kraftigt og holdbart\\nskum. Klar til let tåget.\\nSmag: Svag til middel maltsmag, der kan have karakter\\naf lakrids, brød, kiks, karamel, kaffe, ristet brød og\\nchokolade. Kun fraværende eller meget svage brændte\\neller hårdt ristede noter. Middel til kraftig humlesmag og\\n-bitterhed.\\nKrop: Medium til fyldig krop. Medium karbonering.\\nEksempler: Beer Here Dark Hops, St. Austell Proper\\nBlack, Brew Age Dunkle Materie, Hornbeer Hophorn,\\nHerslev India Dark Ale.\\n\\nStilartsdefinitioner 2022 - 1. udgave","vitals":null,"profile":null,"entryFields":[]},{"code":"6E","name":"NEW ENGLAND IPA","updated":null,"updatedNotes":null,"notes":"6E. NEW ENGLAND IPA\\nOG FG Alk.(vol%) IBU EBC\\n1050-80 1010-18 5,0-8,5 20-50 7-20\\nEn tåget pale ale med kraftig frugtig karakter uden den\\ntypiske bitterhed, som forbindes med IPA. Stilarten og\\neksemplerne bør nydes så friske som muligt.\\nAroma: Svag maltaroma med karakter af brød/korn.\\nKraftig humlearoma, som kan have karakter af tropiske\\nfrugter (fx abrikos, fersken, ananas, mango) og citrus\\n(fx appelsin, citron, grapefrugt), men uden noter af\\ngræs eller krydderurt. Estere fra gæren kan forekomme,\\nmen skal være frugtagtige og understøtte humlen. DMS\\nog diacetyl må ikke forekomme.\\nUdseende: Strågul til gul, muligvis med orange skær.\\nKraftigt og holdbart skum. Medium til kraftig tåget, dog\\nuden synlige partikler af humle eller gær.\\nSmag: Svag til medium maltsmag med karakter af\\nbrød/korn. Kraftig humlesmag og lav til medium\\nbitterhed. Restsødmen kan være tydelig, men skal være\\ni balance med humlen. Svag til middel alkohol kan\\nforekomme, men må ikke virke sprittet. Humlen må\\nikke virke brændende.\\nKrop: Medium til fyldig krop. Medium karbonering.\\nEksempler: Lervig Tasty Juice, Amager / Trillium\\nSigtebrød, Ebeltoft Wildflower IPA, Lervig Perler For\\nSvin.\\n\\n7. HVEDEØL\\nHvedeøl er overgæret og brygget med et varierende\\nindhold af hvede. Hvedeøl opdeles generelt i en tysk og\\nen belgisk stilart, hvor førstnævnte er brygget efter\\nReinheitsgebot og altså kun på malt, mens den belgiske\\ner kendt for også at indeholde råfrugt såvel som\\nkrydderier.","vitals":null,"profile":null,"entryFields":[]}]},{"number":7,"name":"Hvedeøl","styles":[{"code":"7B","name":"DUNKELWEIZEN","updated":null,"updatedNotes":null,"notes":"7B. DUNKELWEIZEN\\nOG FG Alk.(vol%) IBU EBC\\n1046-52 1008-14 4,9-5,6 10-15 30-80","vitals":null,"profile":null,"entryFields":[]},{"code":"7A","name":"WEIZEN/WEISSBEER","updated":null,"updatedNotes":null,"notes":"7A. WEIZEN/WEISSBEER\\nOG FG Alk.(vol%) IBU EBC\\n1046-52 1008-14 4,9-5,6 10-15 8-20\\nEn traditionel sydtysk hvedeøl med markant præg af\\nden særlige hvedeølsgær, som gærer ved en\\novergærstemperatur, der understøtter produktion af\\nfrugtestere og krydderfenoler. Gæren er let\\nflokkulerende og giver gærtåge i glasset. Det høje\\nproteinindhold i hvede giver et stabilt lyst skum.\\nBrygges typisk med mindst 50 % hvedemalt og med\\nkun lidt humletilsætning.\\nAroma: Svag til middel maltaroma med karakter af\\nfriskbagt franskbrød. Humlearoma bemærkes ikke.\\nMiddel til kraftigt niveau af frugtestere og fenoler.\\nFrugtesterne er særligt banan, og den fenoliske karakter\\nbeskrives ofte som kryddernellike, evt. med noter af\\nmuskat og vanilje. En ganske svag røget fenolisk\\nundertone kan forekomme. Svag aroma af gær. DMS og\\ndiacetyl må ikke forekomme.\\nUdseende: Halmgul til ravfarvet. Kraftigt og holdbart\\nskum. Let til kraftig tåget.\\nSmag: Svag til middel maltsmag med karakter af\\nfriskbagt franskbrød. Fraværende til svag bitterhed\\nuden smag af humle. Svagt til kraftigt niveau af\\nfrugtestere og fenoler. Kan have en frugtagtig sødme.\\nKrop: Medium til fyldig krop. Kraftig karbonering.\\nEksempler: Weihenstephaner Hefe, Schneider Weisse\\nTap 1 Mein Blondes, Maisel''s Weisse Original, Erdinger\\nHefe Weisse.\\nDen traditionelle sydtyske hvedeøl med indslag af\\nmørkere malte, som er ristet i forskellige grader, fx\\nchokolade- og cafémalt. Malten er tydeligere i\\nDunkelweizen i forhold til den lyse Weizen.\\nAroma: Svag til middel maltaroma med karakter af\\nfriskbagt franskbrød, karamel og lys chokolade.\\nHumlearoma bemærkes ikke. Middel til kraftigt niveau\\naf frugtestere og fenoler. Frugtesterne er særligt banan,\\nog den fenoliske karakter beskrives ofte som\\nkryddernellike, evt. med noter af muskat og vanilje. En\\nganske svag røget fenolisk undertone kan forekomme.\\nSvag aroma af gær. DMS og diacetyl må ikke\\nforekomme.\\nUdseende: Kobberfarvet til mørkebrun. Kraftigt og\\nholdbart skum. Let til kraftig tåget.\\nSmag: Svag til middel maltsmag, som kan have\\nkarakter af ristet brød, friskbagt franskbrød, karamel,\\nchokolade og en smule lakrids. Den ristede karakter er\\nikke en nødvendighed. Fraværende til svag bitterhed\\nuden smag af humlen. Svagt til kraftigt niveau af\\nfrugtestere og fenoler. Kan have en frugtagtig sødme.\\nKrop: Medium krop. Kraftig karbonering.\\nEksempler: Weihenstephaner HefeWeissbier Dunkel,\\nPaulaner Hefe-Weissbier Dunkel, Erdinger Dunkel,\\nFranziskaner Hefe-Weissbier Dunkel.","vitals":null,"profile":null,"entryFields":[]},{"code":"7C","name":"BELGISK WIT","updated":null,"updatedNotes":null,"notes":"7C. BELGISK WIT\\nOG FG Alk.(vol%) IBU EBC\\n1044-50 1006-10 4,8-5,3 15-25 5-10\\nTraditionel belgisk hvedeøl er brygget med en stor andel\\numaltet hvede. Adskiller sig tydeligt fra Weizen ved at\\nder under kogningen tilsættes krydderier i form af\\nkorianderfrø og appelsinskal. Belgisk Wit gæres med\\novergær og er ligesom Weizen kendetegnet ved\\nsmagsbidrag fra frugtestere og fenoler fra gæringen.\\nDesuden med markant karakter af bitter appelsinskal og\\nkoriander i både aroma og smag.\\nAroma: Svag brødagtig aroma af hvede. Humlearoma\\nbemærkes ikke. Middel til kraftig duft af koriander og\\nappelsinskal. DMS og diacetyl må ikke forekomme.\\nUdseende: Lys halmgul til halmgul. Kraftigt og holdbart\\nskum. Let til kraftig tåget.\\nSmag: Svag til middel brød- og kornagtig smag af\\numaltet hvede. Svag bitterhed fra både humle og\\nappelsinskal. Middel til kraftig smag af koriander og\\nappelsinskal. Noter af vanilje kan forekomme. Øllet skal\\nvære tørt og kan have et svagt syrligt indslag af\\nmælkesyre.\\nKrop: Let til medium krop. Kraftig karbonering.\\nEksempler: Hoegaarden Wit, St. Bernardus Blanche.\\n\\n8. PORTER/STOUT\\nPorter og stout er generelt karakteriseret ved deres\\nmørke farve og tunge maltfylde. Disse overgærede øl\\nstammer oprindeligt fra England, hvor betegnelsen stout\\ngenerelt blev anvendt om de drøje portere. Øllet var en\\npopulær eksportvare, så i nogle importlande blev lokale\\nvarianter udviklet, bl.a. undergærede typer.\\nI kommerciel sammenhæng bruges navnene stout og\\nporter oftest i flæng.\\nI håndbryggersammenhæng er forskellen på stout og\\nporter, at stouten har en hårdt ristet karakter fra fx\\nristet byg, mens porteren er rundere og blødere.","vitals":null,"profile":null,"entryFields":[]}]},{"number":8,"name":"Porter/Stout","styles":[{"code":"8C","name":"OATMEAL STOUT","updated":null,"updatedNotes":null,"notes":"8C. OATMEAL STOUT\\nOG FG Alk.(vol%) IBU EBC\\n1047-60 1011-18 4,5-6,0 20-45 70-100","vitals":null,"profile":null,"entryFields":[]},{"code":"8A","name":"DRY STOUT","updated":null,"updatedNotes":null,"notes":"8A. DRY STOUT\\nOG FG Alk.(vol%) IBU EBC\\n1036-50 1007-11 4,0-5,0 30-50 ≥80\\nEn overgæret sort stout, der tager karakter fra et vist\\nindhold af havre. I forhold til sødme ligger ølstilen\\nimellem Dry Stout og Sweet Stout.\\nAroma: Middel til kraftig maltaroma, som kan have\\nkarakter af toffee, karamel, chokolade, kiks, korn,\\nlakrids og kaffe. Humle bemærkes ikke. Fraværende til\\nsvagt niveau af frugtestere. DMS og diacetyl må ikke\\nforekomme.\\nUdseende: Mørkebrun til sort. Kraftigt skum, der er\\nhvidt til cremefarvet. Klar til let tåget.\\nSmag: Middel til kraftig ristet smag, der balanceres af\\nen vis maltsødme med karakter af chokolade/toffee/\\nkaramel/lakrids. Svag til kraftig karakter af havre.\\nHumlesmagen skal være fraværende til svag, og\\nbitterheden skal være svag til middel.\\nKrop: Medium til fyldig krop med en fed og silkeblød\\ntekstur. Lav til medium karbonering.\\nEksempler: Samuel Smith’s Oatmeal Stout.\\nEn overgæret, sort, let og tør stout med ristet karakter.\\nOgså kaldet Irish Stout.\\nDe store irske bryggerier bruger blandingsgas, der kan\\ngive øllet en speciel mundfylde, men det skal man i\\nhåndbryggersammenhæng se bort fra.\\nAroma: Middel til kraftig maltaroma domineret af en\\nhårdt ristet og kaffeagtig karakter, der følges af\\nchokolade og toffee. Fraværende til svag humlearoma af\\nengelske humletyper. Fraværende til middel niveau af\\nfrugtestere. DMS og diacetyl må ikke forekomme.\\nUdseende: Rødsort til sort. Kraftigt skum, der er hvidt\\ntil cremefarvet. Klar til let tåget.\\nSmag: Middel til kraftig ristet maltsmag, som kan have\\nkarakter af kaffe, chokolade, lakrids og korn. Brændt\\nkarakter og middel humlebitterhed karakteriserer\\neftersmagen. Humlesmag bemærkes ikke. En vis\\nsyrlighed fra det ristede korn kan forekomme, men er\\nikke nødvendig.\\nKrop: Let krop. Lav karbonering.\\nEksempler: Guinness Draught, Murphy’s Stout.","vitals":null,"profile":null,"entryFields":[]},{"code":"8D","name":"PORTER","updated":null,"updatedNotes":null,"notes":"8D. PORTER\\nOG FG Alk.(vol%) IBU EBC\\n1046-63 1012-20 4,5-6,2 20-40 50-80","vitals":null,"profile":null,"entryFields":[]},{"code":"8B","name":"SWEET STOUT","updated":null,"updatedNotes":null,"notes":"8B. SWEET STOUT\\nOG FG Alk.(vol%) IBU EBC\\n1035-66 1010-22 3,0-5,7 15-25 70-100\\nEn overgæret, brunsort øl med en blød, rund karakter.\\nOgså kendt som English Porter eller London Porter.\\nAroma: Middel til kraftig maltaroma, der kan have\\nkarakter af toffee, karamel, chokolade og lakrids.\\nFraværende til svag humlearoma af engelske typer.\\nSvag til middel niveau af frugtestere, som kan have\\nkarakter af tørret frugt. DMS og diacetyl må ikke\\nforekomme.\\nUdseende: Brun til mørkebrun. Kraftigt skum, der er\\ncremefarvet til lyst brunt. Klar til let tåget.\\nSmag: Middel til kraftig maltsmag, der kan have\\nkarakter af toffee, karamel, chokolade, kaffe, ristet brød\\nog lakrids. Humlesmagen skal være fraværende til svag,\\nog bitterheden skal være svag til middel.\\nKrop: Medium til fyldig krop. Lav til medium\\nkarbonering.\\nEksempler: Samuel Smith’s Taddy Porter, Fullers\\nLondon Porter, Anchor Porter.\\nSweet stout er en samlet betegnelse for forskellige\\ntyper sorte søde stouts. Milk stout er traditionelt\\nbrygget med laktose og markedsført som en nærende øl\\ntil børn og gravide. Andre typer sweet stouts, fx oyster\\nstout eller cream stout, adskiller sig fra dry stout med\\nen grundlæggende sødme.\\nAroma: Middel til kraftig maltaroma med karakter af\\ntoffee/karamel/sød lakrids/mælkechokolade/kaffe.\\nHumle bemærkes ikke. Fraværende til svagt niveau af\\nfrugtestere. Fraværende til svagt niveau af diacetyl.\\nDMS må ikke forekomme.\\nUdseende: Mørkebrun til sort. Kraftigt skum, der er\\nhvidt til cremefarvet. Klar til let tåget.\\nSmag: Middel til kraftig ristet maltsmag, der balanceres\\naf en grundlæggende sødme. Karakter af\\nchokolade/toffee/karamel/lakrids. En brændt note kan\\nforekomme. I meget søde eksempler kan laktosen\\nsmage som sukker og lys mælkechokolade. I andre\\neksempler kan det være ren maltsødme. Humlesmagen\\nskal være fraværende og bitterheden skal være svag.\\nKrop: Medium til fyldig krop. Lav karbonering.\\nEksempler: Refsvindinge Mors Stout, Marstons Oyster\\nStout.\\n\\nStilartsdefinitioner 2022 - 1. udgave","vitals":null,"profile":null,"entryFields":[]},{"code":"8E","name":"MODERNE PORTER OG STOUT","updated":null,"updatedNotes":null,"notes":"8E. MODERNE PORTER OG STOUT\\nOG FG Alk.(vol%) IBU EBC\\n1048-63 1010-22 4,8-6,2 30-60 ≥50\\nOvergærede amerikansk-inspirerede portere og stouts,\\nder er kendetegnet ved at være kraftigere humlet end\\nde traditionelle typer, og som præges af markant\\naromahumle.\\nAroma: Svag til middel maltaroma, der både kan være\\nmild som en porter eller hårdt ristet som en stout. Der\\nkan være noter af toffee, karamel, chokolade, lakrids,\\nkaffe, ristet brød, kiks og korn. Middel til kraftig\\nhumlearoma. Alle humletyper tillades. Svag til middel\\nniveau af frugtestere, som kan være overdøvet af\\nhumlen. DMS og diacetyl må ikke forekomme.\\nUdseende: Brun til sort. Kraftigt skum, der er hvidt til\\nlyst brunt. Klar til let tåget.\\nSmag: Svag til middel maltsmag, der kan have karakter\\naf toffee, karamel, chokolade, lakrids, kaffe, ristet brød,\\nkiks og korn. Middel til kraftig humlesmag. Middel\\nbitterhed.\\nKrop: Let til fyldig krop. Lav til medium karbonering.\\nEksempler: Sierra Nevada Stout, Amager Sundby\\nStout, Sierra Nevada Porter.\\n\\n9. STÆRK ØL\\nStærk øl er en bred kategori af øl, som har ret\\nforskellige karaktertræk. Barley wine er en stærk og\\nkraftig ale med fyldig krop og varmende alkohol. Barley\\nwine udvikler sig ofte positivt ved lagring, som kan give\\nøllet noter af tørret frugt og en sherryagtig karakter.\\nStouts og portere i denne kategori er kraftige og mørke\\nøl, der kan være undergærede eller overgærede alt\\nefter stilart. Fælles for dem alle er en ristet karakter -\\ndog i forskellige grader.","vitals":null,"profile":null,"entryFields":[]}]},{"number":9,"name":"Stærk Øl","styles":[{"code":"9B","name":"AMERIKANSK BARLEY WINE","updated":null,"updatedNotes":null,"notes":"9B. AMERIKANSK BARLEY WINE\\nOG FG Alk.(vol%) IBU EBC\\n≥1075 1018-32 ≥7,5 ≥70 20-60","vitals":null,"profile":null,"entryFields":[]},{"code":"9A","name":"ENGELSK BARLEY WINE","updated":null,"updatedNotes":null,"notes":"9A. ENGELSK BARLEY WINE\\nOG FG Alk.(vol%) IBU EBC\\n≥1080 1018-32 ≥8,0 50-100 25-60\\nDe amerikanske varianter er ofte med tydelig\\nhumlekarakter, der dog stadig er i balance.\\nKombinationen af den stærke alkoholprocent og\\nbitterheden fra humlen giver en lang vedvarende\\neftersmag. Der brygges hovedsageligt med en god pale\\nale malt som base og mere specielle malte til at give\\nøllet karakter. Mørkere malttyper bør ikke udgøre en\\nvæsentlig del af malten, da farven typisk kommer af\\nlængere kogetid. Det er almindeligt at benytte\\namerikansk humle, men det udelukker ikke brugen af\\nandre typer humle. Der gæres ofte med en amerikansk\\nale-gær eller gærtyper med høj forgæringsgrad.\\nAroma: Middel til kraftig maltaroma med karakter af\\nkiks/karamel/brødskorpe. Middel til kraftig humlearoma\\naf amerikanske typer. Middel til kraftigt niveau af\\nfrugtestere og alkohol. DMS og diacetyl må ikke\\nforekomme.\\nUdseende: Mørk ravfarvet til rødbrun. Svagt til kraftigt\\nskum. Klar til let tåget.\\nSmag: Middel til kraftig sød maltsmag. Middel til kraftig\\nsmag af amerikanske humletyper med høj bitterhed.\\nTydelig alkohol. Høj restsødme, som balanceres af\\nbitterheden.\\nKrop: Fyldig krop. Lav til medium karbonering.\\nEksempler: Anchor Old Foghorn, Sierra Nevada\\nBigfoot, Stone Old Guardian.\\nDen engelske version er domineret af en kraftig\\nmaltkarakter og frugtige noter. Øllet fremstår komplekst\\nog vinøst. Der brygges hovedsageligt med en god pale\\nale malt som base og en vis mængde karamelmalt.\\nMørkere malttyper bør ikke udgøre en væsentlig del af\\nmalten, da farven typisk kommer af længere kogetid.\\nHumlerne bør være engelske, fx Northdown, Target,\\nEast Kent Golding og Fuggles. Der bør benyttes en\\nkarakterfuld engelsk gær.\\nAroma: Middel til kraftig maltaroma med karakter af\\nkiks og brødskorpe. Fraværende til svag humlearoma,\\naf engelske typer. Middel til kraftigt niveau af\\nfrugtestere og alkohol, der giver et vinøst præg - ofte\\nmed noter af tørret frugt og hedvin. En sherryagtig\\noxideret note kan være en del af karakteren. DMS og\\ndiacetyl må ikke forekomme.\\nUdseende: Kobberfarvet til rødbrun. Fraværende til\\nmedium skum. Klar til let tåget.\\nSmag: Kraftig og kompleks maltsmag. Fraværende til\\nsvag humlesmag. Middel til kraftigt niveau af\\nfrugtestere, der har karakter af tørret frugt. Tydelig\\nvinøs alkohol, som ikke må virke sprittet. Høj\\nrestsødme, som balanceres af en vis humlebitterhed. En\\nlet, frugtagtig syrlighed, der kan minde om tørret\\nabrikos, kan forekomme.\\nKrop: Fyldig krop. Lav karbonering.\\nEksempler: Thomas Hardy’s Ale, J. W. Lees Harvest\\nAle, Fullers Vintage Ale.","vitals":null,"profile":null,"entryFields":[]},{"code":"9C","name":"FOREIGN EXTRA STOUT","updated":null,"updatedNotes":null,"notes":"9C. FOREIGN EXTRA STOUT\\nOG FG Alk.(vol%) IBU EBC\\n1057-76 1011-18 6,1-8,0 30-70 ≥80\\nEn kraftigere udgave af enten dry eller sweet stout.\\nOprindeligt brygget med henblik på eksport til de\\ntropiske markeder. Ikke så kraftig som en imperial\\nstout. Brygges med pale ale malt, mørk ristet malt og\\nkorn. Humle tilsættes mest for bitterhed, og der\\nanvendes typisk engelske humler.\\nDer kan tilsættes sukker for at øge OG.\\nAroma: Middel til kraftig ristet maltaroma, som kan\\nhave karakter af lakrids, mørk chokolade, karamel og\\nbrun farin. Fraværende til svag humlearoma. Svagt til\\nmiddel niveau af frugtestere, der kan have karakter af\\ntørret frugt. Fraværende til svagt niveau af vinøs\\nalkohol, som ikke må virke sprittet. DMS og diacetyl må\\nikke forekomme.\\nUdseende: Brunsort til sort. Middel til kraftigt og\\nholdbart skum, der er hvidt til cremefarvet. Klar til let\\ntåget.\\nSmag: Middel til kraftig ristet maltsmag, som kan have\\nkarakter af lakrids, mørk chokolade, karamel og brun\\nfarin. Både søde og mere tørre eksempler findes. Middel\\ntil kraftig humlebitterhed. Humlesmag bemærkes ikke.\\nKraftig ristet eller brændt eftersmag.\\nKrop: Medium til fyldig krop. Medium karbonering.\\nEksempler: Guinness Foreign Extra Stout, Guinness\\nSpecial Export, Lion Stout (Sri Lanka).\\n\\nStilartsdefinitioner 2022 - 1. udgave","vitals":null,"profile":null,"entryFields":[]},{"code":"9D","name":"BALTISK PORTER","updated":null,"updatedNotes":null,"notes":"9D. BALTISK PORTER","vitals":null,"profile":null,"entryFields":[]},{"code":"9E","name":"IMPERIAL STOUT","updated":null,"updatedNotes":null,"notes":"9E. IMPERIAL STOUT\\nOG FG Alk.(vol%) IBU EBC\\nOG FG Alk.(vol%) IBU EBC\\n≥1064 1015-30 6,3-9,5 35-65 60-100\\n≥1070 1014-28 ≥7,0 ≥50 ≥80\\nEn undergæret porter, udviklet som østersølandenes\\nversion af den engelske imperial stout.\\nBaltisk porter har ofte maltsmag som en engelsk porter\\nog en begrænset ristet karakter som en schwarzbier,\\nmen med en højere OG og et højere alkoholindhold end\\ndem begge. Meget kompleks med karakter af malt og\\nmørk frugt. Oprindeligt overgæret, men mange\\nbryggerier tilpassede deres opskrifter til undergæring.\\nGenerelt anvendes lagergær (eller man gærer koldt,\\nhvis der anvendes ale-gær, som det kræves i Rusland).\\nDer bruges münchnermalt eller wienermalt som\\nbasismalt og derudover chokolademalt eller sort malt.\\nDer anvendes europæiske humler (typisk Saaz). Der\\nkan tilsættes karamelmalte og/eller sukker.\\nAroma: Svag til middel ristet maltaroma, som kan have\\nkarakter af lakrids, karamel og brun farin. Fraværende\\ntil svag humlearoma. Svag til kraftig alkoholkarakter,\\nsom eventuelt kan virke sprittet. Fraværende til middel\\nniveau af frugtestere, der kan have karakter af tørret\\nfrugt. Fraværende til svagt niveau af DMS. Diacetyl må\\nikke forekomme.\\nUdseende: Mørkebrun til sort. Kraftigt og holdbart\\nskum, der er hvidt til lysebrunt. Klar til let tåget.\\nSmag: Middel til kraftig sødlig maltsmag, som kan have\\nkarakter af lakrids, karamel og brun farin. Ingen\\nbrændte eller hårdt ristede noter. Svag til middel\\nhumlebitterhed, som kun netop balancerer sødmen.\\nHumlesmag bemærkes ikke. Middel til kraftig vinøs\\nalkohol.\\nKrop: Medium til fyldig krop. Medium til kraftig\\nkarbonering.\\nEksempler: Royal Stout, Zywiec Porter, Baltika 6\\nPorter.\\nEn bred kategori af kraftige stouts, som inkluderer\\nafdæmpede engelsk-inspirerede versioner og\\nvoldsommere amerikansk-inspirerede versioner.\\nDer er tale om intenst smagende mørke ales med ristet\\nmaltsmag og smag af mørk eller tørret frugt. Varmende\\nog bittersød afrunding. De enkelte komponenter skal\\nsmelte sammen til en kompleks, men harmonisk øl.\\nImperial Stout har ingen øvre alkoholgrænse. Øllet må\\ndog ikke virke sprittet. Amerikanske versioner har\\ntypisk mere bitterhed, ristet karakter og humlesmag\\nend de engelske, som har en kompleks\\nmaltsammensætning. Alt imellem engelsk og\\namerikansk er tilladt. Alle typer humle må anvendes.\\nAmerikansk eller engelsk ale-gær benyttes.\\nAroma: Middel til kraftig ristet maltaroma, som kan\\nhave karakter af chokolade, karamel, kaffe, lakrids,\\nbrændt malt og aske. Svag til kraftig humlearoma. Alle\\nhumletyper tillades. Svag til middel vinøs alkohol, som\\nikke må virke sprittet. Fraværende til middel niveau af\\nfrugtestere, der kan have karakter af tørret frugt. DMS\\nog diacetyl må ikke forekomme.\\nUdseende: Mørk rødbrun til sort. Svagt til kraftigt\\nskum. Klar til let tåget.\\nSmag: Middel til kraftig ristet maltsmag, som kan have\\nkarakter af chokolade, karamel, kaffe, lakrids, brændt\\nmalt og aske. Svag til kraftig humlesmag. Middel til\\nkraftig humlebitterhed. Maltsødmen skal være i balance\\nmed humlebitterhed og den ristede bitterhed.\\nKrop: Fyldig krop. Svag til kraftig karbonering.\\nEksempler: Mikkeller George, Samuel Smith’s Imperial\\nStout, Amager Hr. Fredriksen, Brooklyn Black Chocolate\\nStout, De Molen Hel & Verdoemenis.\\n\\n10. LYS BELGISK ALE\\nLys belgisk ale er overgæret og brygget på lyse malte\\nog råfrugt. I nogle eksempler er specialmalte tilsat i\\nmindre omfang. I mange eksempler udgør tilsatte\\nsukkerarter en betragtelig del af det forgærbare sukker.\\nI sin helhed favner kategorien over et bredt spektrum af\\nøl. Med undtagelse af Bière De Garde kendetegnes\\nkategorien lys belgisk ale ved både estere og fenoler i\\naromaen, der stammer fra gæringen med belgiske\\ngærtyper. Stilarten har oprindelse i Belgien og det\\nnordlige Frankrig, men grundet stor popularitet brygges\\nøllet nu mange steder i verden.\\n-bitterhed. Kendetegnet ved høj kompleksitet og en tør\\nafslutning. Svag til kraftig varmende alkohol.\\nKrop: Let til medium krop. Kraftig karbonering.\\nEksempler: Westmalle Tripel, Duvel, St. Bernardus\\nTripel, St. Feuillien Tripel, Hvid Chimay.","vitals":null,"profile":null,"entryFields":[]}]},{"number":10,"name":"Lys Belgisk Ale","styles":[{"code":"10C","name":"BIÈRE DE GARDE","updated":null,"updatedNotes":null,"notes":"10C. BIÈRE DE GARDE\\nOG FG Alk.(vol%) IBU EBC\\n1055-80 1011-18 5,5-8,5 20-35 12-30","vitals":null,"profile":null,"entryFields":[]},{"code":"10A","name":"BELGISK BLOND","updated":null,"updatedNotes":null,"notes":"10A. BELGISK BLOND\\nOG FG Alk.(vol%) IBU EBC\\n1055-65 1008-14 5,5-6,9 20-30 7-20\\nEn lys ale med en frugtig og krydret kompleksitet fra\\nbelgiske gærtyper. Belgisk blond kendetegnes ved en\\nmoderat styrke, en svag til middel sødlig maltsmag og\\nen lettere tør afslutning. Bemærk, at navnet Blond\\n(Belgien) eller Blonde (Frankrig) bruges generelt om\\nlysere øl, og ikke alle falder ind under denne stilart.\\nAroma: Svag til middel maltaroma med karakter af\\nkaramel og brødskorpe. Fraværende til svag\\nhumlearoma med karakter af europæiske humletyper.\\nSvag til middel niveau af frugtestere, som kan have\\nkarakter af banan, ananas og bobletyggegummi. Middel\\ntil kraftigt niveau af fenoler, som kan være krydrede og\\nsyrlige. Fraværende til svagt niveau af alkohol, som ikke\\nmå dominere. DMS og diacetyl må ikke forekomme.\\nUdseende: Halmgul til lys ravfarvet. Kraftigt skum. Klar\\ntil medium tåget.\\nSmag: Svag til middel sødlig maltsmag med karakter af\\nkaramel og brødskorpe. Svag til middel humlesmag og\\n-bitterhed.\\nKrop: Let til medium krop. Kraftig karbonering.\\nEksempler: La Trappe Blond, Troubadour Blond, Leffe\\nBlond.\\nBière De Garde, der betyder øl til at gemme, er en\\ntraditionel nordfransk overgæret landøl. Oprindeligt blev\\nøllet brygget i det tidlige forår og gemt i kølige kældre\\ntil brug senere på året. Bière De Garde er en\\nmaltfokuseret øl og i sammenligning med de øvrige lyse\\nbelgiske ales, er øllet hverken præget af estere eller\\nfenoler. Øllet er rent og afrundet i smagen og har en tør\\nafslutning.\\nAroma: Svag til middel maltaroma, som kan have\\nkarakter af brødskorpe og karamel. Svag humlearoma\\nmed karakter af krydderurter. En svag note af jord og\\nkælder. De lysere eksempler skal have mere\\nhumlekarakter, mens de mørkere vil have mere\\nmaltkarakter. DMS og diacetyl må ikke forekomme.\\nUdseende: Gylden til kobberfarvet. Medium til kraftigt\\nskum. Klar til let tåget.\\nSmag: Svag til middel maltsmag med en markant\\nmaltsødme. Svag humlesmag og -bitterhed.\\nKrop: Medium krop. Medium til kraftig karbonering.\\nEksempler: Jenlain Blond, Ch’Ti Blond, Jenlain Ambrée,\\nThiriez La Blonde d’Esquelbecq.","vitals":null,"profile":null,"entryFields":[]},{"code":"10D","name":"SAISON","updated":null,"updatedNotes":null,"notes":"10D. SAISON\\nOG FG Alk.(vol%) IBU EBC\\n1050-70 1008-15 5,0-7,0 20-50 7-25","vitals":null,"profile":null,"entryFields":[]},{"code":"10B","name":"LYS STÆRK BELGISK ALE/TRIPEL","updated":null,"updatedNotes":null,"notes":"10B. LYS STÆRK BELGISK ALE/TRIPEL\\nOG FG Alk.(vol%) IBU EBC\\n≥1066 1007-15 ≥7,0 20-40 7-25\\nLys stærk belgisk ale/tripel-stilarten favner to historiske\\nbryggetraditioner med ophav i Westmalle trappist-\\nmunkenes tripel og Moortgats stærke gyldne ale Duvel.\\nDe belgiske stærke gyldne ales er ofte lysere i farven og\\nhar en mere markant tørhed end tripel, som oftest har\\nen kraftigere maltkarakter. I praksis er der dog et stort\\noverlap i øllets karakter.\\nAroma: Svag til middel maltaroma med karakter af\\nkaramel og brødskorpe. Fraværende til svag\\nhumlearoma med karakter af europæiske humletyper.\\nSvagt til kraftigt niveau af frugtestere, som kan have\\nkarakter af banan, ananas, citrus, bobletyggegummi\\nmm. Middel til kraftigt niveau af fenoler, som kan være\\nkrydrede (fx nelliker, peber, koriander og\\nkardemomme), marcipanagtige, syrlige mm. Svagt til\\nmiddel niveau af alkohol, som ikke må virke sprittet.\\nDMS og diacetyl må ikke forekomme.\\nUdseende: Halmgul til ravfarvet. Kraftigt skum. Klar til\\nmedium tåget.\\nSmag: Svag til middel sødlig maltsmag med karakter af\\nkaramel og brødskorpe. Svag til middel humlesmag og\\nSaison er som oftest en lys frisk belgisk landøl med\\nmoderat til kraftig styrke og bitterhed. Øllet er typisk\\nmeget nedgæret og har ofte en høj karbonering, der\\nsammen med humlebitterheden gør, at øllet virker\\nmeget tørt og forfriskende. Saison er i høj grad præget\\naf gærkarakter fra de specielle saisongærstammer, der\\ngiver frugtige og krydrede noter i øllet - uden dog at det\\nvirker alt for fenolisk. Der tilsættes ofte andre typer\\nkorn end bygmalt, og der kan også tilsættes krydderier\\nfor at komplementere gærens karakter.\\nAroma: Fraværende til svag maltaroma, som kan have\\nkarakter af lyst brød og karamel. Svag til kraftig\\nhumlearoma, som kan have karakter af græs,\\nkrydderurter og blomster. Middel til kraftigt niveau af\\nfrugtestere og fenoler med karakter af ananas, appelsin\\nog peber, mens fx banan, koriander, vanilje og nelliker\\nkan forekomme. Fraværende til svagt niveau af alkohol.\\nDMS og diacetyl må ikke forekomme.\\nUdseende: Halmgul til ravfarvet. Kraftigt skum. Klar til\\nmedium tåget.\\nSmag: Fraværende til svag maltsmag, som kan have\\nkarakter af lyst brød og karamel. Svag til kraftig\\nhumlesmag, som kan have karakter af græs,\\nkrydderurter og blomster. Middel til kraftig\\nhumlebitterhed. Middel til kraftigt niveau af frugtestere\\nog fenoler med karakter af ananas, appelsin og peber,\\nmens fx banan, koriander, vanilje og nelliker kan\\nforekomme.\\nKrop: Medium krop. Kraftig karbonering.\\nEksempler: Saison Dupont, Ebeltoft Saison, St Feuillien\\nSaison.\\n\\n11. MØRK BELGISK ALE\\nMørk Belgisk ale er normalt let at drikke selv i tilfælde,\\nhvor alkoholstyrken er høj. Øllet vil normalt være\\nfermenteret mellem 25℃ og 30℃. Den høje\\ngæringstemperatur sammen med gærstammer - som\\nbør være karakteristiske for regionen - giver fenoliske\\nog frugtagtige aromaer og smag. Ligesom i de lyse\\nbelgiske øl anvendes betragtelige mængder af lyst eller\\nmørkt sukker i fast eller flydende form. Belgisk øl er ofte\\nmeget kulsyreholdigt og har et kraftigt skum. Øllet har\\nsjældent en tydelig humlekarakter.","vitals":null,"profile":null,"entryFields":[]}]},{"number":11,"name":"Mørk Belgisk Ale","styles":[{"code":"11B","name":"MØRK STÆRK BELGISK ALE","updated":null,"updatedNotes":null,"notes":"11B. MØRK STÆRK BELGISK ALE\\nOG FG Alk.(vol%) IBU EBC\\n≥1076 1012-24 ≥8,0 20-50 35-70","vitals":null,"profile":null,"entryFields":[]},{"code":"11A","name":"BELGISK DUBBEL/BRUIN","updated":null,"updatedNotes":null,"notes":"11A. BELGISK DUBBEL/BRUIN\\nOG FG Alk.(vol%) IBU EBC\\n1056-70 1010-16 5,9-7,4 18-25 30-70\\nDenne mørke belgiske stilart, som er moderat i\\nalkoholstyrke, kendes både fra klostre og andre belgiske\\nbryggerier. Dubbel blev brygget allerede i\\nmiddelalderen, men den første moderne dubbel blev\\nbrygget af Westmalle i 1856. Navnet dubbel begyndte\\nførst at blive brugt efter 2. Verdenskrig, da trappistøl\\nbegyndte at nå ud til et større publikum. Traditionelt\\nbrygges dubbel hovedsageligt med belgisk pilsnermalt\\nog mørk sirup eller uraffineret sukker. Men det er helt\\nacceptabelt også at bruge Münchnermalt, mørk\\nkaramelmalt og andre specialmalte. Bruin beskrives\\nsom en lidt sødere variant af den nært beslægtede\\ndubbel. Bruin er ekstrem velafbalanceret, så hvis noget\\nskiller sig ud eller dominerer, er det ikke en god bruin.\\nAroma: Svag til middel maltaroma, som kan have\\nkarakter af karamel, nødder, brød og chokolade.\\nFraværende til svag humlearoma med karakter af\\neuropæiske humletyper. Middel til kraftig vinøs karakter\\naf tørrede frugter fra alkohol og frugtestere. Svag\\nfenolisk krydret karakter. DMS og diacetyl må ikke\\nforekomme.\\nUdseende: Lys kobberfarvet til mørk rødbrun. Kraftigt\\ncremefarvet skum. Klar til medium tåget.\\nSmag: Svag til middel maltsmag, som kan have\\nkarakter af karamel, nødder, brød og chokolade.\\nFraværende til svag humlesmag med middel bitterhed.\\nMiddel til kraftig vinøs karakter af tørrede frugter fra\\nalkohol og frugtestere.\\nKrop: Medium til fyldig krop. Kraftig karbonering.\\nEksempler: Westmalle Dubbel, Leffe Brune, Rød\\nChimay, St. Bernardus Prior 8.\\nDenne er den stærkeste af de mørke belgiske klosterøl,\\noftest benævnt abt eller quadrupel. Øllet skal opleves\\nsom harmonisk og afbalanceret, men samtidig meget\\nkraftfuldt. De fleste versioner har en unik karakter og\\nafspejler karakteren ved det individuelle bryggeri.\\nEnkelte udgaver produceres i begrænsede mængder og\\nbliver dermed vældig eftertragtede.\\nAroma: Svag til middel maltaroma, som kan have\\nkarakter af brød, nødder og karamel. Derudover mulig\\naroma af karamel, kandis og brun farin fra forgærede\\nsukkerarter. Fraværende til svag humlearoma. Middel til\\nkraftig vinøs karakter af tørrede frugter fra alkohol og\\nfrugtestere. Fraværende til middel fenolisk krydret\\nkarakter. DMS og diacetyl må ikke forekomme.\\nUdseende: Mørk kobberfarvet til mørk rødbrun. Kraftigt\\ncremefarvet skum. Klar til medium tåget.\\nSmag: Svag til middel maltsmag, som kan have\\nkarakter af brød, nødder og karamel. Derudover mulig\\nsmag af karamel, kandis og brun farin fra forgærede\\nsukkerarter. Fraværende til svag humlesmag. Svag til\\nmiddel humlebitterhed, som oftest kun lige balancerer\\nsødmen. Middel til kraftig vinøs karakter af tørrede\\nfrugter fra alkohol og frugtestere. Alkoholen kan opleves\\nsom kraftig varmende, men må ikke virke sprittet.\\nKrop: Medium til fyldig krop. Kraftig karbonering.\\nEksempler: Rochefort 10, La Trappe Quadrupel, Blå\\nChimay, St. Bernardus Abt 12.\\n\\n12. SYRLIG ØL\\nHistorisk set var det almindeligt, at øl blev surt ved\\nopbevaring. Med nutidens mikrobiologiske kontrol af øl\\ner det dog en sjældenhed. I Belgien fortsætter man dog\\ntraditionen med spontangæring af øl. Under spontan-\\ngæring tilføjer bryggeren ikke en gærkultur, men\\ntillader gær og bakterier fra luften at starte gæringen.\\nDette giver en sur øl med stor kompleksitet. En anden\\nmetode er, at bryggeren tilføjer andre mikroorganismer\\nend en almindelig bryggergær. Andre typer gær- eller\\nmælkesyrebakterier frembringer den sure karakter. En\\ntredje måde at opnå surhed på er at opbevare den\\ngærede øl i lang tid i trætønder, hvor syredannende\\nmikroorganismer kan trænge ind. En fjerde metode er\\nkettle sour, hvor man tilføjer mælkesyrekultur i\\nkedlen/gryden for at syrne urten inden kogning.","vitals":null,"profile":null,"entryFields":[]}]},{"number":12,"name":"Syrlig Øl","styles":[{"code":"12B","name":"BELGISK FRUGT LAMBIC","updated":null,"updatedNotes":null,"notes":"12B. BELGISK FRUGT LAMBIC\\nOG FG Alk.(vol%) IBU EBC\\n1040-72 1000-14 4,2-7,0 15-21 ---","vitals":null,"profile":null,"entryFields":[]},{"code":"12A","name":"GUEUZE LAMBIC","updated":null,"updatedNotes":null,"notes":"12A. GUEUZE LAMBIC\\nOG FG Alk.(vol%) IBU EBC\\n1044-63 1000-10 4,0-8,5 11-23 8-25\\nGueuze lambic er i daglig tale oftest kendt som geuze.\\nØllet er spontangæret og har derved opnået en\\nkompleks smagsprofil. Geuze er kendt ved at være en\\nblandingsøl, der består af frisk lambic blandet med\\nflerårige lambics - typisk blandinger af 3 årgange.\\nGeuze er en markant mere kompleks øl end den rene\\nlambic grundet blandingen af flere årgange, hvilket\\nskyldes udvikling af øllet ved lagring, som fx kan være\\npåvirket af brettanomyces. Trods den komplekse\\nkarakter vil en geuze ofte føles meget frisk, da den er\\ngæret helt ud, har et meget lavt niveau af restsødme og\\nen relativ høj karbonering.\\nHistorisk set er geuze brygget med en stor mængde\\numaltet hvede og pilsnermalt samt ældet humle (typisk\\n3 år gammelt). En klassisk geuze vil være fermenteret\\nmed naturligt forekommet gær og bakterier i ældre\\negefade, der dog ikke efterlader fadkarakter til øllet.\\nHos hjemmebryggere vil øllet typisk være gæret ved en\\nblanding af flere gærtyper, fx saccharomyces,\\npeddicoccus, brettanomyces og lactobacillus. Den\\nældede humle er primært tilsat for en konserverende\\neffekt og efterlader ikke megen bitterhed til selve øllet.\\nAroma: Den komplekse blanding af vildgær og\\nbakterietyper kan give indtryk af grapefrugt, stald,\\nkrydderurter, halm, læder og jordslået kælder. Malt- og\\nhumlearoma bemærkes stort set ikke. DMS og diacetyl\\nmå ikke forekomme.\\nUdseende: Halmgul til ravfarvet. Svagt til kraftigt\\nskum. Let til medium tåget.\\nSmag: Middel til kraftig syrlighed dominerer smagen.\\nSyrligheden stammer hovedsageligt fra mælkesyre og\\nmå ikke være domineret af eddike. Svag til kraftig\\ngrapefrugtkarakter som også kan virke bitter. Indtryk af\\ngræs, krydderurter, træ, stald, læder og frugt kan\\nbidrage yderligere til kompleksiteten. Svag til middel\\nmaltsødme kan balancere syrligheden i større eller\\nmindre grad. Humlesmag må ikke bemærkes.\\nKrop: Medium krop. Medium til kraftig karbonering.\\nEksempler: Tilquin Oude Gueuze, Cantillon Gueuze,\\nBoon Oude Geuze, Gueuze Girardin (sort etiket), Boon\\nGeuze Mariage Parfait.\\nFrugt lambic er en typisk spontangæret øl, der\\nundervejs i fermenteringen tilsættes frugt eller bær.\\nOfte vil basen før frugttilsætning være en geuze eller en\\nlambic. Typiske eksempler på frugt er kirsebær (kriek),\\nhindbær (frambois) eller muscatdruer (druiven lambic),\\nmen andet frugt, fx solbær, fersken, blåbær og abrikos\\nfindes også i kommercielle udgaver. En frugt lambic skal\\nhave en syrlig karakter. Derfor passer de sødede\\nvarianter fra fx Lindemans og St. Louis ikke ind i denne\\nstilart. Ofte er 10-30 % syrlig frugt tilsat for at udbygge\\nkarakteren af øllet – og ikke for at søde øllet. Hvis øllet\\nlagres på træfade for at følge de traditionelle\\nbrygmetoder, skal det foregå i ældre fade, så øllet ikke\\nfår karakter af fadet.\\nBasen for øllet er en stor mængde umaltet hvede og\\npilsnermalt. Derudover anvendes ældet humle for opnå\\nen konserverende effekt, der ikke giver smag eller\\nbitterhed til selve øllet.\\nAroma: Svag til kraftig karakter af det valgte bær eller\\nfrugt. Den komplekse blanding af vildgær og\\nbakterietyper kan give indtryk af grapefrugt, stald,\\nkrydderurter, halm, læder og jordslået kælder. Malt- og\\nhumlearoma bemærkes stort set ikke. DMS og diacetyl\\nmå ikke forekomme.\\nUdseende: Tager ofte farve efter frugten - dog giver\\nikke alle frugter eller bær meget farve. Svagt til kraftigt\\nskum. Let til medium tåget.\\nSmag: Middel til kraftig syrlighed dominerer smagen.\\nSyrligheden stammer hovedsagelig fra mælkesyre og\\nmå ikke være domineret af eddike. Svag til kraftig\\nkarakter af det valgte bær eller frugt. Svag til middel\\ngrapefrugt-karakter, som også kan forekomme bitter.\\nIndtryk af græs, krydderurter, træ, stald, læder og frugt\\nkan bidrage yderligere til kompleksiteten. Svag til\\nmiddel maltsødme kan balancere syrligheden i større\\neller mindre grad. Humlesmag bemærkes ikke.\\nKrop: Medium krop. Medium til kraftig karbonering.\\nEksempler: 3 Fonteinen Kriek, Cantillon Kriek,\\nCantillon Rose de Gambrinus, Cantillon Vigneronne,\\nGirardin Framboise, Girardin Kriek, Oud Beersel Oude\\nKriek Vieille.\\nOBS! Disse nævnes i alfabetisk orden, da de er så\\nforskellige, at de ikke kan rangordnes.","vitals":null,"profile":null,"entryFields":[]},{"code":"12C","name":"FLAMSK RØD","updated":null,"updatedNotes":null,"notes":"12C. FLAMSK RØD\\nOG FG Alk.(vol%) IBU EBC\\n1046-57 1003-12 4,5-6,5 15-25 30-70\\nEn lagret og kompleks syrlig øl med oprindelse i den\\nvestlige del af Flandern, hvor den ofte bliver lagret på\\ntræfade. Flamsk rød sælges både i en ren lagret og\\ndermed meget syrlig udgave, og i en udgave hvor det\\nsyrlige øl er blandet med en sødere frisk øl. Den\\nmarkante forskel mellem flamsk rød og brun er, at den\\nflamsk røde er mere syrlig og holder en vis\\neddikekarakter, mens flamsk brun er mere sød og\\nkaramelagtig.\\nMaltbasen for en flamsk rød består typisk af Vienna-\\nog/eller Münchnermalt kombineret med karamelmalt og\\ntil tider en mængde special B for at opbygge øllets\\nkarakter.\\nØllet lagres typisk på store egefade, der holder på\\nbakteriekulturen, som er med til at give øllet den\\ngenkendelige syrlige karakter. Gennem årene er det\\nlagrede øl blevet blandet med friskere og mere sødligt øl\\nfor at skabe en balance mellem det sure og det søde.\\n\\nDet bliver dog mest anvendt af de større bryggerier i\\ndag for at skabe en konsistent oplevelse af øllet.\\nAroma: Svag til middel syrlig aroma med karakter af\\nmælkesyre og balsamisk eddike. Svag til middel\\nkaramelagtig maltaroma. Svagt til middel niveau af\\nfrugtestere med karakter af tørret frugt og kirsebær. Et\\nsvagt niveau af krydrede fenoler bidrager til\\nkompleksiteten. Humle bemærkes ikke. Fraværende til\\nsvagt niveau af diacetyl. DMS må ikke forekomme.\\nUdseende: Kobberfarvet til mørk rødbrun. Medium til\\nkraftigt skum. Klar til let tåget.\\nSmag: Svag til kraftig syrlig eller sur/sød karakter, som\\nbalanceres af karamelagtig maltsødme. Balancen kan gå\\nbåde i meget syrlig og ret sød retning. Syrligheden\\nopleves kompleks med tydelige indslag af balsamisk\\neddike. Indtryk af kirsebær, appelsin, egetræ (dog ikke\\nbourbon/vaniljeagtig) og peber kan bidrage yderligere\\ntil kompleksiteten. Humlesmag og -bitterhed bemærkes\\nikke.\\nKrop: Let til medium krop. Medium karbonering.\\nEksempler: Rodenbach Grand Cru, Duchesse de\\nBourgogne, Rodenbach Classic.","vitals":null,"profile":null,"entryFields":[]},{"code":"12E","name":"BERLINER WEISSE","updated":null,"updatedNotes":null,"notes":"12E. BERLINER WEISSE\\nOG FG Alk.(vol%) IBU EBC\\n1025-32 1004-06 2,8-3,6 3-8 5-10","vitals":null,"profile":null,"entryFields":[]},{"code":"12D","name":"FLAMSK BRUN/OUD BRUIN","updated":null,"updatedNotes":null,"notes":"12D. FLAMSK BRUN/OUD BRUIN\\nOG FG Alk.(vol%) IBU EBC\\nEn let tysk hvedeøl med oprindelse fra Berlin. Gennem\\nårene fik øllet tilnavnet ”nordens champagne”, da\\nkarakteren er let og elegant. Grundet øllets lave\\nkompleksitet blev det i Tyskland ofte serveret med\\nmulighed for at tilsætte frugtsirup (mit schuss) for at\\ngive øllet mere karakter. Tilsætning af frugtsirup hører\\ndog ikke til i denne kategori.\\nMaltprofilen for øllet er typisk 50 % hvedemalt - som\\ndet er tradition i tysk hvedeøl - mens den resterende\\nmængde ofte er ren pilsnermalt. Der gæres typisk med\\nen overgær kombineret med lactobacillus, men historisk\\nhar man også anvendt brettanomyces.\\nAroma: Svag til middel syrlig aroma med karakter af\\nmælkesyre og citronsaft. Humle bemærkes ikke. DMS\\nog diacetyl må ikke forekomme.\\nUdseende: Lys halmgul til halmgul. Kraftigt og holdbart\\nskum. Let til kraftig tåget.\\nSmag: Ren og syrlig smag med karakter af mælkesyre\\nog citronsaft. Svag brødagtig og sødlig maltsmag.\\nHumle bemærkes ikke.\\nKrop: Let krop. Kraftig karbonering.\\nEksempler: Kindl Berliner Weisse, Mikeller Drink’in\\nBerliner.\\n1046-74 1008-12 5,0-8,0 15-25 30-70\\nEn kompleks maltet og syrlig øl, der oprinder fra den\\nøstlige del af Flandern, hvor den typisk bliver lagret på\\nstålfade. Øllet adskiller sig fra flamsk rød ved at være\\nmere maltsød og mindre syrlig. Typisk lagres og blandes\\nøllet for at opbygge en mere kompleks karakter og for\\nat få mere frisk øl i blandingen, der bringer den syrlige\\nkarakter i baggrunden.\\nMaltbasen for en oud bruin er typisk store mængder\\npilsnermalt, hvortil der tilsættes rimelige mængder\\nkaramelmalt for at opbygge den sødelig karakter i øllet.\\nTypisk anvendes en kontinental humle med lav\\nalphasyre, der sikrer, at øllet ikke får for megen\\nhumlekarakter. Gærmæssigt anvendes der typisk både\\nsaccharomyces og lactobacillus, der er med til at give\\nøllet den forventede karakter.\\nAroma: Middel til kraftig maltaroma med karakter af\\nkaramel, kiks og brød. Svag syrlig aroma med karakter\\naf mælkesyre. Svagt til middel niveau af frugtestere\\nmed karakter af tørret frugt og kirsebær. Et svagt\\nniveau af krydrede fenoler bidrager til kompleksiteten.\\nHumle bemærkes ikke. Fraværende til svagt niveau af\\ndiacetyl. DMS må ikke forekomme.\\nUdseende: Kobberfarvet til mørk rødbrun. Medium til\\nkraftigt skum. Klar til let tåget.\\nSmag: Svag til middel syrlig eller sur/sød karakter, som\\nbalanceres af karamelagtig maltsødme. Balancen går\\novervejende i en sød retning. Indtryk af kirsebær,\\nappelsin og peber kan bidrage yderligere til\\nkompleksiteten. Humlesmag og -bitterhed bemærkes\\nikke.\\nKrop: Let til medium krop. Medium karbonering.\\nEksempler: Liefmans Goudenband, Liefmans Oud\\nBruin, Petrus Oud Bruin.","vitals":null,"profile":null,"entryFields":[]},{"code":"12F","name":"GOSE","updated":null,"updatedNotes":null,"notes":"12F. GOSE\\nOG FG Alk.(vol%) IBU EBC\\n1036-50 1006-10 4,2-5,3 5-12 5-10\\nHistorisk tysk hvedeøl, der stammer fra området\\nomkring Goslar. Øllet er kendt ved at have et saltet\\npræg, der tydeligt adskiller det fra berliner weisse.\\nHistorisk set blev Gose ikke brygget syrlig, men grundet\\nmanglende rendyrkning af gær og fermentering i åbne\\nkar blev Gose hurtigt syrligt – specielt under transport\\ntil andre byer i Tyskland. Gose skulle drikkes meget\\nfrisk. Den Gose, som vi kender i dag, er meget lig den,\\nsom blev drukket i Leipzig, hvor øllet havde syrnet\\nunder transport fra Goslar. I dag er øllet dog mere\\nbalanceret, da det sjældent er spontangæret.\\nEn gose er typisk brygget på hvede- og pilsnermalt -\\nligesom en berliner weisse. Dog anvendes der typisk\\nkorianderfrø og salt i små mængder for at give øllet en\\nanden karakter end berliner weisse. Det saltede præg\\nkendes ofte som havsalt eller rent salt (frem for at have\\nindtryk af mange andre mineraler, som kan forekomme\\ni meget af det salt, der sælges som gourmetsalt i dag).\\nAroma: Svag til middel maltaroma med karakter af\\nbrød. Humle bemærkes ikke. Frugtig syrlig lugt som kan\\nminde om citrusfrugt. Stenfrugtaroma kan også\\nforekomme (fx abrikos, fersken, blommer og kirsebær).\\nFraværende til svag karakter af koriander.\\nUdseende: Lys halmgul til lys gylden. Moderat til\\nkraftigt lyst skum. Svagt til kraftigt tåget.\\nSmag: Svag til moderat brødagtig maltsmag.\\nFraværende til svag bitter ikke-tydelig humlekarakter.\\nSvagt til moderat præg af frugtestere - specielt\\nstenfrugt og citrus. Svag til moderat syrlig, hvor syren\\nbalancerer malten. Knap mærkbar til moderat saltsmag.\\nSyrlig eftersmag.\\nKrop: Let til medium krop. Kraftig karbonering.\\nEksempler: Bayerischer Bahnhof Leipziger Gose,\\nHaandbryggeriet Drofn Gose, Westbrook Gose, Brekeriet\\nBeer Whatever Gose, Mohawk Anything Gose.\\n\\n13. HISTORISKE DANSKE ØL\\nKategorien historiske øl er et forsøg på at opretholde\\nkendskabet til tidligere tiders traditionelle danske øl.","vitals":null,"profile":null,"entryFields":[]}]},{"number":13,"name":"Historiske","styles":[{"code":"13A","name":"SKIBSØL","updated":null,"updatedNotes":null,"notes":"13A. SKIBSØL\\nOG FG Alk.(vol%) IBU EBC\\n1018-60 1005-24 1,7-4,8 10-50 15-60\\nEn unik traditionel dansk overgæret, normalt\\nalkoholsvag, mørk øltype med relativ kraftig humlesmag\\nog brygget på røgmalt. Skibsøl fandtes i flere urtstyrker,\\nbl.a. marineøl, kahytsøl og vestindisk skibsøl, som pga.\\ndet høje humleindhold kunne holde den lange sørejse til\\nVestindien. Skibsøl har været en del af provianten\\nombord på de danske skibe og har været et\\nkærkomment supplement til den daglige diæt ombord.\\nTraditionelt stammer syrligheden hovedsageligt fra\\nbrettanomyces og mælkesyre. Undertiden har lagringen\\nbidraget til en mælkesyre-fermentering, som har givet\\nøllet en syrlig, frisk og tørstslukkende karakter.\\nAroma: Fraværende til svag maltaroma. Middel til\\nkraftig humlearoma. Alle humletyper tillades. Svagt til\\nkraftig røgaroma. Fraværende til svagt niveau af DMS\\nog diacetyl.\\nUdseende: Gylden til mørkebrun. Medium til kraftigt\\nskum. Klar til let tåget.\\nSmag: Svag til kraftig røgsmag. Fraværende til kraftig\\nsyrlighed, som kan dominere smagen. Må ikke være\\ndomineret af eddike. Kraftig maltsødme kan balancere\\nsyrligheden i større eller mindre grad. Fraværende til\\nsvag humlesmag med middel efterbitterhed.\\nKrop: Let til medium krop. Kraftig karbonering.\\nEksempler: Refsvindinge skibsøl.","vitals":null,"profile":null,"entryFields":[]},{"code":"13B","name":"HVIDTØL","updated":null,"updatedNotes":null,"notes":"13B. HVIDTØL\\nOG FG Alk.(vol%) IBU EBC\\n1020-50 1014-20 0,8-4,0 10-50 15-60\\nEn traditionel dansk ølstil der frem til 1930 var den\\nmest udbredte ølstil i Danmark. Traditionelt hvidtøl kan\\nbåde være lyst og mørkt, er alkoholsvagt og har\\nmaltsødme – dog ikke som nutidens sukkersøde nisseøl.\\nHvidtøl drikkes friskt allerede en uge efter brygningen.\\nHvidtøl blev fremstillet i op til 4 forskellige urtstyrker -\\ntypisk havde prima hvidtøl den kraftigste urtstyrke.\\nAroma: Fraværende til svag maltaroma. Svag til middel\\nhumlearoma. Alle humletyper tillades. Fraværende til\\nsvagt niveau af DMS og diacetyl.\\nUdseende: Gylden til mørkebrun. Kraftigt skum. Klar til\\nlet tåget.\\nSmag: Medium til kraftig maltsødme. Fraværende til\\nsvag humlesmag med middel efterbitterhed.\\nKrop: Let til medium krop. Kraftig karbonering.\\nEksempler: KB Hvidtøl, Ceres Jule hvidtøl.\\n\\n14. SPECIALØL\\nBemærk, at denne kategori ikke er en kategori, hvor alt\\ner tilladt, men en kategori, hvor det gælder om at\\nforny/løfte/komplementere en klassisk stilart ved brug\\naf tilsætning(er).","vitals":null,"profile":null,"entryFields":[]}]},{"number":14,"name":"Specialøl","styles":[{"code":"14C","name":"TRÆLAGRET ØL","updated":null,"updatedNotes":null,"notes":"14C. TRÆLAGRET ØL\\nOG FG Alk.(vol%) IBU EBC\\n- - - - -","vitals":null,"profile":null,"entryFields":[]},{"code":"14A","name":"FRUGT-/GRØNTSAGSØL","updated":null,"updatedNotes":null,"notes":"14A. FRUGT-/GRØNTSAGSØL\\nOG FG Alk.(vol%) IBU EBC\\n- - - - -\\nEn harmonisk forening af frugt/grønt og øl. Den\\ngrundlæggende øl skal følge en klassisk stilart, og i\\nkonkurrencer skal både stilart og tilsætning angives.\\nBemærk, at de kommercielle bryggerier - og dermed\\neksemplerne - sjældent går efter at ramme en specifik\\ngrundlæggende stilart.\\nAroma: Øllet skal følge den grundlæggende stilart. Den\\nvalgte tilsætning skal bemærkes og samtidig være i\\nharmoni med øllet. Forskellige tilsætninger kan være\\nmere eller mindre markante i deres karakter.\\nUdseende: Farve og skum skal følge den\\ngrundlæggende stilart, men den valgte tilsætning kan\\nafspejles.\\nSmag: Øllet skal følge den grundlæggende stilart. Den\\nvalgte tilsætning skal bemærkes og samtidig være i\\nharmoni med øllet. Forskellige tilsætninger kan være\\nmere eller mindre markante i deres karakter.\\nKrop: Krop og karbonering skal følge den\\ngrundlæggende stilart.\\nEksempler: Wittekerke Rosé (wit med hindbær),\\nBrasserie de Silly Pink Killer (belgisk blond med pink\\ngrape), Herslev Asparges (weissbier med asparges).\\nØl lagret på træfade eller –spåner. Der kan være noter\\nfra spiritus enten fra tidligere brug af fadet, eller hvis\\nspånerne har trukket i det. Den grundlæggende øl skal\\nfølge en klassisk stilart og fungere harmonisk med\\ntrækarakteren. I konkurrencer skal den grundlæggende\\nstilart angives.\\nAroma: Øllet skal følge den grundlæggende stilart.\\nTrælagring skal bemærkes og samtidig være i harmoni\\nmed øllet.\\nUdseende: Farve og skum skal følge den\\ngrundlæggende stilart.\\nSmag: Øllet skal følge den grundlæggende stilart.\\nTrælagring skal bemærkes og samtidig være i harmoni\\nmed øllet.\\nKrop: Krop og karbonering skal følge den\\ngrundlæggende stilart.\\nEksempler: Mikkeller George Barrel Aged (imperial\\nstout på forskellige træfade), Harviestoun Ola Dubh\\n(imperial stout på røget whiskyfad).","vitals":null,"profile":null,"entryFields":[]},{"code":"14D","name":"ANDRE RØGØL","updated":null,"updatedNotes":null,"notes":"14D. ANDRE RØGØL\\nOG FG Alk.(vol%) IBU EBC\\n- - - - -","vitals":null,"profile":null,"entryFields":[]},{"code":"14B","name":"KRYDRET ØL","updated":null,"updatedNotes":null,"notes":"14B. KRYDRET ØL\\nOG FG Alk.(vol%) IBU EBC\\n- - - - -\\nEn harmonisk forening af krydderier og øl. Den\\ngrundlæggende øl skal følge en klassisk stilart, og i\\nkonkurrencer skal både stilart og tilsætninger angives.\\nJuleøl, hvor fx appelsinskal indgår sammen med\\nkrydderier, hører til i denne stilart. Bemærk, at de\\nkommercielle bryggerier - og dermed eksemplerne -\\nsjældent går efter at ramme en specifik grundlæggende\\nstilart.\\nAroma: Øllet skal følge den grundlæggende stilart. Den\\nvalgte tilsætning skal bemærkes og samtidig være i\\nharmoni med øllet. Forskellige tilsætninger kan være\\nmere eller mindre markante i deres karakter.\\nUdseende: Farve og skum skal følge den\\ngrundlæggende stilart, men den valgte tilsætning kan\\nafspejles.\\nSmag: Øllet skal følge den grundlæggende stilart. Den\\nvalgte tilsætning skal bemærkes og samtidig være i\\nharmoni med øllet. Forskellige tilsætninger kan være\\nmere eller mindre markante i deres karakter.\\nKrop: Krop og karbonering skal følge den\\ngrundlæggende stilart.\\nEksempler: Herslev Stjernebryg (old ale med\\nstjerneanis og andre julekrydderier), Grauballe Enebær\\nStout (moderne stout med enebær), Skands Esrum\\nKloster (old ale med blandede krydderier), Thisted Porse\\nGuld (helles bock med porse), Hornbeer Viking Chili\\nStout (imperial stout med chili).\\nØl brygget med røgmalt, og som falder uden for\\nstilarten klassisk røgøl. En harmonisk forening af røg og\\nøl. Den grundlæggende øl skal følge en klassisk stilart,\\nsom i konkurrencer skal angives.\\nAroma: Øllet skal følge den grundlæggende stilart.\\nRøgen skal bemærkes og samtidig være i harmoni med\\nøllet.\\nUdseende: Farve og skum skal følge den\\ngrundlæggende stilart.\\nSmag: Øllet skal følge den grundlæggende stilart.\\nRøgen skal bemærkes og samtidig være i harmoni med\\nøllet.\\nKrop: Krop og karbonering skal følge den\\ngrundlæggende stilart.\\nEksempler: Thisted Limfjordsporter (baltisk porter),\\nSchlenkerla Weizen Rauchbier (weissbier) og Ur-Bock\\nRauchbier (doppelbock), Jacobsen Porter (porter).\\n\\nStilartsdefinitioner 2022 - 1. udgave","vitals":null,"profile":null,"entryFields":[]},{"code":"14E","name":"ANDRE TILSÆTNINGER","updated":null,"updatedNotes":null,"notes":"14E. ANDRE TILSÆTNINGER\\nOG FG Alk.(vol%) IBU EBC\\n- - - - -\\nØl med tilsætninger (fx kaffe, chokolade, honning og\\nhyldeblomst), der falder uden for frugt, grøntsager,\\nkrydderier, krydderurter, træ og røg - eller som\\nkombinerer flere typer tilsætninger. Malt, humle og gær\\ner ikke at betragte som tilsætning. Øllet skal være\\ndomineret af en klassisk stilart, og i konkurrencer skal\\nbåde stilart og tilsætning angives. Bemærk, at de\\nkommercielle bryggerier - og dermed eksemplerne –\\nsjældent går efter at ramme en specifik grundlæggende\\nstilart. (Juleøl, hvor fx appelsinskal indgår sammen med\\nkrydderier, hører til i stilarten krydret øl.)\\nAroma: Øllet skal følge den grundlæggende stilart. Den\\neller de valgte tilsætninger skal bemærkes og samtidig\\nvære i harmoni med øllet. Forskellige tilsætninger kan\\nvære mere eller mindre markante i deres karakter.\\nUdseende: Farve og skum skal følge den\\ngrundlæggende stilart, men den valgte tilsætning kan\\nafspejles.\\nSmag: Øllet skal følge den grundlæggende stilart. Den\\neller de valgte tilsætninger skal bemærkes og samtidig\\nvære i harmoni med øllet. Forskellige tilsætninger kan\\nvære mere eller mindre markante i deres karakter.\\nKrop: Krop og karbonering skal følge den\\ngrundlæggende stilart.\\nEksempler: Mikkeller Beer Geek Brunch (imperial stout\\nmed kaffe), Fraoch Heather Ale (engelsk pale ale med\\nlyng), Youngs Double Chocolate Stout (sweet stout med\\nchokolade), Svaneke Liquorice Stout (sweet stout med\\nlakrids).","vitals":null,"profile":null,"entryFields":[]}]}]}', FALSE, NULL);
