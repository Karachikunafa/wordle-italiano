// Hand curation applied on top of the automatic extraction.
// Every word listed here is still validated against dictionary-it: a word that
// the Hunspell dictionary does not generate is dropped and reported.

const words = (s) => s.trim().split(/\s+/).filter(Boolean);

/** Offensive, vulgar, sexual, slur or otherwise not family-friendly (any length). */
export const OFFENSIVE = new Set(words(`
cazzo cazzi merda merde porno troia troie negro negri negra negre froci frocio fighe figa fica fiche puttana puttane
stronzo stronza stronzi stronze coglione coglioni culo culi tette zizze sega seghe pippa pippe vaffa pirla cacca
piscio scopare scopata orgia orgie vulva pene peni vagina anale anali sesso sessi nazi nazista mafia mafie mafioso
cosca cosche droga droghe drogato ebreo ebrei ebrea ebree zingaro zingari zingara terrone terroni checca checche
lesbica lesbo trans bastardo bastarda porco porca porci sfiga sfigato fighi coito pirla zozza zozze zozzo sozzo
lorde lordo cagna cagne vacca vacche fesso fessa beota tonto tonta scemo scema sceme scemi idiota idioti cretino
cretina deficiente imbecille ritardato puzza puzze gobbo gobba obeso obesa obesi lager gulag golpe mitra mitra
razza razze islam ostia ostie bestemmia suicidio stupro stupri boia omicida ammazza uccidi crepa crepi drogata
cocaina eroina canna canne spinello sbirro sbirri bordello casino gnocca gnocche minchia minchie fottuto fottere
`));

/** Function words, auxiliaries, truncated/archaic forms, Latin, irregular past tenses. */
export const STOPWORDS = new Set(words(`
della delle dello dalla dalle dallo degli dagli nella nelle nello negli sulla sulle sullo sugli anche hanno siamo
siano siete sanno vanno erano altre altra altri quali possa abbia posso avrei sarei stava stavo stavi disse desso
ancor tiene debba ossia dando direi sarai avrai leggo diamo avide omani colui tengo aggio ibero aster porsi oschi
diede dissi siate nient tenga volle andai salgo diano vinse tendo osato ovvie visse cadde dimmi foste colgo dammi
eppur sappi dirai darei imani atemi ischi lesse egual iberi sovra smise muori summa ruppe ruppi tolgo odano colei
seppe muoio olore fummo colga parve uscia darai duole tenne porse salga tolga donde tolse vissi colse sorse demmo
valgo volli digli volse vinsi debbo dicci tenni punse vammi bevve finse cinse dolse begli giuso supra ugual lungi
omnia mundi essai culpa vitae facto ratio modus labor lumen mater pater rigor furor timor color vapor minor alter
odono espii muoia diate omine regge legga desse diedi parso sorto valso eluso evase elise elisi rovai avolo avola
avole avoli quare icono steri milio rezzo rezzi rance rande accia acile ostro ostri omano omana omane omore emico
emici emina emule ulite uliti umici alite alide alida irica orice modio gnosi edemi urico ovoli agone cesio ethos
lasco ganzo oculo termo rebbi esani filze urato urati grifo peplo cippo ranno lombo lombi lazzo osmio tanca ronca
tange libre siche iloti imati cuoia verro ogive magno curia ubbia pardi gauss ceffo ceffi stico topoi meato ridia
flati olona loden spett nessi altea parie fovea omone osche benna passe eduli burbe uccel esoso esosi esose ardue
achea mosci cucco nisba omasi omaso anone unari acili cosso azera ganga ganda ridda venia sonar fonia gnome tacce
grige calia nassa ligio serto vallo emise affar sales trait natia egida latti nesto iroso prono ebbre reste ebbro
tropo ritto canea logia ebeti ebete paoli broda paria esodi achei atona atone tigna tenia balsa oltre laude crono
vitro sunna pione panta turbe alare mecca ionio tosco boemo italo anglo umbro umbra umbri umbre sardo celta celte
celti curdo belga belgi egizi inuit bantu india greci greco turco arabo araba arabi arabe russe russo russi serba
basco irata irate irati
`));

/** Foreign words we do not want as daily answers (fine as guesses). */
export const FOREIGN = new Set(words(`
email super ebook staff flash trend stage enter focus stand start match cover mouse metal input cross modem scout
login round model range front coach tapis frame suite shirt space dance timer blitz sound zombi scoop manga cache
toner promo beige toast blues tutor plaid badge verve drive rouge score cargo slang bingo colon pivot pants trust
oscar bluff motel notes ranch squat sniff strip pesos stars igloo hertz blush queen batch cream grill nobel gaffe
harem golem macho troll indie retro macro ultra psico tecno neuro proto bacon dimmi sigma polis
`));

/**
 * Common, family-friendly 5-letter words added by hand (nouns, adjectives,
 * infinitives, common plurals). Validated against dictionary-it at build time.
 */
export const EXTRA_ANSWERS = words(`
abaco abate abete abile abito abiti abuso acaro acero aceto acido acini acino acqua acuto addio aereo afoso agata
agave agile aglio agire aiuto aiuti alato alghe alibi alice alici alito alone altro amaca amaro amare amato amica
amici amico amido amore ampio anice anima animo annuo ansia antro aorta apice apnea arare arena arido arnia aroma
asilo asino aspro astro atomo atrio audio aureo avena avere avido avaro avvio azoto
babbo bacca bacio bagno baita balia ballo banca banco banda barba barca basso baule beato becco belva bello
benda bimbo bimba bimbi birra bivio bocca bolla bollo borgo borsa bosco botte bozza brace brano bravo brava breve
brina brodo bruco bruno buffo bugia bulbo buono burro busta busto
cacao cacio calce caldo calle calma calmo calvo calza calze campo campi canoa canto capra carne carro carri carta
carte casco cassa casto causa cauto cavia cedro cella cenno cento ceppo cervo cesto chilo cielo cifra cigno cigni
circo clima cloro cocco colla collo colle colpo colto conca conto corda corno corpo corsa corso corte corto corvo
cosmo costa cotto cozza cozze crema creta croce crudo cuoco cuoio cuore culla cuneo curva
danza dardo dazio delta denso dente denti detto dieci dieta disco ditta dolce dolci donna dorso dosso dotto drago
duomo
ebano edera elica erede eremo esame esile esito esodo epoca epica estro etica etico etnia evaso
falce falco falso fango fanti farro fante farsa fasce fatto fauna felce felpa ferro festa fetta fiaba fiabe fiato
fibra fichi fieno fiera fiero fiore fiori firma fiume fiumi flora fobia folla folle fondo fonte forma forno forte
forza fossa fosso frana frase frate freno frode fungo fuoco furbo furia furto fusto figli
gallo gamba gambe gambo gamma gatto gatti gelso gemma genio gente germe gesso gesto ghisa ghiro giada gioco gioia
giogo gnomo goffo golfo gomma gonna gorgo grado grano grato grave grido grumo guado guaio guida gusto gusci
icona idolo ilare isola istmo
lacca ladro landa lardo largo lasso latta latte lauro leale legge legno lemma lenza lento leone lepre lesso letto
lieve lieto lince linea linfa litro lotta lotto luogo lusso lutto libro libri
magia magma magro malga malta malva mamma manna manto manzo mappa marea marmo marzo massa masso mazzo mazza medio
melma mensa menta mente mento merce merlo mesto metro mezzo micio miele mille milza mirto miope misto molla molle
mondo monte monti morbo morsa morso mosca mosto motto mucca multa museo mossa
nanna nervo nesso netto ninfa ninna nonna nonno nonne nonni norma notte nozze nuoto nuovo nullo nuora
obolo odore oliva olive olivo ombra omero onere onore opaco opale opera orafo orale orata orcio ormai ovale ovest
ovile ozono ovvio
pacco padre paese palco palio palla palma palmo panca panda panna panno pappa parco parte passo pasta pasto patio
pausa pazzo pegno pelle penna penne perla perno perso pesca pesce pesci peste pesto petto pezzo piano piana picco
piede piedi pieno pieve pigna pigro pinna pinta pista pizza pizzo plebe podio poema poeta polpo polso pollo pompa
ponte porta porte porto porro posta prato prati prete primo prole prosa prova pugno pulce punto punta
quota
radar radio ragno rango razzo reale reame regno resto retta ricco rione risma ritmo rocca rombo rosso rospo rotta
rotto rozzo ruolo ruota ruote rullo ruspa
sacco sacro sagra salmo salsa salto salve santo sarto sasso sauna scafo scala scale scalo scena scopa scudo scuro
scusa secco sedia sedie segno selva sella senso serie serra sesto sette siepe siero sigla soave socio sodio sogno
sogni soldo somma sonno sopra sorso sorte sosta spada spago spesa spiga spina spola sposa sposo sposi stare stato
stima stufa succo suino suono suoni suora svago serio seria sfida sfera
tacco talco talpa tango tanfo tappa tappo tasca tassa tasto tatto tazza tenda tende tenue terme terra terso testa
tetto tigre tinta tinto tonno torre torri torso torta torte torto tosse totem trama trave treno trono trota truce
tuffo tulle tuono turno tutto tondo tonda
udito ulivo umido umile umore unico unire unito usare usato uscio utile
valle vanga vanto vasca vasto vello verbo verde verme verso vespa vetro vetta vezzo viale vigna villa vinto viola
vista visto vitto vizio volpe volto vuoto vacuo
zaino zampa zampe zappa zebra zecca zenit zitto zoppo zucca zuppa zolla zolfo zinco
`);

/** Second hand-picked batch (less frequent in the corpus but well known). */
export const EXTRA_ANSWERS_2 = words(`
aiola aneto arpia asola badia balze bende bilia bioma bosso cobra callo carpo cetra chela ciuco cruna culmo daino
dalia desco diodo drupa fasto fauno fiala ficus fiele gazza gerla giara gilda gleba gramo iodio larva lapis libra
lisca liuto lonza madia nappa nardo nembo nerbo niveo nocca obice ogiva onice piolo polca prora pruno purea putto
ribes rodeo rumba samba selce stelo stola taiga tarme tarso tibia tiara tilde tinca tordo ugola upupa verza viole
zanna zuffa abati aceri agavi ambre anici aorte apnee baite boati bluse busti cappe corni crete crini cunei dardi
dorsi duomi ebani eremi esodi faide felci fieni gamme gelsi ghiri gnomi golfi greti lauri lepri liane malve mieli
milze mirti mosti oboli orafi pegni perni petti pievi porri prose reami risme rospi selve sieri sidri spole stufe
sunti troni velli
`);

/** Third batch: common inflected nouns/adjectives picked from the corpus ranking. */
export const EXTRA_ANSWERS_3 = words(`
volta media nuova nuove nuovi pochi buona primi bella tante fatti punti testo poche parti lunga prime scopo piena
posti varie sorta certa costo certi costi spazi danno lista belle pezzi mezzi studi conti presa buoni tardi terza
corsi certe prese testi fondi bassa molta dubbi piani danni ferma buone belli mezza fermo inizi rossa calda suolo
larga tasso volti versi fisso pieni bravi cambi ricca gusti copia bassi gravi fermi patto piene fissa terzi bando
privo tocco fogli panni letti scopi preda masse lenta vuota falsi lenti priva vasta netta varia regia tagli ritmi
buchi scura premi veste grida ponti rosse vuoti piega degna saggi marca secca stili mutuo odori finto caldi privi
sfogo poeti fitta ascia serva unite barra pazzi letta folli fissi bagni pasti animi esiti ovvia scuri salti bolle
lanci turni corti saldo pregi cieca galla rotte birre santi scure solco tetti stadi fiere laica mista degni bandi
grigi ladri pazza densa mutui sacra fieri bande mezze vinti cinta piaga botta tinte targa legna doppi saldi cuoca
scavi diari salse vaste misti netti magra cotta briga balzo colmo ville sorda patti oneri fasci sordi furbi colte
lucro rampa cotti pigri buffa balli rissa razzi curvo sante folte legni laici fitti maghi elogi coppa regni crude
vasti sacca gatta lotti tacca polli rozzi lieti folta magri cloni pazze socia pigra massi frodi pizze mazzi turbo
grana scavo coppe zitta bulli bimbe polpa esuli morsi botti suola buffe crudi ceste boria pacca pezze muffe volpi
magie soffi ceppi tondi grumi tonfo suini galli paste muffa travi roghi prede lussi rulli garza falda vispa fiuto
conio tappi cesti tassi metro
`);

/** Accented answers: stored without accent, displayed with it. */
export const ACCENTED_ANSWERS = words(`
città virtù bontà pietà caffè tribù unità viltà beltà lassù lillà bambù paltò rondò bignè
`);

/** Lemmas from the frequency list that we keep even if short on corpus rank. */
export const AUTO_CUTOFF_WORD = "vispo";
