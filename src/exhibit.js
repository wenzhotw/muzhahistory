const $=(q,n=document)=>n.querySelector(q), $$=(q,n=document)=>Array.from(n.querySelectorAll(q)), cap=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x)), mix=(x,y,t)=>x*(1-t)+y*t;
let english=false,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const t=(a,b)=>'<span class="z" lang="zh-Hant">'+a+'</span><span class="e" lang="en">'+b+'</span>', l=(a,b)=>english?b:a;
function path(d,w=24){return '<svg class="icon" viewBox="0 0 '+w+' 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'}
const ico={
 book:path('M3 4Q8 3 12 6Q16 3 21 4V19Q16 18 12 21Q8 18 3 19ZM12 6V21'),
 map:path('M2 6L8 3L16 6L22 3V18L16 21L8 18L2 21ZM8 3V18M16 6V21'),
 boat:path('M2 14L9 15H24L30 12L27 17Q26 18 22 18H8Q4 18 2 14ZM8 14Q9 9 12 9H18Q21 9 22 15M12 9Q14 11 14 14M25 15L21 3M2 21Q6 19 10 21T18 21T26 21',32),
 sun:path('M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.5 6.5M17.5 17.5L19 19M5 19L6.5 17.5M17.5 6.5L19 5'),
 plus:path('M5 12H19M12 5V19'),minus:path('M5 12H19'),close:path('M5 5L19 19M5 19L19 5'),
 fit:path('M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15M9 12H15M12 9V15'),
 full:path('M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15'),
 menu:path('M2 7H24M2 16H24',26),play:'<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3L20 12L6 21Z"/></svg>',
 cube:path('M12 2L22 7V17L12 22L2 17V7ZM2 7L12 12L22 7M12 12V22M7 4.5L17 9.5'),
 eye:path('M2 12Q12 -2 22 12Q12 26 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12'),
 pause:path('M8 5V19M16 5V19')};
const badge='<svg class="crest" viewBox="0 0 58 54" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.6" aria-hidden="true"><path d="M5 30C3 16 14 4 29 4S55 16 53 30M3 31L16 15L27 28L37 13L54 33M10 30L16 22L21 28M26 32L37 19L46 30M31 32L39 25M6 35Q15 31 27 35T52 35M8 40Q18 36 28 40T49 40M14 45Q23 42 31 45T44 45M22 49Q28 48 34 50"/><circle cx="26" cy="15" r="3.5" fill="currentColor" stroke="none"/></svg>';
const credit=t('製作人　政大日文系雙主修人工智慧　何則文','Produced by HO, Tse-Wen · Double major in Japanese and Artificial Intelligence, NCCU');
const stamp='<b class="stamp" aria-hidden="true">木<br>柵</b>';
const rooms=[
 ['home','展覽入口','Entrance','1765 – 1895'],
 ['valley','溪谷與聚落','The valley in relief','3D'],
 ['stockade','木柵的名字','The name Muzha','1792'],
 ['deed','十四大員的店','A shop for fourteen dollars','1792'],
 ['house','屋簷下的生活','Under the eaves','3D'],
 ['voyage','沿溪而上','A river voyage','1867'],
 ['landing','政大消失的渡口','The lost landing at NCCU','1924'],
 ['maps','古今地圖室','Then and now','GIS'],
 ['archive','史料典藏室','The reading room','1765 – 1924']
];
function source(k,a,b){return '<a class="source" href="'+urls[k]+'" target="_blank" rel="noopener noreferrer">'+t(a,b)+'</a>'}
function evidence(i){return '<span class="evidence evi'+i+'">'+['',' '+t('史料記載','In the records'),' '+t('研究推定','Interpretation'),' '+t('藝術復原','Artistic reconstruction')][i]+'</span>'}
const eras=[
 ['1765','待老坑的山林','Who held the hills?','一紙給墾記錄，把原住民族的土地權利寫進木柵的歷史。陳文選與賴士滿合資，向雷朗社業戶君孝仔取得待老坑山林的開墾權。','An agreement in Dailaokeng records Indigenous rights to the hills. Chen Wenxuan and Lai Shiman pooled their resources to secure cultivation rights from Junxiaozai, a landholder of the Leilang community.','village','給墾記錄','Land rights'],
 ['1792','街邊一間草店','A shop inside the gate','從南邊隘門進去，數到第四間，就是天池要賣的店。街在西邊，埤塘在東邊。沿著這兩條線，能推想街屋的朝向。','Four doors in from the south gate stood Tianchi’s shop. With the street to its west and a pond to the east, the deed gives us the direction its front door faced.','shop','店契錄文','Shop deed'],
 ['1837','四十二份半的山埔','Forty-two and a half shares','大坑庄約在今天的貓空一帶。張家族人把開墾費用與山埔分成四十二份半，現耕田各自管理，按收穀量提撥公費。','In Dakeng, near today’s Maokong, members of the Zhang family divided hillside land and expenses into 42½ shares. They managed their fields individually and contributed grain according to the harvest.','hill','大坑合約','Dakeng agreement'],
 ['1867','竹林間的水路','A passage through bamboo','從梘尾乘小船上行，穿過急流，水忽然平了。科伯希記下兩岸的竹林、耕地和一座染布的小村。點地名，沿著溪找路。','Above the aqueduct at Jingmei, rapids gave way to clear, quiet water. Henry Kopsch recorded bamboo, cultivated fields and a village where cloth was being dyed. Select a place to follow the creek.','kopsch','航行原刊','Voyage account'],
 ['1894','保儀路上的信仰','A temple on Baoyi Road','光緒二十年，木柵集應廟在今天的保儀路現址建廟。日治時期增建，戰後又因道路拓寬重建。今天的二層樓外觀，已經歷幾代更迭。','Jiying Temple was built on its present Baoyi Road site in 1894. It was expanded during Japanese rule and rebuilt after the war when the road was widened. The two-storey structure seen today came much later.','temple','區誌中的集應廟','Temple history'],
 ['1904','紙上河谷','The valley on paper','把一比二萬的《臺灣堡圖》鋪到地形上。順著曲折的水路讀「木柵」和「渡船頭」。這是日治初期的測繪，距清治結束九年。','The 1:20,000 Taiwan Fort Map lies over a relief model. Trace the stream between 木柵 and 渡船頭. The survey dates to early Japanese rule, nine years after Qing rule ended.','1904','明治版臺灣堡圖','1904 Fort Map'],
 ['今日','今天的溪岸','The river today','開啟現代地圖，尋找政治大學、道南橋和動物園。比較一百多年前的河彎，會發現一部分水路已經成了校園。','Find the campus, Daonan Bridge and Taipei Zoo on the present-day map. A comparison with the old bends reveals that parts of the campus were once in the stream.','riverplan','河道調查','River survey']
];
const markers=[
 ['梘尾','Jingmei',.159,.543,'一座讓水越過溪的木梘，曾架在梘尾。船可以從渡槽下通行。','A timber aqueduct carried irrigation water across the creek. Boats passed underneath.','irri'],
 ['木柵街','Muzha St.',.580,.56,'街屋背後的埤塘，是研究者將早期街市推定在木柵市場附近的重要線索。','A pond behind the shops is a clue placing this street near the present market.','shop'],
 ['渡船頭','Landing',.655,.728,'今天的政大體育館和渡賢橋附近，曾有山貨轉手、船隻停靠的市集。','Mountain produce changed hands near today’s NCCU gymnasium and Duxian Bridge.','ferry'],
 ['頭重溪','Touchongxi',.696,.267,'地方也稱頭廷魁。往深坑的路與水路在今天的動物園一帶交會，吸引商旅歇腳。','Also called Toutingkui. Traders stopped near today’s zoo, where the road to Shenkeng met the water route.','geo']
];
const buildings=[
 ['街屋','Shop','一間店，兩座屋身','A shop in two sections','依照 1792 年的店契，前間臨街，後間靠埤，兩旁都是鄰店。試著揭開屋頂，從前間走到屋後，再切換到契約視圖，只留下有文字依據的關係。','The 1792 deed puts one section by the street, the other toward the pond, with shops on both sides. Lift the roofs or switch to the deed view to isolate the relationships recorded in writing.','店契有記載兩進。中間留空採光、櫃臺、竹籃與家具依同類建築推想。','Two sections are documented. The light well, counter, baskets and furniture are conjectural.','shop','store'],
 ['草寮','Hut','綁在竹木上的一片屋簷','A roof of bound grass','一座簡易的草寮，最先要擋住的是風雨。把視角降到簷下，看看竹木柱如何撐住大幅向外伸出的草頂。','A shelter starts with keeping out rain. Lower the view to see how posts carry a thatched roof well beyond the walls.','參考乾隆時期臺灣住居記錄，構架與屋幅為示意。','A period housing study informs this model. The frame and proportions are illustrative.','hack'],
 ['土埆厝','Earth house','泥土築成的家','A house of earth','土埆是以土製坯、曬乾後砌成的牆材。從側面看，低矮牆腳、厚實土壁和出簷的屋頂，讓雨水離牆身遠一點。','Earth was moulded and dried into blocks before the walls were laid. View the side to see a footing below the earthen wall and the protective reach of the eaves.','屋頂和牆腳採一種可能的配置，木柵個別人家做法未詳。','One possible arrangement of roof and footing. Individual Muzha homes varied.','hack'],
 ['三合院','Courtyard','從正身到兩側護龍','Three sides of a courtyard','正身面對院埕，兩側護龍向前伸出。俯看這座三合院，可以看出家人如何共享一塊曬穀、做事與往來的空間。','The main hall faces the yard. Two wings extend toward the front, framing a place to dry grain, work and gather. Look down to see the three sides.','參考 1806 年臺北盆地安溪移民的芳蘭大厝格局。僅借用空間形式。','The plan draws on Fanglan Mansion, built in 1806 by Anxi settlers elsewhere in the Taipei Basin.','fang'],
 ['集應廟','Temple','同一塊廟地，幾代屋宇','One site, many buildings','集應廟祭祀保儀尊王。清末的保儀路上已有廟宇。今日廟身經過增建與重建，模型以簡單的單層廟堂呈現祭祀空間。','Jiying Temple honours Baoyi Zunwang. A shrine stood here in the late Qing. The present building was rebuilt, so a modest single hall illustrates how a worship space might have worked.','1894 年建廟位置有據。屋脊、色彩、規模均為類型推想。','The site is documented for 1894. Roof profile, colour and scale are hypothetical.','temple'],
 ['染坊','Dye works','把青色染進布裡','Dipping cloth in indigo','山上採下大菁，先在菁礐製成染料。染料運到染坊後調勻，布匹才下桶浸染。看桶身的木片與竹箍，以及靠在桶裡的攪拌棒。','On the hillside, indigo plants were processed into dye. At the workshop the dye was mixed and cloth immersed. Look for the wooden staves, bamboo hoops and stirring rods.','1867 年確有染布見聞。染坊位置有不同考釋，設備依文物資料示意。','Dyeing was recorded in 1867. The village location is disputed. The equipment follows a museum account.','dye','travel'],
 ['渡口','Landing','一擔山貨的下一程','From footpath to boat','山裡挑來的農產，在溪岸換到船上。低水位時，淺底船還得靠人力推過石灘。轉到船頭，想像這些竹簍如何一一裝船。','Produce arrived on shoulder poles and left by boat. In low water, crews pushed shallow craft over gravel. Turn to the bow and follow the baskets aboard.','船隻和裝卸有文獻記載。河灘、船型與棧板為藝術復原。','Loading is documented. The gravel bank, hull and staging are artistic interpretations.','ferry','kopsch']
];
const sailing=[
 ['梘尾的水橋','Under the aqueduct','河上還有一條水路。船從下面過，圳水從上方跨越景美溪，流向灌溉的田地。','One waterway passes over another. The boat slips below a timber flume carrying irrigation water across the creek.'],
 ['清水與竹岸','The bamboo banks','過了幾道急流，水面變寬。科伯希估計這一段有五十碼，約四十六公尺。竹林後方的耕地延伸到山腳。','The rapids ease. Kopsch estimated this reach at fifty yards, about 46 metres. Beyond the bamboo, cultivated ground stretched to the wooded foothills.'],
 ['一座染布的小村','The dyeing village','原刊用 Shih-i-ming 記村名。劉克襄譯為石門，詹瑋考為政大附近的十一命。兩種說法都留在這段航程裡。','Kopsch wrote Shih-i-ming. Liu Ka-shiang identified Shimen, while Zhan Wei proposed Shiyiming near NCCU. The exact location remains open.'],
 ['推船過淺灘','Across the shallows','這年乾季水少，船上載著穀物，仍得想辦法往上游推。過了散布巨石的溪段，一行人在傍晚抵達楓子林，改走陸路。','That dry season, grain boats were pushed upstream through scant water. Beyond boulders, the travellers reached Fengzilin toward evening and continued overland.']
];
const ferries=[
 ['清代','Qing era','渡船頭的交易日','Market day at the landing','小格頭等山區的居民挑著農產下山，循水路把貨送往景美、艋舺。買了布匹、中藥和日用品，再挑著擔子回家。','People carried produce down from the hills around Xiaogetou. Boats took goods on to Jingmei and Bangka. Cloth, herbal medicines and daily supplies made the return journey.'],
 ['1919','1919','貨物換了一條路','A different way to market','北碇輕便路開通後，山貨有了新的運輸選擇。靠水運聚集的人潮開始散去，生意慢慢轉往道路旁。','The light railway opened a new route for goods. Traders who relied on boats began to disperse, and business shifted toward the road.'],
 ['1924','1924','大水以後','After the flood','一場洪水幾乎毀去整座街市。渡口後來往北移到今天道南橋附近。過去交易的溪岸漸漸變回耕地。','A flood almost destroyed the market. The crossing later moved north toward today’s Daonan Bridge, and farmland gradually reclaimed the old trading ground.'],
 ['今日','Today','走進政大的河彎','A bend inside the campus','循著指南溪走到政大渡賢橋與體育館一帶。腳下有些地方曾是水路。到下一站，將新舊地圖疊在一起看。','Follow Zhinan Creek to Duxian Bridge and the NCCU gymnasium. Parts of the campus were once water. At the next stop, move the old map over the new.']
];


const maps=[
 ['town','木柵與政大','Muzha & NCCU','1904 臺灣堡圖','1904 Fort Map','從「木柵」往南找到打鐵寮，再看對岸。由右往左讀的「渡船頭」，就在今天政大校園一帶。','Find 木柵 and follow the river south to 打鐵寮. Across the water, the right-to-left name 渡船頭 marks the landing near today’s campus.','1904','ferry'],
 ['wide','景美到木柵','Jingmei to Muzha','1904 臺灣堡圖','1904 Fort Map','從左側的景尾出發，向右讀到木柵。河道繞過山腳，聚落與田地在河彎裡展開。','Start at 景尾 on the left and trace the low ground east to 木柵. Fields and settlements fill the bends below the hills.','1904','kopsch'],
 ['street','保儀路','Baoyi Road','內湖舊地籍圖','Neihu cadastral plan','向左拉找到保儀路，再向右拉回地籍圖。臨街的細小地塊和周圍的大片農地形成鮮明對比。','Slide left to find Baoyi Road, then right to reveal the cadastral plan. Compare the narrow plots beside the street with the larger fields.','A','shop'],
 ['ferry','渡船頭','Old landing','內湖舊地籍圖','Neihu cadastral plan','留意圖面下方的「渡船頭」和小地號。沿著曲線找舊河彎，再按「新興」看另一岸。','Find 渡船頭 near the bottom of the sheet. Trace the curved boundary, then switch to Xinxing to see the opposite bank.','A','riverplan'],
 ['bank','新興','Xinxing','坡內坑舊地籍圖','Poneikeng cadastral plan','與「渡船頭」同一範圍。換到另一張地籍圖，原本空白的地方出現一筆筆土地。留白可能只是圖幅的界線。','This covers the same extent as Old landing. Parcels now fill the blank area on the other sheet. An empty margin can simply be a map boundary.','D','chap'],
 ['zoo','動物園北側','North of the zoo','坡內坑舊地籍圖','Poneikeng cadastral plan','從新光路二段往景美溪看，地籍圖上的「田」字和田界，透露動物園北邊從前的土地利用。','Between Xinguang Road and the creek, the character 田 and broad parcel lines indicate fields north of the zoo.','D','geo'],
 ['1871','淡水廳分圖','1871 gazetteer','1871 年清代原圖局部','1871 · Qing map detail','找大坪林和拳山。中間的深色直線是書頁中縫。清代輿圖依山川和聚落安排位置，請單獨讀圖。','Look for 大坪林 and 拳山. The dark line is a book fold. This map relates mountains, water and villages without using a modern survey grid.','map71','ww3'],
 ['1880','臺灣輿圖','1880 atlas','1880 年清代原圖局部','1880 · Qing map detail','在長方框裡找直排的「梘尾街」。上方未必是北方，這張圖適合讀聚落之間的關係。','Look for the vertical framed name 梘尾街. North is not necessarily at the top. Read how the settlements relate to one another.','map80','geo']
];
const archive=[
 ['1792','木柵店契','A shop deed','quote','南邊隘門內第四坎，坐東向西，前後二進。','The fourth shop inside the south gate faced west, with one section behind another.','從契約的四至可以讀出鄰居和地景。南面是蔡桂朔店，北面是永賞店，東界到埤，西界到街路中間。原件未見，這裡依文山區公所刊出的錄文。','The boundaries identify Cai Guishuo’s shop to the south, Yongshang’s to the north, a pond to the east and the street centre to the west. The exhibit uses the district office’s transcription. The original has not been located.','shop','文史資料，頁 40–41','District history, pp. 40–41'],
 ['1792','福德坑山園契抄','A hillside sale','deed','山園、田、茶與佛手','Hillside plots, fields, tea and fingered citron','國史館臺灣文獻館將「土地公坑」考為博嘉里福德坑。契抄證明這一帶早有茶，品種卻無從確定。左側可以找乾隆年款。','The archive identifies Tudigongkeng with Fudekeng in Bojia Village. Tea was present, but the variety is unknown. Look for the Qianlong date toward the left.','tea','《臺灣總督府公文類纂》000057240010097','Governor-General records 000057240010097'],
 ['1867','河上見聞','A traveller’s account','k80','兩岸都長著竹子。','“lined with bamboos on each bank”','科伯希在 1867 年 12 月記下從淡水往上游的航程。把書頁放大至下方，可以讀到竹岸、五十碼寬的水面及 Shih-i-ming 這個村名。','Henry Kopsch made the journey in December 1867. Enlarge the lower part of p. 80 for the fifty-yard reach, bamboo on both banks and a village recorded as Shih-i-ming.','kopsch','英國皇家地理學會會刊，第 14 卷，頁 80–81','Proceedings of the RGS, vol. 14, pp. 80–81'],
 ['1871','《淡水廳志》街里','Village register','street','在同一行找到木柵','Three names in one column','看中縫左方，拳山堡下列有內湖莊、木柵莊、頭重溪莊。這裡的內湖在今天的文山區，和基隆河以北的內湖區分屬兩地。','In the Quanshan division the gazetteer lists Neihu, Muzha and Touchongxi. This Neihu lies in present-day Wenshan, distinct from the district north of the Keelung River.','street','陳培桂，卷三，第二十葉','Chen Peigui, vol. 3, folio 20'],
 ['1871','《淡水廳志》水利','Irrigation','irrigation','一條溪，兩種水路','A creek and a canal','卷三記載庄民在溝仔口、鯉魚山腳引水，鑿過石門，送水往梘尾。讀這段水利史，可以從「內湖陂」和「霧裡薛圳」找起。','Residents diverted water at the foot of Liyu Hill, cut through Shimen and carried water toward Jingmei. The key names are Neihu Weir and Wulixue Canal.','irri','陳培桂，卷三，第三十五葉','Chen Peigui, vol. 3, folio 35'],
 ['1871','淡水廳分圖一','Tamsui subprefecture','1871','山形裡的地名','Names among the hills','方志的分圖把大臺北的聚落和山勢放在同一頁。從拳山往外看，可以辨認水路如何穿過盆地。','This gazetteer map places the hills and settlements of greater Taipei on a single sheet. Trace the rivers across the basin from Quanshan.','map71','《淡水廳志》分圖一，局部','Tamsui Gazetteer, map 1, detail'],
 ['1880','淡水縣分圖六','Tamsui County','1880','在輿圖裡找梘尾','Looking for Jingmei','夏獻綸的《臺灣輿圖》比科伯希航行晚了十三年。這段圖幅可用來尋找梘尾街，但不提供當時街屋的逐戶位置。','Xia Xianlun’s atlas appeared thirteen years after Kopsch’s voyage. This sheet locates Jingmei Street, but does not record individual shop plots.','map80','《臺灣輿圖》，影印本頁 28–29','Atlas of Taiwan, scan pp. 28–29'],
 ['1904','明治版臺灣堡圖','Taiwan Fort Map','wide-old','從景美到頭重溪','Jingmei to Touchongxi','日治初期的測繪。放大圖中山腳的空白平地，找沿溪伸展的道路和聚落。圖上的相對位置能幫助理解清末資料。','An early Japanese survey. Follow the roads and settlements across the flat land below the hills. These spatial relationships help interpret late Qing records.','1904','中研院 GIS 專題中心，JM20K_1904','Academia Sinica GIS, JM20K_1904'],
 ['地籍','內湖圖幅','Neihu parcels','ferry-old','地界上的渡船頭','A landing on a boundary','這套舊地籍圖沿用日治時期地籍制度，圖上可能有後來修訂。以內湖和坡內坑兩幅對讀，能看出溪的兩岸。','The cadastral system dates to Japanese rule. Later revisions are possible. Compare the Neihu and Poneikeng sheets across the stream.','A','古亭地政事務所，TPE_04_A','Guting Land Office, TPE_04_A'],
 ['地籍','坡內坑圖幅','Poneikeng parcels','bank-old','曲線的另一側','Across the curve','今天政大以北曾有大片水田。地目、番號和界線有助於讀出不同的土地使用，無法單獨證明清代的產權。','Paddies once covered much of the plain north of NCCU. Parcel numbers and boundaries suggest land uses, but do not establish Qing ownership.','D','古亭地政事務所，TPE_04_D','Guting Land Office, TPE_04_D']
];
const allSources=[
 ['契約與聚落','Deeds & settlement',[['shop','店契錄文','Shop deed'],['hill','大坑合約','Dakeng agreement'],['village','移民與拓墾','Migration'],['geo','文山地名','Place names'],['ferry','市街與渡船頭','Markets'],['riverplan','指南溪調查','Zhinan survey'],['chap','水田與圳路','Paddies'],['tea','山園契抄釋讀','Deed study'],['deed','契抄圖八','Copy, fig. 8'],['tea2','溫振華〈木柵茶史〉','Tea in Muzha'],['indigo','大菁與茶','Indigo & tea']]],
 ['旅記與方志','Travels & gazetteers',[['kopsch','旅行原刊','Original article'],['paper','JSTOR 書目','Journal record'],['travel','中譯與考證','Translation'],['creek','山川','Rivers'],['street','街里','Villages'],['irri','水利','Irrigation'],['ww2','卷二全文','Volume 2'],['ww3','卷三全文','Volume 3'],['map71','淡水廳分圖','1871 map'],['map80','夏獻綸輿圖','1880 atlas']]],
 ['建築與器物參照','Architectural references',[['hack','乾隆臺灣住居','Qianlong dwellings'],['fang','芳蘭大厝','Fanglan Mansion'],['store','大溪街屋','Daxi shophouses'],['temple','木柵集應廟','Jiying Temple'],['dye','臺灣民俗文物辭典．菁桶','Indigo vat']]],
 ['古今圖資與地形','Maps & terrain',[['1904','1904 堡圖','Fort Map'],['A','內湖地籍','Neihu cadastral plan'],['D','坡內坑地籍','Poneikeng plan'],['list','住所番地','Parcel index'],['NLSC','國土測繪中心 EMAP','NLSC EMAP'],['height','Mapzen Terrain Tiles','Mapzen Terrain Tiles'],['elevation','高程出處','DEM credits']]]
];
function rowButtons(a,cls='',cur=0,start=0){return a.map((d,i)=>'<button class="'+cls+'" data-i="'+i+'" aria-pressed="'+(i===cur)+'">'+t(d[start],d[start+1])+'</button>').join('')}
function aname(a,b){return ' data-zh="'+a+'" data-en="'+b+'" aria-label="'+a+'" title="'+a+'" ' }
function tool(k,z,e,kind){return '<button class="tool" data-action="'+kind+'" '+aname(z,e)+'>'+ico[k]+'</button>'}
function tools(kind){return '<div class="tools">'+tool('plus','放大','Zoom in','plus')+tool('minus','縮小','Zoom out','minus')+tool('fit','回到原視角','Reset view','reset')+tool('full','展開或縮回','Expand or close','full')+'</div>'}
function tag(d,a,b){return '<div class="eyebrow"><b>'+d+'</b><i></i>'+t(a,b)+'</div>'}
function art(key,alt){return '<img '+(key==='cover'?'fetchpriority="high"':'loading="lazy"')+' class="sceneArt" src="'+images[key]+'" alt="'+alt+'" draggable="false">'}
function invertTag(){return '<div class="artlabel">'+evidence(3)+'</div>'}
function graphic(k,overlay=''){return '<div class="viewer" id="'+k+'"><div class="touchsurface" tabindex="0" '+aname('拖曳旋轉，鍵盤方向鍵微調','Drag to orbit or use the arrow keys')+'><canvas></canvas><div class="points"></div></div>'+overlay+tools()+'<span class="viewhelp">'+t('拖曳旋轉 · 雙指縮放','Drag to orbit · Pinch to zoom')+'</span></div>'}
const linkTo=(id,a,b,icoKey='',c='cta')=>'<a class="'+c+'" href="#'+id+'">'+(icoKey?ico[icoKey]:'')+t(a,b)+'</a>';
const archiveButton=(i,a,b)=>'<button class="readlink" data-doc="'+i+'">'+ico.book+t(a,b)+'</button>';
const audioIcon='<span class="soundwaves"><i></i><i></i><i></i><i></i><i></i></span>';
const mapsButton='<button id="seeMap" class="readlink">'+ico.map+t('比對古今河道','Compare the river maps')+'</button>';

$('#app').innerHTML=`
<header id="mast">
 <a class="brand" href="#home">${badge}<span>${t('清代木柵數位特展','Muzha in the Qing Era')}<small>WENSHAN　/　TAIPEI</small></span></a>
 <div class="navtools"><button class="audio" aria-pressed="false" id="sound" ${aname('環境音效','Ambient sound')}>${audioIcon}<span class="soundword">${t('聆聽','Listen')}</span></button>
 <button class="language" aria-label="繁體中文 / English"><span class="ch">繁中</span><em>/</em><span class="eng">EN</span></button>
 <button id="openmenu" aria-expanded="false" aria-controls="menu" ${aname('展覽目錄','Exhibition guide')}>${ico.menu}<span>${t('目錄','Menu')}</span></button></div>
 <div id="scrollProgress"></div>
</header>
<dialog id="menu"><div class="menuhead"><h2>${t('展覽目錄','Exhibition guide')}</h2>${tool('close','關閉','Close','close')}</div>
<nav>${rooms.map(([id,z,e,d])=>'<a href="#'+id+'">'+t(z,e)+'<small>'+d+'</small></a>').join('')}</nav>
<button id="motion" class="soft">${t('減少動態效果','Reduce movement')}</button></dialog>
<main>
<section id="home">
 <div class="vista">${art('cover','清代木柵河谷藝術復原 · A painted interpretation of the valley')}<canvas id="mist" aria-hidden="true"></canvas></div>
 <div class="headcopy">
  <div class="overline">1765<span></span>1895 <i></i>${t('臺灣・文山','Wenshan, Taiwan')}</div>
  <h1><span class="z brush" aria-label="木柵，沿溪而上"><span>木柵</span><br><span>沿溪而上</span><b class="stamp">文<br>山</b></span><span class="e engtitle">Muzha<span>,</span><br>A Journey<br>Upstream</span></h1>
  <div class="subhead">${t('Muzha · A Journey Upstream','木柵，沿溪而上')}</div>
  <div class="hero-actions">${linkTo('valley','進入展覽','Enter<span class=engfull> exhibition</span>','boat')}${linkTo('maps','古今地圖','<span class=engfull>Explore maps</span><span class=engshort>Maps</span>','map','plain')}</div>
 </div>
 <div class="coverbottom"><div>${credit}</div><a class="scrollink" href="#valley"><i></i>${t('向下捲動','Scroll to explore')}</a><span>${t('河谷想像圖','Valley illustration')}</span></div>
</section>
<section id="valley" class="paper frame">
<div class="wrap">
<div class="chapterhead"><div>${tag('1765 — 1895','山林、田地與水路','Hills, fields & waterways')}<h2>${t('沿著河彎，尋找木柵','Muzha in relief')}</h2></div>
<p>${t('在政大成為校園以前，渡賢橋旁曾有一座市集。轉動河谷，從四個地名走進這段歷史。','A market once stood by today’s Duxian Bridge at NCCU. Turn the valley and visit four places along the creek.')}</p></div>
<div class="timestrip" role="group" aria-label="年代 / Years">${eras.map((d,i)=>'<button data-i="'+i+'" aria-pressed="'+(i===3)+'"><i></i>'+(i===6?t('今日','Today'):d[0])+'</button>').join('')}</div>
<div class="atlaspanel">
${graphic('terrain','<div class="toptools"><button class="soft" id="relief">'+ico.map+'<span></span></button><button class="soft" id="day">'+ico.sun+'<span></span></button></div>')}
<div class="eraInfo"><div id="eratext"></div><div id="placechoice"></div></div>
</div>
<p class="caption">${t('地形採用 Mapzen 現代高程，垂直比例放大，河道依 1904 年堡圖概繪。早期各年共用示意地形，地名標示約略位置。','Modern Mapzen elevation with exaggerated relief. The creek is sketched from the 1904 survey. Earlier dates share an illustrative landscape. Place markers are approximate.')} ${source('height','高程資料','Terrain data')}</p></div>
</section>
<section id="stockade" class="scene">
${art('streetart','木柵街草店情境繪圖 · An interpretation of the shopfronts')}
<div class="shade"></div>
<div class="wrap">
<div class="inkcaption">${tag('1792','乾隆五十七年','Qianlong year 57')}
<h2>${t('木柵的「柵」，<br>究竟在哪裡？','Where was the<br>wooden gate?')}</h2>
<p>${t('你走到街的南端。一紙六月立下的店契，寫明要從「南邊隘門」往裡數。隔了兩百多年，我們還能靠這句話，想像街屋一間挨著一間的樣子。','At the southern end of the street, a deed drawn up in the sixth lunar month tells us to count in from a gate. The words give us a way into the street.')}</p>
<details><summary>${t('隘門與木柵的故事','The gate and the stockade')}</summary><p>${t('後來整理的張氏族譜記下沿溪立木樁和更寮山守望的說法。店契可證街口有隘門，整道柵欄的位置與長度仍待查考。','Later Zhang family accounts describe wooden stakes by the creek and a lookout on Gengliao Hill. The deed attests to a gate. The exact line and length of any stockade remain uncertain.')}</p>${source('village','《文山區誌》移民與拓墾','Wenshan district history')}</details>
</div></div>${invertTag()}
</section>
<section id="deed" class="paper frame"><div class="wrap deedwrap">
<div class="deedcopy">${tag('1792','一紙店契','A deed of sale')}<h2>${t('十四大員，<br>買下什麼？','What did fourteen<br>dollars buy?')}</h2>
<p>${t('天池為了籌錢，把繼承來的草店賣給族叔延翰。價銀十四大員。買賣雙方用街道、埤塘和鄰居的名字，寫下這間店的四條界線。','Tianchi needed money. He sold the thatched shop he had inherited to his uncle Yanhan for fourteen silver dollars. A street, a pond and the neighbours’ names defined the property.')}</p>
<blockquote>「南邊隘門內第四坎，坐東向西，前後二進。」<br><span class="e">The fourth shop inside the south gate faced west, with one section behind another.</span></blockquote>
${archiveButton(0,'查閱店契錄文','Read the transcription')}
</div>
<div class="deedplan">
<div class="planlabel">${evidence(1)} <span>${t('點選各處讀店契','Select a boundary')}</span></div>
<div class="diagram">
<span class="plannorth">N</span>
<button data-i="2" class="west">${t('街路','Street')}</button><button data-i="3" class="east">${t('埤塘','Pond')}</button>
<button data-i="4" class="north">${t('北鄰　永賞店','North · Yongshang’s shop')}</button><button data-i="0" class="front" aria-pressed="true">${t('前間','Front')}</button><button data-i="1" class="back">${t('後間','Rear')}</button>
<button data-i="5" class="south">${t('南鄰　蔡桂朔店','South · Cai Guishuo’s shop')}</button></div>
<div id="margintext" aria-live="polite"></div>
<small>${t('依契約繪製相鄰關係，未按比例。','Adjacency diagram from the deed. Not to scale.')}</small></div>
</div></section>
<section id="house" class="frame"><div class="wrap">
<div class="chapterhead"><div>${tag('3D','建築與生活','Architecture & daily life')}<h2>${t('屋簷下的木柵','Under the eaves')}</h2></div>
<p>${t('從草頂的邊緣，到一只菁桶的竹箍。選一座建築，轉到你想看的角度。','From the edge of a straw roof to the hoops on an indigo vat. Choose a structure and turn it in your hands.')}</p></div>
<div class="tabs line" id="housetabs">${rowButtons(buildings)}</div>
<div class="atlaspanel">
${graphic('model','<div class="toptools"><button class="soft" id="peel">'+ico.cube+'<span></span></button><button class="soft" id="known">'+ico.eye+'<span></span></button></div>')}
<div class="eraInfo"><div id="modelstory"></div><div id="viewbuttons" class="tabs mini"></div></div>
</div>
<p class="caption">${t('模型依契約及同時期建築類型推想。點選「契約視圖」對照街屋可考的格局，無法確定的外觀會隱去。','The models draw on the deed and period building types. The shop’s Deed view hides conjectural details and highlights recorded boundaries.')}</p></div>
</section>
<section id="voyage" class="dark">
<div class="wrap voyhead"><div>${tag('1867.12','同治六年的航程','Kopsch’s river journal')}<h2>${t('坐一趟上行的船','By boat, upstream')}</h2></div>
${archiveButton(2,'對讀英文原刊','Read the original')}</div>
<div id="ride" class="viewer"><div class="touchsurface" tabindex="0" ${aname('沿溪航行，左右拖曳環視','Drag to look along the river')}><canvas></canvas></div>
<div class="movieTop">${evidence(3)}${tool('full','展開或縮回','Expand or close','full')}</div>
<div id="moviecaption"></div><div id="boatbar"><button id="play" class="soft"></button><input type="range" id="riverpath" min="0" max="1000" value="0" aria-label="船行進度 / Voyage progress"><time>0:00</time></div>
</div>
<div class="wrap voyfooter"><div class="tabs line" id="riverstops">${rowButtons(sailing)}</div><p id="sailtext"></p><small>${t('航程依亨利・科伯希的見聞編排，距離已壓縮，染布村停靠位置為示意。','An interpretive journey after Henry Kopsch. Distances are compressed and the dyeing village is placed illustratively.')}</small></div>
</section>
<section id="landing" class="scene">${art('ferryart','政大渡船頭市集想像圖 · An imagined landing')}<img loading="lazy" class="then" alt="1904 年臺灣堡圖 · Fort Map" src="${images['town-old']}"><img loading="lazy" class="now" alt="政大附近地圖 · NCCU vicinity" src="${images['town-now']}">
<div class="shade"></div>
<div class="wrap"><div class="inkcaption">${tag('NCCU','渡賢橋與體育館附近','Near Duxian Bridge')}<h2>${t('政大消失的渡口','The lost landing<br>at NCCU')}</h2>
<div id="landtabs" class="tabs line">${rowButtons(ferries)}</div>
<div id="landstory"></div>
${mapsButton}
</div></div><div class="artlabel" id="landlabel"></div></section>
<section id="maps" class="frame paper"><div class="wrap">
<div class="chapterhead"><div>${tag('GIS','地圖研究室','The map room')}<h2>${t('一處河彎，兩個年代','One bend, two eras')}</h2></div><p>${t('拖曳分界線，對照舊圖與今天的道路。選最後兩幅清代輿圖，單獨閱讀當時的山水。','Drag the divider to compare past and present. Explore the two Qing maps separately, on their own terms.')}</p></div>
<div id="maptabs" class="tabs line">${rowButtons(maps,'',0,1)}</div>
<div class="atlaspanel">
<div id="mapmount" class="viewer">
<div id="mapmove" class="touchsurface" tabindex="0" ${aname('放大後拖動地圖','Pan the enlarged map')}>
<div class="panmap" id="newplane"><img alt=""></div>
<div id="oldmask"><div class="panmap" id="oldplane"><img alt=""></div></div>
</div><div id="splitter"><div class="grip">Ⅱ</div><input type="range" min="0" max="100" value="59" id="divider" aria-label="古今圖分界 / Comparison divider"></div>
<div class="maplabels"><span id="oldname"></span><span id="newname">${t('今日','Today')}</span></div>
${tools()}<div id="mapmodes" class="tabs mini"><button data-i="0">${t('舊圖','Old')}</button><button data-i="1" aria-pressed="true">${t('對照','Split')}</button><button data-i="2">${t('今圖','New')}</button></div>
</div><div class="eraInfo"><div id="mapstory"></div><div id="maprefs"></div></div></div>
<p class="caption">${t('中研院人社中心 GIS 專題中心、內政部國土測繪中心。圖磚按同一範圍拼接，可能有定位差異。地籍圖確切修訂年未詳，無法據此認定清代產權。','GIS Center, Academia Sinica and National Land Surveying and Mapping Center. Tile alignment may vary. Revisions of the cadastral sheets are undated. These sheets cannot establish Qing ownership.')}</p>
</div></section>
<section id="archive" class="frame"><div class="wrap">
<div class="chapterhead"><div>${tag('1765 — 1924','史料典藏室','The reading room')}<h2>${t('回到字裡行間','Back to the records')}</h2></div>
<p>${t('從一行店契到一條河道，逐件放大原圖、對讀釋文，或循出處回到文獻。','From a shop boundary to a river bend, enlarge the plates, compare readings and follow the trail to the sources.')}</p></div>
<div class="archivegrid">
${archive.map(([date,z,e,pic],i)=>'<button data-doc="'+i+'"><span class="thumb">'+(i===0?'<span class="quoteart">南邊隘門內<br>第四坎坐東<br>向西前後二進</span>':'<img loading="lazy" src="'+images[pic]+'" alt="">')+'</span><small>'+(date==='地籍'?t('舊地籍圖','Cadastral'):date)+'</small><b>'+t(z,e)+'</b></button>').join('')}
</div>
<details class="shelf"><summary>${t('全部參考文獻與圖資來源','Bibliography and map credits')}</summary>
${allSources.map(([a,b,refs])=>'<div><h3>'+t(a,b)+'</h3><div>'+refs.map(r=>source(...r)).join('')+'</div></div>').join('')}</details>
<details class="shelf"><summary>${t('復原方法與製作說明','How to read the reconstructions')}</summary>
<div class="evrow">${evidence(1)}<p>${t('契約錄文、抄件、原刻本、行旅紀錄和測量圖分別標明載體與年代。','Transcriptions, copies, original editions, travel accounts and surveys are identified by type and date.')}</p></div>
<div class="evrow">${evidence(2)}<p>${t('現代地名位置主要依地方文史與河道調查推定。早期地圖的地界不能直接當成今天的門牌。','Local histories and river surveys inform modern identifications. Early parcel boundaries do not establish street addresses today.')}</p></div>
<div class="evrow">${evidence(3)}<p>${t('河谷、街市、渡口插畫由生成式 AI 輔助繪製。3D 模型、船行、衣著、光線及合成音景均為情境詮釋，實際建物細節未必相同。','Generative AI assisted in painting the valley, market and landing. Models, voyage, clothing, light and synthesized soundscapes are interpretations. Actual structures may have differed.')}</p></div>
<div class="evrow"><b>${t('圖像與技術','Credits')}</b><p>${t('清代輿圖、方志及英刊影像取自維基共享資源所收館藏掃描。福德坑契抄取自國史館臺灣文獻館。中研院舊圖與國土測繪中心 EMAP 圖磚擷取於 2026 年 12 月。','Historical scans via Wikimedia Commons. Deed copy from Taiwan Historica. Academia Sinica and NLSC EMAP tiles retrieved December 2026.')} Three.js · LXGW WenKai TC · Cormorant Garamond · Mapzen Terrain Tiles © Mapzen / AWS, SRTM, GMTED, ETOPO1. ${source('elevation','完整地形資料歸屬','Full terrain attribution')}</p></div>
</details></div></section></main>
<footer><div class="wrap"><div class="endtitle">${badge}<h2>${t('河流仍在，<br>城鎮換了模樣。','The creek remains.<br>The town has changed.')}</h2>
<p>${t('下次走過渡賢橋，記得低頭看看水。','Next time you cross Duxian Bridge, look down at the water.')}</p></div>
<div class="endcredit">${credit}<br><small>MUZHA　·　A JOURNEY UPSTREAM　　2026</small><br>${linkTo('home','回到展覽入口','Return to the entrance','','plain')}</div></div></footer>
<dialog id="doc"><div class="menuhead"><span id="doctitle"></span>${tool('close','關閉','Close','close')}</div><div class="docgrid"><div class="plate"><div id="leaf"></div><div class="tools">${tool('plus','放大','Zoom in','plus')}${tool('minus','縮小','Zoom out','minus')}${tool('fit','原始大小','Reset','reset')}</div></div><div id="doccontent"></div></div></dialog>
`;

