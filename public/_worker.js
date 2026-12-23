// r41.site 需求互助 API (Cloudflare Pages advanced mode).
// Bindings: DB (D1). Optional secret: ADMIN_PASSWORD.
const TAGS = ['任務團', '副本', '求幫忙做東西', '其他'];
const LIM = { name: 24, when: 40, body: 1000 };
const GAP_SEC = 10;          // 同一個人兩則留言至少隔幾秒
const PAGE = 50;
const HUB_CSS = '.hub{display:flex;align-items:center;gap:.6em;margin:.5em 0 .2em;padding:.55em .9em;border-radius:6px;background:#f2b632;color:#3a2a10;text-decoration:none;white-space:nowrap;overflow:hidden}.hub b{color:#1a140c;flex:none}.hub span{font-size:.9em;overflow:hidden;text-overflow:ellipsis}.hub:hover{background:#ffc94a}';
const GL_HTML = '<div class="gbx"><p class="gbt"><b>團本圖文攻略</b><span>削弱後打法，含站位圖</span></p><p class="dc gl"><a class="gd" href="onyxia.html">黑龍公主</a> <a class="gd" href="barrow-deeps.html">地深獸穴八王</a> <a class="gd" href="hyjal.html">海加爾山之巔 13 王</a></p></div>';
const ADDON_BTN = '<a class="gd" href="addon.html">公會插件下載（0.6 BETA）</a>';
const DF_HTML = '<div class="gbx"><p class="gbt"><b>龍火護符專區</b><span>進黑龍公主的通行證，團隊每個人都要有自己的一個</span></p><p class="dc gl df"><a class="gd" href="drakefire.html">龍火護符是什麼・怎麼解</a> <a class="gd" href="brd.html">黑石深淵全解教學</a></p></div>';
const DG_HTML = '<div class="gbx"><p class="gbt"><b>一般副本任務影片</b><span>練等時的五人副本，任務一趟全清，聯盟、部落都有</span></p><p class="dc gl dg"><a class="gd" href="dungeons.html">13～60 級副本任務影片</a></p></div>';
const DG_GUIDE = '<p>練等時的五人副本任務，看 <a href="dungeons.html" style="color:#f2b632;font-weight:600">一般副本任務影片</a>：每個副本的任務一趟全清，聯盟、部落都有。</p>';
const GL_CSS = '.gbx{margin:.5em 0 .2em;padding:.5em .9em .65em;border:1px solid #b8860b;border-radius:6px}.gbt{margin:0 0 .45em;display:flex;flex-wrap:wrap;align-items:baseline;gap:.15em .8em}.gbt b{color:#f2b632;font-size:1.05em}.gbt span{font-size:.85em;color:#d9c9a3}.dc.gl{margin:0}';
// 攻略頁線上修補：線上的 html 還是舊檔，送出時照這份清單改字（清單來源 patches_src.py）。
// 用位元組比對，不解碼整頁，1.4 MB 的地深獸穴頁也幾乎不花 CPU。新檔已含標記 m 時整頁不動。
const PV = 'p12';
const PATCH = {"/hyjal":{"m":".hf{","o":[["峰","山之巔","r"],["\n<","\n.hf{background:var(--panel);border-left:3px solid var(--gold);border-radius:4px;padding:8px 12px;font-size:16px;margin-top:10px;max-width:46em}.hf b{color:var(--gold)}<","r"],["峰","山之巔","r"],["Hyjal Summit · ","","r"],["新","新</p><p class=\"hf\"><b>12/16 熱修正</b>　官方 12/17 公告：小怪血量 −15%、近戰傷害 −10%，13 隻首領全部再削弱。每隻首領的改動寫在該段開頭，打法文字裡受影響的數字也標出來了。</p><p class=\"hf\"><b>12/17–12/21 更新</b>　官方 12/17 更正：荒野之王血量是 −40%（原公告寫 −60% 是筆誤），尼蘇斯碾壓荊棘的傷害削弱取消。另外補到阿拉羅就會開打敏德雷爾，荊棘議會和阿娜拉的人離開戰鬥區域會重置。各王開頭的「實戰補充」是台服團隊在 12/17 削弱後的打法。","r"],["v><","v><a href=\"guides.html\">← 團本攻略</a><","r"],["班","邦","r"],["暮暗潛伏","老幽潛","r"],["加拉里","嘉拉利","r"],["斯里斯","思莉絲","r"],["迷時","時光流逝","r"],["希爾維斯翠絲","席兒維絲翠","r"],["班","邦","r"],["斯里斯","思莉絲","r"],["開。<","開。12/16 熱修正後，所有小怪血量 −15%、近戰傷害 −10%。<","r"],["治療","補師","r"],["。<","。圖片是英文影片的截圖，畫面上的英文是影片原有的字，每張圖下面都有中文說明。<","r"],["班","邦","r"],["暮暗潛伏","幽潛","r"],["深淵者加拉里","『深淵』嘉拉利","r"],["斯里斯","思莉絲","r"],["鬼影纏身的卡斯里斯","陰森的卡思莉絲","r"],["迷時","時光流逝","r"],["希爾維斯翠絲·暮歌","席兒維絲翠","r"],[" 10 秒"," 15 秒","r"],["治療","補師","r"],["班","邦","r"],["班達拉爾 <span class=\"en\">Bandalar</span>","邦達拉爾","r"],["%。<","%。</p><p class=\"nerf\">12/16 熱修正：首領近戰 −30%，荊棘光環 −40%，天堂之怒和野性斬擊各 −25%，樹人近戰 −20%。</p><p class=\"hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>的打法：坦克把他反拉到 12 點鐘方向，大團在場中央集合。樹人從 12、3、6、9 點四個方向出來，三坦團讓二、三坦去接。糾纏根鬚點名後先別急著解，等天堂之怒點完名、知道誰要跑，再馬上驅散。<","r"],[" <span class=\"en\">Entangling Roots</span>","","r"],[">治療",">補師","r"],["物","裝","r"],["穿刺者 <i>Dreampiercer</i>","破除者","r"],[" <i>Seed of Eternity</i>","","r"],["暮暗潛伏者 → 加拉里斯 → 卡斯里斯","幽潛者 → 嘉拉利斯 → 卡思莉絲","r"],["暮暗潛伏者 <span class=\"en\">Old Gloomlurker</span>","幽潛者","r"],["%。<","%。</p><p class=\"nerf\">12/16 熱修正：首領近戰 −30%，陰森哀嚎 −25%，哀慟之擊 −40%，恐魔血量 −30%，Writhing Agony 改成每 3 秒一跳（原本 2 秒）。</p><p class=\"hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>：首領會在入口附近遊蕩，坦克接到後直接找最近的一棵樹背靠著，哀慟之擊就不會被打飛。削弱後陰森哀嚎幾乎沒壓力。記得要在 30 碼內才看得到首領本體。<","r"],["弟","怪","r"],["治療","補師","r"],["治療","補師","r"],["物","裝","r"],["深淵者加拉里斯 <span class=\"en\">Gharalis the Abyssal</span>","『深淵』嘉拉利斯","r"],["斯里斯","思莉絲","r"],["%。<","%。</p><p class=\"nerf\">12/16 熱修正：首領近戰 −30%，沸騰尖嘯直接和持續傷害各 −30%，惡毒撕咬直接 −40%、流血 −50%，惡臭瘴氣改成每 2 秒一跳（原本 1.5 秒），卡思莉絲在這場的傷害 −25%。</p><p class=\"hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>削弱後改成單坦、不換坦：把首領拉在水邊，中惡臭瘴氣的人直接跳進旁邊的水裡洗掉，噴在地上的酸液沒擋到大團就不用管。不要泡在水裡打王，每次沸騰尖嘯水都會跟著沸騰。<","r"],["減","緩","r"],["治療","補師","r"],["斯里斯","思莉絲","r"],["斯里斯","思莉絲","r"],["斯里斯","思莉絲","r"],["斯里斯","思莉絲","r"],["加拉里","嘉拉利","r"],["斯里斯","思莉絲","r"],["治療","補師","r"],["斯里斯","思莉絲","r"],["加拉里","嘉拉利","r"],["物","裝","r"],["鬼影纏身的卡斯里斯 <span class=\"en\">Kathris the Haunted</span>","陰森的卡思莉絲","r"],["弱。<","弱。</p><p class=\"nerf\">12/16 熱修正：血量 −20%；鬼影纏身間隔多 15 秒，尖嘯和籠罩之箭間隔各多 5 秒，籠罩之箭的效果剩 15 秒（原本 25 秒）；Tortured Mind 傷害 −30%、只打 5 人（原本 7 人）；Fragmented Soul 血量 −80%（應該就是點名後留下的幽魂）。</p><p class=\"hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>分兩種打法：一路衝到 10%（要單體輸出夠高），或每輪正常清幽魂（範圍輸出強、聖騎士多時比較好打）。看蝕魂術（全團暗影傷害）快好時再把她推過 30%、20%、10%，可以多 5 秒輸出和跑位。神聖憤怒排順序輪流暈幽魂，敏銳盜賊可以繼續打首領。<","r"],[">治療",">補師","r"],["強度","傷害與治療","r"],["迷時軍團 → 希爾維斯翠絲","時光流逝軍團 → 席兒維絲翠","r"],[" <span class=\"en\">Ancient of Decay</span>","","r"],["%。<","%。</p><p class=\"nerf\">12/16 熱修正：血量 −35%，近戰 −30%，黴菌感染 −40%；爆炸蘑菇出現的頻率減半，孢子爆炸 −60%，而且多顆蘑菇的傷害不會再疊在一起（3 秒內只算一次）。</p><p class=\"hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>：左右兩邊各派一名驅散，中黴菌感染的人跑到自己那一側，用標記標自己等驅散。不要原地跳，可能會重複算到又中一次。腐敗時全團照標記一起移動，下一輪再移到下一個標記，中間要保持乾淨。坦克兩層換一次。<","r"],["片菌","片蘑","r"],["菌","蘑","r"],["治療","補師","r"],["的菌","的蘑","r"],[" <i>Seed of Unreason</i>","","r"],["迷時軍團 <span class=\"en\">Time-Lost Battalion</span>","時光流逝軍團","r"],["候。<","候。</p><p class=\"nerf\">12/16 熱修正：三名指揮官血量各 −40%、近戰 −20%；混亂攻擊 −25%、濺射範圍 −20%，相位撕裂 −25%，投擲巨石 −60%；邪能引燃一次 5 人（原本 6 人）；護盾（Prismatic Aegis）吸收量 −40%、傷害 −15%；利爪德魯伊近戰 −50%、血量 −20%。</p><p class=\"hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>用三坦：一坦接正在場上的指揮官，一坦提早站到下一名指揮官出場的位置等著嘲諷（換場會清仇恨），三坦專拉援軍小怪；遠程派兩人打弓箭手。護盾一出來就停打小怪（弓箭手除外），全員分散全力破盾。投擲巨石全團一起跑位閃掉。<","r"],["命","命（12/16 熱修正後傷害 −60%）","r"],["害","害（12/16 熱修正後吸收量 −40%，約 6 萬）","r"],[">治療",">補師","r"],["背水一戰腿甲 <i>Legguards of the Last Stand</i>","殊死腿甲","r"],["希爾維斯翠絲·暮歌 <span class=\"en\">Sylvestris Dusksong</span>","席兒維絲翠","r"],["p></","p><p class=\"nerf\">12/16 熱修正：她和暴風怨靈血量各 −30%，跳彈和射擊各 −40%，風暴躍擊 −30%；毀滅之咒改成 15 秒後才爆（原本 10 秒）、一次 5 人（原本 8 人）、每 30–35 秒一次。</p><p class=\"hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>：雙坦，充能射擊會擊退坦克並清仇恨，另一名坦克立刻嘲諷。暴風怨靈一轉頭就是要放風暴躍擊，衝刺路線上不要站人。最後階段暴風怨靈身上有閃電光環，請獵人或薩滿開自然抗性，近戰注意血量。</p></","r"],["風暴怨靈（Stormwraith）","暴風怨靈","r"],["數 10 秒內要解除詛咒<","數結束前要解除詛咒（12/16 熱修正後是 15 秒）<","r"],["0","5","r"],["0 秒","5 秒（12/16 熱修正前是 10 秒）","r"],["風暴","暴風","r"],["與治療","與補師","r"],["治療","補師","r"],["治療","補師","r"],["減","緩","r"],["治療","補師","r"],["治療","補師","r"],["/p></h","/p><p class=\"nerf\">12/16 熱修正：血量 −10%，近戰 −15%；月之印記一次只點 3 人；星落 −30%，幽影印記 −30%，月火 −13%；Lunar Expulsion 和 Umbral Expulsion 傷害 −20%、範圍縮成 10 碼（原本 20 碼）；Lunar Venting 和 Lunar Bombardment 各 −25%；奇點改成每 1 秒一跳（原本 0.5 秒）。</p><p class=\"nerf\">12/17：離開她的戰鬥區域會重置。移動方向在房間內先講好，不要走出去。</p></h","r"],["人，","人（12/16 熱修正後一次 3 人），","r"],["治療","補師","r"],["治療","補師","r"],["強度","傷害與治療","r"],["%。<","%。</p><p class=\"nerf\">12/16 熱修正：敏德雷爾和阿拉羅血量各 −20%，敏德雷爾近戰 −12%；月火術直接 −20%、持續 −35%；旋風間隔多 20 秒；兩名女獵手血量和近戰 −20%，飛刃只彈 2 次（原本 4 次）；利爪德魯伊血量 −40%；Wither 和綻放一次各 4 人（原本 5 人）；光束（Lucent Beam）持續傷害 −40%、直接傷害 +15%、間隔多 15 秒。</p><p class=\"nerf\">12/17：補師補到阿拉羅就會開戰。全團 Buff 上好、確認準備好，再開始補。<","r"],[" <span class=\"en\">Druid of the Claw</span>","","r"],["Cyclone / Moonfire","颶風術／月火術","r"],[">治療",">補師","r"],["強度","傷害與治療","r"],["強度","傷害與治療","r"],["p></","p><p class=\"nerf\">12/16 熱修正：血量 −30%，近戰 −15%；不再施放冰冷刺骨，也不會再連擊（Thrash）；鋸齒倒刺直接 −25%、流血 −30%、一次 5 人（原本 6 人）、間隔多 15 秒，開場第一次晚 5 秒；多重射擊 −30%。</p></","r"],[" <span class=\"en\">Multi-Shot</span>","","r"],[">治療",">補師","r"],["整場都在傷害全團","在 12/16 熱修正後已經移除","r"],["術強度","術傷害與治療","r"],["/p></h","/p><p class=\"nerf\">12/16 熱修正：四名德魯伊血量 −15%；樹人血量 −50%，召喚樹人的間隔多 10 秒；颶風持續傷害 −40%、改成每 3 秒一跳、緩速效果減半、間隔多 15 秒；巨貓形態（Dire Cat Form）現在會讓牠造成的傷害減半，掃擊（Rake）改成每 3 秒一跳，槌擊（Maul）−25%；星湧術 −25%，但星歌女士的技能不能再靠卡視線躲；蟲群 −20%、一次 5 人（原本 10 人）；Empowering Roar 的增傷由 10% 降為 5%。</p><p class=\"nerf\">12/17：離開戰鬥區域會重置，開打前先講好房間邊界。</p></h","r"],[" · Hurricane","","r"],["減","緩","r"],["治療","補師","r"],["物","裝","r"],["物","裝","r"],["名治療","名補師","r"],["弱。<","弱。</p><p class=\"nerf\">12/16 熱修正：血量 −20%，近戰 −25%；翡翠閃電 −40%，Rootbound Agony −40%；碾壓荊棘血量 −30%（傷害 −10% 已在 12/17 取消），但不能再被暈眩；荊棘的讀條（Crushing Embrace）改成 25 秒（原本 20 秒）。</p><p class=\"hf\"><b>實戰補充</b>　荊棘不能再被暈眩，出現時留一組輸出立刻轉火打掉。（<a href=\"https://timesaver.gg/blog/wow-forever-hyjal-summit-raid-guide\">Timesaver</a> 12/18 版）<","r"],["；快讀完時用暈眩可以爭取一點時間","。12/16 熱修正後荊棘不能再被暈眩，只能打掉；讀條改成 25 秒（原本 20 秒）","r"],[">治療",">補師","r"],["物","裝","r"],["物","裝","r"],["物","裝","r"],["過。<","過。</p><p class=\"nerf\">12/16 熱修正：血量 −40%（官方 12/17 更正，原公告寫 −60%），近戰 −30%；夢境墜落 −60%；恐怖撕裂直接 −35%、持續 −40%；繭的血量 −30%；荒野精魂血量 −25%、爆炸傷害 −50%；Malignancy −20%。</p><p class=\"hf\"><b>實戰補充</b>　血量只少 40%，會比原本預期多約五成血。持續喊出荒野精魂的目標；如果精魂打得很輕鬆、首領血量卻跟不上，就多派一人打首領，精魂爆炸常死人就反過來，一次只調一個人。（<a href=\"https://timesaver.gg/blog/wow-forever-hyjal-summit-raid-guide\">Timesaver</a> 12/18 版）<","r"],["Chain Lightning","閃電鏈","r"],["治療","補師","r"],[">內",">「實戰補充」整理自巴哈姆特 WOW 哈啦板的台服團隊攻略 <a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">20人本海加爾山之巔 BOSS技能整理及打法分享</a>（12/17 削弱後更新）；想要可以直接套用的分工表和站位圖，可以看 ROLL 公會會長的 <a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682174\">海加爾山／地深獸穴攻略＋站位圖＋通關影片</a>。12/17 更正取自同一篇暴雪公告。</p><p>12/16 熱修正的數字取自暴雪官方 12/17 公告 <a href=\"https://worldofwarcraft.blizzard.com/en-us/news/24315281\">WoW: Forever Hotfixes</a>，技能名稱沿用本頁的譯名，本頁沒有的保留英文。</p><p>內","r"]]},"/barrow-deeps":{"m":".hf{","o":[["五","八","r"],["\n<","\n.hf{background:var(--panel);border-left:3px solid var(--gold);border-radius:4px;padding:8px 12px;font-size:16px;margin-top:10px;max-width:46em}.hf b{color:var(--gold)}<","r"],["五","八","r"],["Barrow Deeps · ","","r"],["已依 12 月 10 日削弱更新","前五王依 12/10、12/16 削弱更新 · 門後三王與隱藏王 12/23 補齊</p><p class=\"hf\"><b>12/16 熱修正</b>　官方 12/17 公告：小怪血量 −15%、近戰傷害 −10%，五隻首領全部再削弱（門後三隻也一起削弱）。每隻首領的改動寫在該段開頭，打法文字裡受影響的數字也標出來了。</p><p class=\"hf\"><b>12/23 更新</b>　副本共 8 王，成就「深淵征服者」算的就是這 8 隻；打完宋雅還有選擇性的第九王 Umbrinoth。門後三王和隱藏王照 12/17–12/23 的最新攻略補齊，前五王也加上新的記錄補充。12/17 起，在冬泉谷入口死掉時，靈魂狀態可以找附近的守望者，直接傳送到海加爾山入口。","r"],["v><","v><a href=\"guides.html\">← 團本攻略</a><","r"],["本","場","r"],["井","井</a><a href=\"#joe\">實戰影片</a><a href=\"#prison\">開門</a><a href=\"#dellynar\">德萊納</a><a href=\"#ravus\">拉弗斯和妲莉莎</a><a href=\"#sonya\">宋雅</a><a href=\"#umbrinoth\">隱藏王","r"],["Lake Kel'Theril","凱斯利爾湖","r"],["Tainted Foothills","污化丘陵","r"],["目前開放的","前","r"],["打","打；門後三隻要先拿看守者胸針開門","r"],["爾監","爾牢","r"],["過","過，現在開門流程已經清楚，見<a href=\"#prison\">開門</a>","r"],["治療","補師","r"],["治療","補師","r"],["。","。圖片是英文影片的截圖，畫面上的英文是影片原有的字，每張圖下面都有中文說明。","r"],[" <span class=\"en\">Chillhowl</span>","","r"],["l><","l><p class=\"hf\"><b>12/16 熱修正</b>　血量 −14%，近戰 −10%，石筍動盪 −10%，暴風雪 −20%。</p><p class=\"hf\"><b>12/23 補充</b>　<a href=\"https://umbralmarket.com/forever/guides/barrow-deeps\">Umbral Market</a> 的戰鬥記錄裡也有 1 坦的打法；遠程同樣彼此 5 碼，他每砸一次地都要換位置。</p><","r"],["治療","補師","r"],[" <span class=\"en\">Stalagmite</span>","","r"],[" <span class=\"en\">Snowball</span>","","r"],["治療","補師","r"],[" <span class=\"en\">Rime Slam / Bitter Cold</span>","","r"],["嚴寒疾","寒冽狂","r"],["（Furious Smash）","","r"],["治療","補師","r"],["物","裝","r"],[" <i>Eskhandar's Pelt</i>","","r"],["物","裝","r"],["Crystalstring Hornbow","晶弦角弓","r"],["物","裝","r"],[" <span class=\"en\">Amethrax</span>","","r"],["壞","碎","r"],["l><","l><p class=\"hf\"><b>12/16 熱修正</b>　血量 −20%，近戰 −20%，晶簇脈衝 −25%，水晶破碎者 −20%，遍體鱗傷縮短為 15 秒（原本 20 秒），大紫水晶（Unstable Amethyst）的持續傷害 −25%。</p><p class=\"hf\"><b>12/23 補充</b>　大水晶大約每 30 秒長一顆（<a href=\"https://umbralmarket.com/forever/guides/barrow-deeps\">Umbral Market</a>），照這個節奏沿牆移動。</p><","r"],["點。<","點。（12/16 熱修正後再 −25%。）<","r"],["治療","補師","r"],["壞","碎","r"],["20 秒內","15 秒內（12/16 熱修正前是 20 秒）","r"],["壞","碎","r"],["治療","補師","r"],["壞","碎","r"],["治療","補師","r"],["壞","碎","r"],["物","裝","r"],["物","裝","r"],["Crystalline Rampart","結晶壁壘","r"],["物","裝","r"],[" <span class=\"en\">Elder Tangleclaw</span>","","r"],["l><","l><p class=\"hf\"><b>12/16 熱修正</b>　首領血量 −10%、近戰 −20%；圖騰血量 −20%；閃電鏈 −20%；水圖騰的泡泡（Crushing Waters）血量 −20%、傷害 −25%；小土怪近戰 −20%。</p><p class=\"hf\"><b>12/23 補充</b>　圖騰大約每 45 秒出兩根。<a href=\"https://umbralmarket.com/forever/guides/barrow-deeps\">Umbral Market</a> 建議的擊殺順序是火 → 水 → 風 → 地（先打破泡泡救人），本頁是火 → 風 → 水 → 地；兩種都有團隊在用，開打前講好一種。遠程彼此拉開到 12 碼也可以。</p><","r"],[">治療",">補師","r"],[" <span class=\"en\">Chain Lightning</span>","","r"],["血","血（12/16 熱修正後傷害再 −20%）","r"],["Flame Nova","烈焰新星","r"],[">治療<",">補師<","r"],["物","裝","r"],["Blackmaw Chopper","黑喉砍斧","r"],["物","裝","r"],["物","裝","r"],["Khalith the Dreadspinner &amp; ","","r"],["l><","l><p class=\"hf\"><b>12/16 熱修正</b>　兩隻血量各 −10%；卡利斯跑得更慢；阿瑞克斯近戰 −30%；毀滅荒疫直接傷害 −15%、中毒 −25%；恐怖穿刺 −30%。</p><p class=\"hf\"><b>12/23 補充</b>　兩隻要在 10 秒內先後死，不然另一隻會狂暴（<a href=\"https://umbralmarket.com/forever/guides/barrow-deeps\">Umbral Market</a>）。</p><","r"],["鎖定","盯人","r"],["害","害（12/16 熱修正後 −15%）","r"],["治療","補師","r"],["驚懼","恐怖","r"],["害","害（12/16 熱修正後 −30%）","r"],["驚懼","恐怖","r"],["治療","補師","r"],["物","裝","r"],["Broodweaver's Sabatons","育織者脛甲","r"],["物","裝","r"],["物","裝","r"],[" <span class=\"en\">Well of Sorrow</span>","","r"],["4","5","r"],["暴","暴（12/16 延後 60 秒）","r"],["l><","l><p class=\"hf\"><b>12/16 熱修正</b>　狂暴時間延後 60 秒（原本 4:00，現在約 5:00）；腐化之淚血量 −10%；絕憫洪流 −25%；壓倒性的力量的傷害 −25%。</p><p class=\"hf\"><b>12/23 補充</b>　壓倒性的力量大約每 30 秒點 3 個人（<a href=\"https://umbralmarket.com/forever/guides/barrow-deeps\">Umbral Market</a>）。</p><","r"],["（Violent Swell）","","r"],[" <span class=\"en\">Power Overwhelming</span>","","r"],["線","量","r"],["線","量","r"],["線","量","r"],[" <span class=\"en\">Merciless Flood</span>","","r"],[" <span class=\"en\">Hydraulic Press</span>","","r"],["：3:45 時仍在衝刺，離狂暴只剩 15 秒<","：3:45 時仍在衝刺；12/16 熱修正前，這時離狂暴只剩 15 秒<","r"],["據。）","字。）12/16 熱修正把狂暴延後 60 秒，現在約 5:00 才狂暴。","r"],[">治療",">補師","r"],["物","裝","r"],["物","裝","r"],["物","裝","r"],["\n","\n<section class=\"boss\" id=\"joe\"><header><p class=\"where\">門後三王開打前</p><h2>實戰影片：Joe愛玩遊戲</h2><p class=\"lead\">台服聯盟團 12/19 削弱後的 10 人直播，2 小時 45 分。前五王、拉弗斯和妲莉莎、德萊納都有擊殺；宋雅打了幾次，都在最後階段滅團，影片停在滅團那裡。影片沒有章節和字幕，下面的時間是本站對照畫面抓的大約位置。</p><ul class=\"facts\"><li>0:00 起 前五王</li><li>約 1:22 進牢獄</li><li>約 1:30 拉弗斯和妲莉莎</li><li>約 1:50 德萊納</li><li>約 2:12 起 宋雅</li></ul></header><div style=\"position:relative;padding-top:56.25%;margin:12px 0\"><iframe src=\"https://www.youtube-nocookie.com/embed/P2_3Oj70LTg\" title=\"Joe愛玩遊戲：10人地深獸穴團本 削弱後輕鬆打\" style=\"position:absolute;inset:0;width:100%;height:100%;border:0\" allow=\"encrypted-media; picture-in-picture\" allowfullscreen loading=\"lazy\"></iframe></div><p>影片放在 YouTube，這裡直接嵌入播放，不另外存檔。各王段落裡標「影片實戰」的，是影片團隊在團隊頻道裡的指揮和掉落，本站整理成文字；他們邊打邊講的語音沒有收錄。原片：<a href=\"https://www.youtube.com/watch?v=P2_3Oj70LTg\" target=\"_blank\" rel=\"noopener\">Joe愛玩遊戲 12/19 直播</a>。</p></section>\n<section class=\"boss\" id=\"prison\"><header><p class=\"where\">集滿五片裂片之後</p><h2>開門：沃達納爾牢獄</h2><p class=\"lead\">成就「深淵征服者」算的 8 王，就是前五隻加上門後三隻：德萊納‧歌木、拉弗斯和妲莉莎、宋雅‧暗聖。打完宋雅還有一隻選擇性的第九王 Umbrinoth，不算成就。</p><p class=\"hf\"><b>先看這裡</b>　門後四隻是文字整理，沒有圖。打法以 method.gg（12/17–12/18 更新）為主，再對照 Umbral Market、classicwowforever 依戰鬥記錄寫的攻略（12/22–12/23）。技能中文名有些是本站暫譯，後面附英文。</p></header>\n<ol class=\"steps\"><li class=\"step noimg\"><div class=\"txt\"><h3>拿到看守者胸針</h3><p>前五隻各掉一片裂片：腐化的寒嘯裂片、腐化的纏爪裂片、腐化的驚懼紡織者裂片、腐化的傷痛裂片、腐化的紫晶雷克斯裂片。</p><p>五片合成腐化寶石，拿到冬泉谷的看守者營地交給 Thera Duskwhisper 接任務，就能拿到<strong>看守者胸針</strong>（遊戲說明：允許出入地深獸穴的沃達納爾牢獄）。</p><p>團隊裡有一個人帶胸針，就能替全團開門。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>看守者聲望</h3><p>開門還要看守者聲望。副本裡的小怪只給到友善，之後要撿副本掉的「無瑕貓頭鷹雕像」交給看守者。要到哪一級各家說法不同，作者原本的說法是尊敬。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>門後怎麼走</h3><p>大廳有兩隻小王（Oghma、Ze'flaera），不難打。左邊是德萊納‧歌木，右邊是拉弗斯和妲莉莎，走上樓梯是宋雅‧暗聖。三隻的順序可以自己選，多數團隊先打最簡單的德萊納。</p><p>12/17 起德萊納和宋雅的擊殺也算進「深淵征服者」；12/18 修正宋雅房間卡戰鬥的問題，守望者寶箱所有參戰的人都能拿。</p></div></li></ol></section>\n<section class=\"boss\" id=\"dellynar\"><header><p class=\"where\">門後 · 牢獄左側</p><h2>德萊納‧歌木</h2><p class=\"lead\">門後最好打的一隻（method.gg 難度 2/5）。開打前把全團分成兩組，輪流擋秘法球，再跟著首領的推進換邊。</p><ul class=\"facts\"><li>2 坦 2 補 6 輸出</li><li>全團分兩組</li><li>每顆球輪流擋</li><li>10% 就結束</li></ul><p class=\"hf\"><b>12/16 熱修正</b>　血量 −20%、近戰 −20%；符文風暴 −33%，每跳之間多 1.5 秒；秘法球命中 −33%。</p><p class=\"hf\"><b>影片實戰</b>　Joe 的團用兩個標記分組（方塊組、菱形組），每組守自己的標記、不要跑到另一組那邊；分身靠近就跑開；首領傳送推進之後，兩組一起換到對面的方位。</p></header>\n<ol class=\"steps\"><li class=\"step noimg\"><div class=\"txt\"><h3>開打前：分成兩組</h3><p>兩組各 1 坦、1 補、3 輸出。四面牆中間放標記，喊位置比較快。</p><p>首領盡量留在房間中央，只有分身或推進逼你的時候才移。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>秘法球 <span class=\"en\">Arcane Orb</span></h3><p>球會飛向目前的坦克，到達時全團受重傷。路上每擋到一個人，傷害就降一些，最多算 3 個人。</p><p>被球打到的人 30 秒內再吃到球，傷害 <strong>+500%</strong>，所以兩組輪流擋，同一組不要連擋兩顆。</p><p>每顆球之後換坦。被點的坦克往外站一步，讓自己那組插到球和坦克中間。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>秘法幻象 <span class=\"en\">Arcane Images · Arcane Cascade</span></h3><p>開打會叫出 4 個打不死的分身，原地引導 24 秒，打附近的人；之後各自衝向一名隨機玩家，再引導一次。</p><p>不要站在分身旁邊。坦克大約每 24 秒把首領移到空的地方，讓兩組都有位置。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>符文風暴 <span class=\"en\">Runic Tempest</span></h3><p>隨機一人中 12 秒的高額持續傷害，5 碼內的人也會被打到。</p><p>被點的人離開人群 5 碼以上、開減傷；傷害高的話補師給大招。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>無情推進 <span class=\"en\">Inexorable Advance</span></h3><p>每兩顆球之後，首領和分身傳送到房間一側，再往對面推進大約四分之三，路上留下傷害地板，被壓到或站在後面都很痛。</p><p>全團跑到對面牆邊，等分身衝過來後再一起回到中間。推進結束後的那顆球傷害常常最高，補師先準備。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>10%：時間停止 <span class=\"en\">Time Stop</span></h3><p>全團被暈 12 秒，接著他開傳送門離開，戰鬥結束。推過 10% 前先把大家補滿。</p></div></li></ol><div class=\"roles\"><h3>職責速查</h3><dl><div class=\"tank\"><dt>坦克</dt><dd>每顆球後換坦；首領留中央，約 24 秒挪一次。</dd></div><div class=\"heal\"><dt>補師</dt><dd>顧好符文風暴的人；推進後的球前補滿。</dd></div><div class=\"melee\"><dt>近戰</dt><dd>照分組輪流擋球，避開分身。</dd></div><div class=\"ranged\"><dt>遠程</dt><dd>推進時跑到對面；被點符文風暴就離開人群。</dd></div></dl></div><div class=\"loot\"><h3>掉落</h3><ul><li><div><b>視差</b><span class=\"meta\">雙手武器</span><span>阿莫比玩家記到</span></div></li><li><div><b>爍步足靴</b><span class=\"meta\">鎖甲 · 靴子</span><span>阿莫比玩家記到</span></div></li><li><div><b>別處護腕</b><span class=\"meta\">鎖甲 · 護腕</span><span>阿莫比玩家記到</span></div></li><li><div><b>Inverted Stopwatch</b><span class=\"meta\">飾品</span><span>method.gg 列出</span></div></li></ul></div></section>\n<section class=\"boss\" id=\"ravus\"><header><p class=\"where\">門後 · 牢獄右側</p><h2>拉弗斯和妲莉莎</h2><p class=\"lead\">兩隻魔女共用一條血，打哪一隻都算（method.gg 難度 3/5）。重點是把兩隻分開、擋住被魅惑的人，炸彈丟到牆邊。</p><ul class=\"facts\"><li>2 坦 2–3 補</li><li>兩隻拉到房間兩端</li><li>被魅惑的人打到半血</li><li>炸彈丟牆邊</li></ul><p class=\"hf\"><b>12/16 熱修正</b>　兩隻血量各 −40%、近戰 −40%；強擊 −35%，激情新星 −20%，炸彈 −30%，被魅惑玩家得到的血量加成 −25%。</p><p class=\"hf\"><b>影片實戰</b>　Joe 的團一次擊殺。這次掉的手套是「守望者腐化手套」，另外掉了「情人之詐」。</p></header>\n<ol class=\"steps\"><li class=\"step noimg\"><div class=\"txt\"><h3>站位：兩隻分開坦</h3><p>兩隻靠太近會互相強化（Love Crazed：攻速 +50%、每下物理傷害 +300），所以坦克把它們拉到房間兩端。</p><p>遠程和補師站中間，兩邊都補得到。地上的水灘會越來越多，站位跟著慢慢調，保持兩隻分開。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>魅惑 <span class=\"en\">Primal Attraction</span></h3><p>大約每 40 秒，兩隻各魅惑一名「離自己最遠的非坦克」，被魅惑的人會走向首領，<strong>走到身邊就會死</strong>，首領還會得到強化。</p><p>把被魅惑的人打到 50% 血量就會解除；路上可以暈、緩速、放冰凍陷阱。近戰站在首領的另一側，讓被點的人要走比較遠。</p><p>method.gg 提醒：目標不一定是最遠的人，大家都要看。解除後補師幫他解掉緩速和持續傷害。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>炸彈 <span class=\"en\">Out With a Bang</span></h3><p>兩名隨機玩家身上出現光球，6 秒後在 15 碼內爆炸，並留下一大灘持續傷害的水灘（Wicked Discharge）。</p><p>拿到的人跑到牆邊，盡量疊在舊水灘旁，把中間留給大家；炸完回原位，下一次魅惑才會點到預期的人。</p><p>水灘會慢慢佔滿房間，要在沒地方站之前打完。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>激情新星 <span class=\"en\">Passion Nova</span></h3><p>兩隻都會放，打 30 碼內所有人。不要站在同時離兩隻都不到 30 碼的地方；讀條結束前補滿全團。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>強擊 <span class=\"en\">Ravish</span></h3><p>兩隻都會重擊自己的坦克，每次都開減傷，補師盯坦克補。</p></div></li></ol><div class=\"roles\"><h3>職責速查</h3><dl><div class=\"tank\"><dt>坦克</dt><dd>兩隻拉到兩端；每次強擊開減傷。</dd></div><div class=\"heal\"><dt>補師</dt><dd>強擊時補坦；激情新星前補滿；解除魅惑後解緩速和持續傷害。</dd></div><div class=\"melee\"><dt>近戰</dt><dd>站在首領另一側；有人被魅惑就轉打他到半血。</dd></div><div class=\"ranged\"><dt>遠程</dt><dd>暈、緩速、冰凍陷阱擋人；炸彈帶到牆邊。</dd></div></dl></div><div class=\"loot\"><h3>掉落</h3><ul><li><div><b>哨兵腐化手套</b><span class=\"meta\">T1 手套兌換物</span><span>阿莫比玩家記到（另有守望者版本，Joe 的影片掉的是守望者腐化手套）</span></div></li><li><div><b>情人之詐</b><span class=\"meta\">類型待查</span><span>Joe 的影片掉落</span></div></li><li><div><b>執著之鋒</b><span class=\"meta\">單手武器</span><span>阿莫比玩家記到</span></div></li><li><div><b>永恆奉獻褶裙</b><span class=\"meta\">腿部</span><span>阿莫比玩家記到</span></div></li></ul></div></section>\n<section class=\"boss\" id=\"sonya\"><header><p class=\"where\">門後 · 走上樓梯</p><h2>宋雅‧暗聖</h2><p class=\"lead\">八王的最後一隻（method.gg 難度 4/5，約 4–6 分鐘）。75%、50%、25% 各有一次轉場，每過一次就多一招，25% 出現必須限時打掉的復仇化身。</p><ul class=\"facts\"><li>2 坦 2 補 6 輸出</li><li>每次暗影打擊換坦</li><li>轉場跟著標記走</li><li>化身約 1 分鐘內打掉</li></ul><p class=\"hf\"><b>12/16 熱修正</b>　血量 −20%、近戰 −15%；刀扇間隔多 5 秒、直接 −20%、流血 −25%、範圍縮小；Deepening Shadows −50%；復仇化身血量 −20%、近戰 −25%。12/22 起復仇之靈的暗影球傷害 −25%（ForeverChanges 從遊戲資料讀到，官方沒有公告）。</p><p class=\"hf\"><b>影片實戰</b>　Joe 的團打了幾次，滅團都在最後出現靈魂的那段。團長開打前的提醒：補師留一半法力給最後 20%；近戰打一下就退開；地上的紫色東西要避開；全員爆發留到最後那一波。轉場時他們事先講好整團往同一個方向移動；也試過分散站，但分散時每一波都有人中招。</p></header>\n<ol class=\"steps\"><li class=\"step noimg\"><div class=\"txt\"><h3>第一階段（100–75%）：換坦</h3><p>坦克背靠牆站。強力踢擊會把坦克踢飛，緊接著暗影打擊：暗影傷害加持續暗影傷害，14 秒內緩速 25%、<strong>護甲 −95%</strong>。</p><p>另一名坦克要立刻嘲諷，不然被扣光護甲的坦克會被打死。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>閃現＋刀扇 <span class=\"en\">Fan of Knives</span></h3><p>她會閃到一名玩家身邊（偏好近戰範圍外的人）放刀扇，範圍高傷害再加流血。</p><p>遠程和補師彼此散開，補師補流血。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>轉場（75%、50%、25%）</h3><p>籠罩之影開始 22 秒的轉場，全團持續受小傷害。房間各處出現夜之陷阱，踩到會連同旁邊的人定身 6 秒，通常就是滅團。</p><p>她會傳送到隨機一人身邊放暗影彈幕：高傷害、擊退，留下永遠不會消失的暗影池，每次轉場三發。</p><p>打法：外圈放三個標記（例如星 → 月 → 叉），全團集合在標記上，她一閃過來就一起往逆時針避開，再集合誘導下一發，重複三次。每次轉場都換到乾淨的區域。</p><p>method.gg 說轉場在 75%、50%、25%；Umbral Market 的記錄則是每 60–80 秒一次。照戰鬥記錄準備最保險。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>渡鴉印記（第二階段起）</h3><p>守護雕像對一名玩家放追蹤光束，光束經過的人都會持續受高傷。被點的人拉著光束走，不要帶過隊友；躲到柱子後面可以擋住，但柱子旁容易有陷阱。</p><p>第三階段變成兩道光束。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>25%：復仇化身 <span class=\"en\">Avatar of Vengeance</span></h3><p>她把自己暈 5 秒，叫出復仇化身；<strong>化身活著時，宋雅受到的傷害 −99%</strong>。</p><p>兩名坦克各接一隻，站近一點方便換坦。全員爆發、藥水、工兵炸藥都留給化身，大約一分鐘內要打掉。</p><p>化身在場時會出現打不死的復仇之靈，對單人放暗影球，傷害越來越高；化身一死它們就消失。補師盯被暗影球打的人，暗影防護有幫助。</p><p>化身死後收掉宋雅，她只剩一點物理傷害加成。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>其他提醒</h3><p>這個房間的戰鬥復活常常失敗，滅團後走下樓喝水、上 Buff 比較快。</p></div></li></ol><div class=\"roles\"><h3>職責速查</h3><dl><div class=\"tank\"><dt>坦克</dt><dd>背靠牆；每次暗影打擊立刻換坦；25% 一人一隻，站近。</dd></div><div class=\"heal\"><dt>補師</dt><dd>補刀扇流血；轉場後補滿；最後階段盯暗影球的目標。</dd></div><div class=\"melee\"><dt>近戰</dt><dd>轉場時跟著標記走，避開暗影池和陷阱；爆發留給化身。</dd></div><div class=\"ranged\"><dt>遠程</dt><dd>散開躲刀扇；被渡鴉印記點到就拉著光束走。</dd></div></dl></div><div class=\"loot\"><h3>掉落</h3><ul><li><div><b>守望者腐化護腿</b><span class=\"meta\">T1 腿部兌換物</span><span>阿莫比玩家記到（另有哨兵、先驅者版本）</span></div></li><li><div><b>暗聖璽戒</b><span class=\"meta\">戒指</span><span>阿莫比玩家記到</span></div></li><li><div><b>Buriza-Do Kyanon</b><span class=\"meta\">遠程武器</span><span>method.gg 列出</span></div></li><li><div><b>Quel'Shalla, the Perfect Darkness</b><span class=\"meta\">單手武器</span><span>method.gg 列出</span></div></li></ul></div></section>\n<section class=\"boss\" id=\"umbrinoth\"><header><p class=\"where\">宋雅之後 · 選擇性第九王</p><h2>隱藏王 Umbrinoth</h2><p class=\"lead\">打完宋雅後，用職業復活術復活她的屍體，跟她對話（Show me the path, Priestess.），就會開出綠光通道。暴雪說這是選擇性挑戰，12 月的削弱都沒動他。</p><ul class=\"facts\"><li>約 225 萬血</li><li>8:34 狂暴</li><li>1 坦 3 補 6 輸出</li><li>主要是火焰傷害</li></ul></header>\n<ol class=\"steps\"><li class=\"step noimg\"><div class=\"txt\"><h3>地獄斬擊 <span class=\"en\">Infernal Slash</span></h3><p>約 0:10 開始、每 20 秒一次。正面 60 度扇形，約 8,400–10,000 火焰傷害由站在裡面的人平分；被打到的人 20 秒內再吃斬擊傷害 +50%，火焰抗性減不了。</p><p>最穩是全團十人一起站在正面分攤。也可以分兩組輪流（每次至少 5 人，坦克每次都在），絕對不要少於 5 人。坦克讓他面向大團。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>混沌之雨 <span class=\"en\">Rain of Chaos</span></h3><p>約 0:30 開始、每 30 秒一次，全團 6 秒火焰傷害（約 4,300），躲不掉，是全場一半以上的傷害。每次之前補滿；火焰抗性光環、圖騰有用。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>兩種印記</h3><p>末日印記 <span class=\"en\">Mark of Doom</span>：詛咒，10 秒內沒解就會死。解除時會炸 3 碼內的人，所以被點的人先離大家 5 碼，再讓德魯伊或法師解。</p><p>混沌印記 <span class=\"en\">Mark of Chaos</span>：腳下噴邪火 10 秒，結束的地方會出現一隻地獄火（10 碼火焰光環，一直留著，最後會有 8–10 隻）。被點的人跑到同一面牆再驅散，把地獄火排在牆邊。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>血量階段</h3><p>80%：北邊傳送門出 12 隻小鬼（兩波）。小鬼快死時會閃現並自爆（10 碼約 2,600–3,100 火焰），打斷或離開，用範圍技能一起清。</p><p>60%：東邊出狂暴的惡魔守衛，打一下回一大口血，不要坦它，讓一名遠程放風箏，暈、緩速，大約 30 秒內打死。</p><p>40%：西邊 4 隻地獄獵犬引導邪能灌注，幫他回血、減傷 15%，四隻一起暈住再殺。</p><p>20%：傳送門全開，他攻速 +15%。地獄獵犬暈一次後只打首領，小鬼不用管。約 15% 會讀 4 秒的坍方，全團暈 2 秒，讀條前補滿。他死的時候 15 碼內火焰爆炸，近戰先退開。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>進度檢查</h3><p>Umbral Market 的擊殺記錄：80% 約 1:30、60% 約 3:25、40% 約 5:10、20% 約 6:55，一般在 8:01 左右打死。3:00–3:40 還沒到 60%，大概會打到狂暴。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>掉落與相關物品</h3><p>裝等 72 的史詩，例如 Umbrinoth's Heart、Felbrand、Legionmaster's Handgrips；左右獠牙目前還沒人拿到。</p><p>他也是任務「The Darkened Glaive」的最後一步，獎勵 Quel'Shalla。12/21 遊戲資料裡出現飾品 Ravenlock's War Horn，可以召喚 Loren Ravenlock 幫忙打他，掉落位置還不知道。</p></div></li></ol><div class=\"roles\"><h3>職責速查</h3><dl><div class=\"tank\"><dt>坦克</dt><dd>站在正面帶斬擊；地獄火出現時把他帶到乾淨地面；80% 前站北、40% 前站西。</dd></div><div class=\"heal\"><dt>補師</dt><dd>混沌之雨前補滿；末日印記離人再解；混沌印記到牆邊再驅散。</dd></div><div class=\"melee\"><dt>近戰</dt><dd>站正面分攤斬擊；打斷或避開小鬼自爆；暈惡魔守衛。</dd></div><div class=\"ranged\"><dt>遠程</dt><dd>範圍清小鬼和獵犬；需要時接手放風箏惡魔守衛。</dd></div></dl></div></section>\n","r"],["。","。12/16 又再削弱了一次。","r"],["p></","p><p>門後三隻：method.gg 把德萊納評為 2/5、拉弗斯和妲莉莎 3/5、宋雅 4/5，多數團隊照這個順序打。</p></","r"],["><","><p>門後三王與隱藏王（12/23 版）整理自 method.gg 的 <a href=\"https://www.method.gg/wow-forever/raids/the-barrow-deeps/dellynar-songwood\">德萊納</a>、<a href=\"https://www.method.gg/wow-forever/raids/the-barrow-deeps/ravus-and-darlissa\">拉弗斯和妲莉莎</a>、<a href=\"https://www.method.gg/wow-forever/raids/the-barrow-deeps/sonya-darkhallow\">宋雅</a> 攻略，<a href=\"https://umbralmarket.com/forever/guides/barrow-deeps\">Umbral Market</a> 依戰鬥記錄寫的攻略（含 <a href=\"https://umbralmarket.com/forever/guides/barrow-deeps/umbrinoth\">Umbrinoth</a>，12/22–12/23），<a href=\"https://classicwowforever.com/boss-guides/umbrinoth/\">classicwowforever 的 Umbrinoth 攻略</a>（12/22），Kami Labs 的 <a href=\"https://kami-labs.fr/en/wow-forever/derniers-boss-des-profondeurs-des-saisons-wow-forever/\">The last 3 Barrow Deeps bosses</a>，以及 <a href=\"https://foreverchanges.pro/patch-notes\">ForeverChanges</a> 從遊戲資料讀到的 12/21–12/22 變動。首領、裂片、胸針和掉落的中文名稱查自<a href=\"https://wowamobi.com/dungeons/barrow-deeps\">阿莫比</a>（台服遊戲資料與玩家掉落記錄）；技能沒有台服譯名的是本站暫譯，後面附英文。官方 12/17、12/18 修正取自同一篇暴雪公告。</p><p>12/16 熱修正的數字取自暴雪官方 12/17 公告 <a href=\"https://worldofwarcraft.blizzard.com/en-us/news/24315281\">WoW: Forever Hotfixes</a>，技能名稱沿用本頁的譯名，本頁沒有的保留英文。</p><","r"],["數據","資料","r"],[">。<",">。</p><p>「實戰影片」一段和各王的「影片實戰」補充，來自 <a href=\"https://www.youtube.com/watch?v=P2_3Oj70LTg\" target=\"_blank\" rel=\"noopener\">Joe愛玩遊戲 12/19 直播</a>（10 人地深獸穴團本 削弱後輕鬆打），整理自畫面上的團隊頻道和拾取訊息。<","r"]]},"/onyxia":{"m":".hf{","o":[["}\n<","}\n.hf{background:var(--panel);border-left:3px solid var(--gold);border-radius:4px;padding:8px 12px;font-size:16px;margin-top:10px;max-width:46em}.hf b{color:var(--gold)}<","r"],["p></","p><p class=\"hf\"><b>12/16 熱修正</b>　官方 12/17 公告：奧妮克希亞血量 −33%，巢穴守衛和雛龍血量各 −30%。打法不變，下面的血量已經照比例換算。</p></","r"],["v><","v><a href=\"guides.html\">← 團本攻略</a><","r"],["本須知","場須知</a><a href=\"drakefire.html\">龍火護符","r"],["治療","補師","r"],["恐龍沼澤（Wyrmbog）","巨龍沼澤","r"],["guides.html#amulet\">團本攻略頁的龍火護符</a>","drakefire.html\">龍火護符專區</a>（聯盟、部落流程）","r"],["治療","補師","r"],["合","精煉藥","r"],["治療","補師","r"],["6","4","r"],[">",">（12/16 熱修正 −33%；修正前約 600 萬","r"],["倍","倍）","r"],["47 萬血","33 萬血（12/16 熱修正 −30%，修正前約 47 萬）","r"],[" <span class=\"en\">Phase 1</span>","","r"],["治療","補師","r"],["Flame Breath / Cleave / Wing Buffet","火息術／順劈斬／羽翼攻擊","r"],["焰吐息","息術","r"],["龍翼打","羽翼攻","r"],["龍尾","尾部","r"],[" <span class=\"en\">Tail Sweep</span>","","r"],[" <span class=\"en\">Phase 2</span>","","r"],["治療","補師","r"],["名治療","名補師。12/16 熱修正後雛龍血量 −30%","r"],["47 萬血","33 萬血（12/16 熱修正前約 47 萬）","r"],[" <span class=\"en\">Fireball</span>","","r"],[" <span class=\"en\">Phase 3</span>","","r"],[" <span class=\"en\">Bellowing Roar</span>","","r"],["Eruption","爆發","r"],[">治療",">補師","r"],["據","字","r"],["Corrupted Helm of the Warden","守望者腐化頭盔","r"],["Corrupted Helm of the Sentinel","哨兵腐化頭盔","r"],["Corrupted Helm of the Harbinger","先驅者腐化頭盔","r"],["Matron's Call","監護員的召喚","r"],["奶","補","r"],["Deceit","欺騙","r"],["物","裝","r"],[">整",">12/16 熱修正的數字取自暴雪官方 12/17 公告 <a href=\"https://worldofwarcraft.blizzard.com/en-us/news/24315281\">WoW: Forever Hotfixes</a>，換算後的血量是約略值。</p><p>整","r"]]},"/guides":{"m":"hf1216","o":[["（聯盟）","","r"],["理","理。</p>\n<p>還沒有龍火護符？看 <a href=\"drakefire.html\" style=\"color:#f2b632;font-weight:600\">龍火護符專區</a>：是什麼、聯盟和部落怎麼解。五人本看 <a href=\"brd.html\" style=\"color:#f2b632;font-weight:600\">黑石深淵全解教學</a>","r"],["存金幣買坐騎、付團費？看","在遊戲裡直接發需求、報名開團？裝","r"],["gold","addon","r"],["賺G攻略</a>：專業冷卻、採集、單刷、週常任務金和拍賣行","公會插件 R41 公會助手（0.6 BETA）</a>：下載和安裝說明","r"],["#amulet","drakefire.html","r"],["符","符 →</a><a href=\"brd.html\">黑石深淵 →","r"],["gold","addon","r"],["賺G攻略","公會插件","r"],["而且可以被嘲諷","黑龍能不能嘲諷，各家說法不同","r"],["本。<","本。</li>\n<li class=\"hf1216\">12/16 熱修正（官方 12/17 公告）：地深獸穴和海加爾山之巔的小怪血量 −15%、近戰傷害 −10%，所有首領再削弱（有改血量的多半 −10% 到 −40%，荒野之王 −40%，官方 12/17 更正）；奧妮克希亞血量 −33%，巢穴守衛和雛龍 −30%。站內三篇圖文攻略都已標上這次的改動。<","r"],["任務流程在本頁最下面","流程看<a href=\"drakefire.html\">龍火護符專區</a>（聯盟、部落都有）","r"],["目前只開前 5 隻首領，後 4 隻在門後，要守望者聲望換胸針才能進","共 8 隻首領：前 5 隻打完各掉一片裂片，集滿換看守者胸針、守望者聲望夠了，就能開門打後 3 隻","r"],["五","八","r"],["，","，前五王","r"],["\">\n","\">\n<li><span class=\"tag yt\">YouTube</span><a href=\"https://www.youtube.com/watch?v=P2_3Oj70LTg\" target=\"_blank\" rel=\"noopener\">Joe愛玩遊戲：10人地深獸穴團本 削弱後輕鬆打</a><span class=\"why\">中文，台服聯盟團 12/19 削弱後直播，2 小時 45 分。前五王、拉弗斯和妲莉莎、德萊納擊殺，宋雅打到最後階段。沒有章節，圖文攻略頁有大約時間。</span></li>\n","r"],["減","緩","r"],["班","邦","r"],["峰","山之巔","r"],["班達拉爾、老暮潛伏者、加拉里斯、卡斯里斯","邦達拉爾、老幽潛者、嘉拉利斯、卡思莉絲","r"],["迷時軍團、希爾維斯翠絲","時光流逝軍團、席兒維絲翠","r"],["（黑龍前置任務，聯盟）","與黑石深淵","r"],["永恆的流程跟經典版一樣（暴雪公告）。48 級可接，要打黑石深淵和黑石塔上層，需要組隊。任務名附英文，台服譯名可能略有不同","龍火護符的完整流程（聯盟 11 步、部落 12 步、黑石塔上層鑰匙）移到專區，任務名照遊戲內台服名稱","r"],["ol class=\"q\">\n<li><b>龍族的威脅（Dragonkin Menace）</b>：燃燒平原「摩根的崗哨」找海倫蒂斯（Helendis Riverhorn）接。到燃燒平原東北的恐翼小徑殺黑龍幼崽 15、黑龍人 10、黑龍族 4、黑龍 1，回報。多數是精英怪，建議組隊。</li>\n<li><b>真正的主人（The True Masters）</b>：赤脊山湖畔鎮找所羅門法官拿信 → 暴風城要塞跟伯瓦爾、普瑞斯托女士、再伯瓦爾對話 → 回所羅門 → 摩根的崗哨找馬克斯韋爾元帥 → 燃燒平原火焰峰找爛衣約翰（Ragged John）把對話聽完 → 回馬克斯韋爾。</li>\n<li><b>溫德索爾元帥（Marshal Windsor）</b>：黑石深淵，打審訊官格斯塔恩拿監獄鑰匙，在監獄區東南的牢房找到溫德索爾。</li>\n<li><b>被遺棄的希望（Abandoned Hope）</b>：回摩根的崗哨交給馬克斯韋爾。</li>\n<li><b>一張皺巴巴的紙條（A Crumpled Up Note）</b>：黑石深淵裡打怪掉落，交給溫德索爾。</li>\n<li><b>一線希望（A Shred of Hope）</b>：黑石深淵，打傀儡統帥阿格曼奇和安格弗將軍拿物品，交給溫德索爾。</li>\n<li><b>越獄！（Jail Break!）</b>：黑石深淵，護送溫德索爾出去（先把路上的怪清乾淨），回報馬克斯韋爾。</li>\n<li><b>暴風城的會合（Stormwind Rendezvous）</b>：暴風城英雄谷找侍從洛爾（Squire Rowe），叫出雷吉納德·溫德索爾。</li>\n<li><b>偉大的偽裝（The Great Masquerade）</b>：護送溫德索爾走進暴風城要塞，交給伯瓦爾。</li>\n<li><b>龍之眼（The Dragon's Eye）</b>：冬泉谷瑪索瑞爾上方找哈雷（Haleh），帶著龍之眼碎片進洞點符文。洞裡是 56–57 級精英龍類。</li>\n<li><b>龍火護符（Drakefire Amulet）</b>：黑石塔上層打達基薩斯將軍，拿「黑龍勇士之血」，回冬泉谷交給哈雷，拿到龍火護符。</li>\n</ol>\n<ul class=\"g\">\n<li><span class=\"tag web\">文字</span>","p><b>專區：</b><a href=\"drakefire.html\">龍火護符是什麼、怎麼解</a>　<b>五人本：</b>","r"],["https://www.warcrafttavern.com/forever/guides/onyxias-lair-attunement-alliance/\" target=\"_blank\" rel=\"noopener\">Warcraft Tavern：Onyxia's Lair Attunement Guide – Alliance（永恆）</a><span class=\"why\">英文，每一步都有 NPC 座標。</span></li>\n</ul","brd.html\">黑石深淵全解教學</a>（路線、鑰匙、20 隻首領、任務）</p","r"]]},"/lv60":{"m":"<!--tw1-->","o":[["e><","e><!--tw1--><","r"],["滿級","滿等","r"],["修","修正","r"],["滿級","滿等","r"],["周常","每週任務","r"],["性價比","CP 值","r"],["貼","帖","r"],["滿級","滿等","r"],["級","等","r"],["級","等","r"],["圖紙","配方","r"],["圖紙","設計圖","r"],["五","八","r"],["貼","帖","r"],["貼","帖","r"],["框","視窗","r"],["帖","文","r"],["帖","文","r"]]},"/winterveil":{"m":"<!--tw1-->","o":[["e></","e><!--tw1--></","r"],[" Forever","：永恆","r"],["練級","練等","r"],["框","視窗","r"]]},"/addon":{"m":"<!--tw1-->","o":[["4 ","4.1 ","r"],[">\n</",">\n<!--tw1--></","r"],["4 ","4.1 ","r"],[".0",".1-BETA","r"],["4 ","4.1 ","r"],["29","33","r"],[".0",".1-BETA","r"],["天。<","天。</li>\n<li>發完需求，清單會自動切回「全部」，馬上看得到自己剛發的。<","r"],[">你",">預設的 4 行是：<br>【分裝規則】主天賦用得到、而且比身上好的才按「需求」，其他一律「貪婪」。<br>副天賦想要的裝備，請先在隊伍頻道問，沒人主天賦需求再拿。<br>材料、圖紙、世界掉落的綠藍裝全部貪婪。有疑問先喊，不要先按，謝謝！<br>紫色裝綁大家全部按「需求」</li>\n<li>0.4.0 以前沒改過規則的人，更新後會自動換成這 4 行；自己改過的不會動。</li>\n<li>你","r"],["動貼。</","動貼。</li>\n</ul>\n\n<h3>誰有裝插件</h3>\n<ul>\n<li>「公會資訊」分頁右下會顯示現在線上有幾個人裝了 R41。按「名單」可以看名字和版本，按「重新整理」會再問一次（60 秒可以按一次）。</li>\n<li>也可以輸入 <code>/r41 who</code>。</li>\n<li>只會列出現在線上、裝了 0.4.1 以後版本的公會成員。還在用 0.4.0 以前版本的人不會出現在名單上。</","r"],["料","料</td></tr>\n<tr><td><code>/r41 who</code></td><td>看現在線上有誰裝了 R41 和各自的版本","r"],[".0",".1","r"],["上架","更新","r"]]},"/brd":{"m":"<!--nogold-->","o":[["\n<p class=\"lead\">想靠黑石深淵賺錢，看<a href=\"gold.html\">賺G攻略</a>。</p>","","r"]]}};
const enc = new TextEncoder();
function findB(u, p, from, end) {
  const n = p.length, last = (end ?? u.length) - n;
  for (let i = u.indexOf(p[0], from); i !== -1 && i <= last; i = u.indexOf(p[0], i + 1)) {
    let j = 1; while (j < n && u[i + j] === p[j]) j++;
    if (j === n) return i;
  }
  return -1;
}
function patchBytes(u, spec) {
  if (findB(u, enc.encode(spec.m), 0, Math.min(u.length, 32768)) !== -1) return null;
  const parts = []; let pos = 0;
  for (const [a, t, m] of spec.o) {
    const ab = enc.encode(a), i = findB(u, ab, pos);
    if (i === -1) continue;
    const cut = m === 'a' ? i + ab.length : i;
    parts.push(u.subarray(pos, cut), enc.encode(t));
    pos = m === 'b' ? i : i + ab.length;
  }
  parts.push(u.subarray(pos));
  return parts;
}
const SRC_NOTES = [',"裝備出處：查自阿莫比（wowamobi.com）物品資料庫，優先用阿莫比玩家在永恆實際記到的掉落、任務和商人；沒有玩家記錄的用經典版參考資料（標「經典版資料」）；阿莫比沒有的再查 MetaForge。百分比是掉落機率。點出處可開 ForeverChanges 的物品頁。"'];

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const bad = (msg, status = 400) => json({ error: msg }, status);

async function sha(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function clean(s, max) {
  return String(s ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\r\n?/g, '\n').trim().slice(0, max);
}
async function isAdmin(req, env) {
  const pw = req.headers.get('x-admin-password') || '';
  if (!env.ADMIN_PASSWORD || !pw) return false;
  return (await sha(pw)) === (await sha(env.ADMIN_PASSWORD));
}
async function listPosts(url, env) {
  const before = parseInt(url.searchParams.get('before') || '0', 10);
  const tag = url.searchParams.get('tag') || '';
  let sql = 'SELECT id,name,tag,when_text,body,created_at FROM posts WHERE parent_id IS NULL';
  const args = [];
  if (before > 0) { sql += ' AND id < ?'; args.push(before); }
  if (tag && TAGS.includes(tag)) { sql += ' AND tag = ?'; args.push(tag); }
  sql += ` ORDER BY id DESC LIMIT ${PAGE + 1}`;
  const { results: rows } = await env.DB.prepare(sql).bind(...args).all();
  const more = rows.length > PAGE; const posts = rows.slice(0, PAGE);
  let replies = [];
  if (posts.length) {
    const ids = posts.map(p => p.id);
    const q = `SELECT id,parent_id,name,body,created_at FROM posts WHERE parent_id IN (${ids.map(() => '?').join(',')}) ORDER BY id ASC`;
    replies = (await env.DB.prepare(q).bind(...ids).all()).results;
  }
  const by = {};
  for (const r of replies) (by[r.parent_id] ||= []).push(r);
  for (const p of posts) p.replies = by[p.id] || [];
  return json({ posts, more });
}

async function createPost(req, env, parentId) {
  let b; try { b = await req.json(); } catch { return bad('格式錯誤'); }
  if (b.website) return json({ ok: true });                 // 給機器人填的隱藏欄位
  const ip = req.headers.get('cf-connecting-ip') || '';
  const gap = GAP_SEC;
  const name = clean(b.name, LIM.name) || '匿名冒險者';
  const body = clean(b.body, LIM.body);
  if (!body) return bad('留言內容不能空白');
  const tag = parentId ? '' : (TAGS.includes(b.tag) ? b.tag : '其他');
  const when = parentId ? '' : clean(b.when, LIM.when);
  const now = Math.floor(Date.now() / 1000);
  const ipHash = (await sha('r41:' + ip)).slice(0, 24);
  const last = await env.DB.prepare('SELECT created_at FROM posts WHERE ip_hash = ? ORDER BY id DESC LIMIT 1').bind(ipHash).first();
  if (last && now - last.created_at < gap) return bad(`留言太快了，請等 ${gap - (now - last.created_at)} 秒再送出`, 429);
  if (parentId) {
    const p = await env.DB.prepare('SELECT id FROM posts WHERE id = ? AND parent_id IS NULL').bind(parentId).first();
    if (!p) return bad('找不到這則留言', 404);
  }
  const r = await env.DB.prepare('INSERT INTO posts (parent_id,name,tag,when_text,body,ip_hash,created_at) VALUES (?,?,?,?,?,?,?)')
    .bind(parentId || null, name, tag, when, body, ipHash, now).run();
  return json({ ok: true, id: r.meta.last_row_id });
}

async function deletePost(req, env, id) {
  if (!(await isAdmin(req, env))) return bad('管理密碼不對', 401);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM posts WHERE parent_id = ?').bind(id),
    env.DB.prepare('DELETE FROM posts WHERE id = ?').bind(id),
  ]);
  return json({ ok: true });
}

// ── 首頁「本週開團」：管理員可編輯的區塊（存 D1 blocks 表）。HTML 只留排版和顏色，存檔和顯示時都過濾一次。
const BLOCK_KEYS = ['raids'];
const BLOCK_MAX = 60000;
const KEEP_TAGS = new Set(['b','strong','i','em','u','s','br','p','div','span','font','a','ul','ol','li','h3','h4','hr','small','table','thead','tbody','tr','th','td']);
const DROP_TAGS = new Set(['script','style','iframe','frame','frameset','object','embed','applet','noscript','noembed','noframes','template','svg','math','form','input','button','textarea','select','option','link','meta','base','title','head','xmp','plaintext','listing','video','audio','source','track','canvas','img','picture','portal','dialog']);
const CSS_PROPS = new Set(['color','background-color','font-weight','font-style','font-size','text-decoration','text-align','line-height','border','border-left','border-color','border-radius','padding','margin']);
// 字體大小只收合理範圍：12～28px、0.75～1.75em/rem、75%～175%，或 small/medium/large/x-large 這類關鍵字。
function okFontSize(v) {
  v = String(v).trim().toLowerCase();
  if (['small','medium','large','x-large','smaller','larger','inherit'].includes(v)) return true;
  let m = /^(\d{1,2}(?:\.\d{1,2})?)px$/.exec(v); if (m) { const n = +m[1]; return n >= 12 && n <= 28; }
  m = /^(\d(?:\.\d{1,3})?)r?em$/.exec(v); if (m) { const n = +m[1]; return n >= 0.75 && n <= 1.75; }
  m = /^(\d{2,3}(?:\.\d)?)%$/.exec(v); if (m) { const n = +m[1]; return n >= 75 && n <= 175; }
  return false;
}
function cleanStyle(v) {
  const out = [];
  for (const d of String(v).split(';')) {
    const k = d.indexOf(':'); if (k < 0) continue;
    const prop = d.slice(0, k).trim().toLowerCase(); const val = d.slice(k + 1).trim();
    if (!CSS_PROPS.has(prop) || !val || val.length > 80) continue;
    if (prop === 'font-size' && !okFontSize(val)) continue;
    if (/url\s*\(|expression|javascript|vbscript|behavior|binding|@|\\|<|>|\/\*|&|position|"|'/i.test(val)) continue;
    if (!/^[#\w\s.,%()+\-!]*$/.test(val)) continue;
    out.push(prop + ':' + val);
  }
  return out.join(';');
}
function okHref(h) {
  h = String(h).trim();
  if (/[\s"'<>\\]/.test(h)) return '';
  if (/^https?:\/\//i.test(h) || /^#[\w\-]*$/.test(h) || /^\/?[\w\-./]+(\.html)?(#[\w\-]*)?$/.test(h) && !h.includes('..') && !h.startsWith('//')) return h;
  return '';
}
async function sanitizeHtml(html) {
  const rw = new HTMLRewriter()
    .on('*', { element(el) {
      const t = el.tagName.toLowerCase();
      if (DROP_TAGS.has(t)) { el.remove(); return; }
      if (!KEEP_TAGS.has(t)) { el.removeAndKeepContent(); return; }
      const attrs = [...el.attributes];
      for (const [n] of attrs) el.removeAttribute(n);
      for (const [n0, v] of attrs) {
        const n = n0.toLowerCase();
        if (n === 'class') { const c = v.replace(/[^\w\- ]/g, '').trim().slice(0, 60); if (c) el.setAttribute('class', c); }
        else if (n === 'style') { const s = cleanStyle(v); if (s) el.setAttribute('style', s); }
        else if (n === 'title') el.setAttribute('title', v.slice(0, 100));
        else if (n === 'color' && t === 'font' && /^#?[\w]{1,20}$/.test(v)) el.setAttribute('color', v);
        else if ((n === 'colspan' || n === 'rowspan') && (t === 'td' || t === 'th') && /^\d{1,2}$/.test(v)) el.setAttribute(n, v);
        else if (n === 'href' && t === 'a') { const h = okHref(v); if (h) el.setAttribute('href', h); }
      }
      if (t === 'a' && el.getAttribute('href') && /^https?:/i.test(el.getAttribute('href'))) { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener noreferrer'); }
    }, comments(c) { c.remove(); } })
    .onDocument({ comments(c) { c.remove(); }, doctype() {} });
  return (await rw.transform(new Response(String(html))).text()).slice(0, BLOCK_MAX);
}
async function getBlock(env, key) {
  try { return await env.DB.prepare('SELECT html,updated_at FROM blocks WHERE key = ?').bind(key).first(); } catch { return null; }
}
async function blockApi(req, env, parts, m) {
  const key = parts[1];
  if (!BLOCK_KEYS.includes(key)) return bad('Not found', 404);
  if (parts.length === 2 && m === 'GET') {
    const r = await getBlock(env, key);
    return json({ html: r ? r.html : null, updated_at: r ? r.updated_at : 0 });
  }
  if (!(await isAdmin(req, env))) return bad('管理密碼不對', 401);
  if (parts.length === 2 && m === 'PUT') {
    let b; try { b = await req.json(); } catch { return bad('格式錯誤'); }
    const raw = String(b.html ?? '');
    if (raw.length > BLOCK_MAX) return bad('內容太長了');
    const html = (await sanitizeHtml(raw)).trim();
    const now = Math.floor(Date.now() / 1000);
    const old = await getBlock(env, key);
    const st = [];
    if (old) st.push(env.DB.prepare('INSERT INTO block_history (key,html,saved_at) VALUES (?,?,?)').bind(key, old.html, old.updated_at));
    st.push(env.DB.prepare('INSERT INTO blocks (key,html,updated_at) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET html=excluded.html, updated_at=excluded.updated_at').bind(key, html, now));
    st.push(env.DB.prepare('DELETE FROM block_history WHERE key = ? AND id NOT IN (SELECT id FROM block_history WHERE key = ? ORDER BY id DESC LIMIT 30)').bind(key, key));
    await env.DB.batch(st);
    return json({ ok: true, html, updated_at: now });
  }
  if (parts.length === 3 && parts[2] === 'history' && m === 'GET') {
    const { results } = await env.DB.prepare('SELECT id,html,saved_at FROM block_history WHERE key = ? ORDER BY id DESC LIMIT 30').bind(key).all();
    return json({ history: results });
  }
  return bad('Not found', 404);
}

// 加入公會申請：前台送出，只有管理員看得到（只收遊戲資料）。
const CLASSES = ['戰士','聖騎士','獵人','盜賊','牧師','薩滿','法師','術士','德魯伊'];
const JOIN_GAP = 60, JOIN_DAY = 5;
async function joinApi(req, env, parts, m) {
  if (parts.length === 1 && m === 'POST') {
    let b; try { b = await req.json(); } catch { return bad('格式錯誤'); }
    if (b.website) return json({ ok: true });
    const name = clean(b.name, 24), cls = String(b.cls || ''), level = parseInt(b.level, 10);
    const discord = clean(b.discord, 40), note = clean(b.note, 300);
    if (!name) return bad('請填角色名稱');
    if (!CLASSES.includes(cls)) return bad('請選職業');
    if (!(level >= 1 && level <= 60)) return bad('等級請填 1 到 60');
    if (b.agree !== true) return bad('請先閱讀公會規定，並勾選同意');
    const now = Math.floor(Date.now() / 1000);
    const ipHash = (await sha('r41j:' + (req.headers.get('cf-connecting-ip') || ''))).slice(0, 24);
    const st = await env.DB.prepare('SELECT max(created_at) last, count(*) n FROM join_requests WHERE ip_hash = ? AND created_at > ?').bind(ipHash, now - 86400).first();
    if (st && st.last && now - st.last < JOIN_GAP) return bad(`剛剛已經送過了，請等 ${JOIN_GAP - (now - st.last)} 秒再試`, 429);
    if (st && st.n >= JOIN_DAY) return bad('今天送出的申請太多了，請明天再試', 429);
    await env.DB.prepare('INSERT INTO join_requests (name,cls,level,discord,note,ip_hash,created_at,done,agreed) VALUES (?,?,?,?,?,?,?,0,1)')
      .bind(name, cls, level, discord, note, ipHash, now).run();
    return json({ ok: true });
  }
  if (!(await isAdmin(req, env))) return bad('管理密碼不對', 401);
  if (parts.length === 1 && m === 'GET') {
    const { results } = await env.DB.prepare('SELECT id,name,cls,level,discord,note,created_at,done,agreed FROM join_requests ORDER BY id DESC LIMIT 300').all();
    return json({ requests: results });
  }
  const id = parseInt(parts[1], 10);
  if (parts.length !== 2 || !(id > 0)) return bad('Not found', 404);
  if (m === 'PATCH') {
    let b; try { b = await req.json(); } catch { return bad('格式錯誤'); }
    await env.DB.prepare('UPDATE join_requests SET done = ? WHERE id = ?').bind(b.done ? 1 : 0, id).run();
    return json({ ok: true });
  }
  if (m === 'DELETE') { await env.DB.prepare('DELETE FROM join_requests WHERE id = ?').bind(id).run(); return json({ ok: true }); }
  return bad('Not found', 404);
}

async function api(req, env, url) {
  if (!env.DB) return bad('留言板還沒接上資料庫', 503);
  const parts = url.pathname.replace(/\/+$/, '').split('/').slice(2); // after /api
  const m = req.method;
  if (parts[0] === 'admin' && m === 'POST') return (await isAdmin(req, env)) ? json({ ok: true }) : bad('管理密碼不對', 401);
  if (parts[0] === 'block') return blockApi(req, env, parts, m);
  if (parts[0] === 'join') return joinApi(req, env, parts, m);
  if (parts[0] !== 'posts') return bad('Not found', 404);
  if (parts.length === 1 && m === 'GET') return listPosts(url, env);
  if (parts.length === 1 && m === 'POST') return createPost(req, env, 0);
  const id = parseInt(parts[1], 10);
  if (!(id > 0)) return bad('Not found', 404);
  if (parts.length === 3 && parts[2] === 'replies' && m === 'POST') return createPost(req, env, id);
  if (parts.length === 2 && m === 'DELETE') return deletePost(req, env, id);
  return bad('Not found', 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      try { return await api(req, env, url); } catch (e) { return bad('伺服器錯誤，請稍後再試', 500); }
    }
    // 賺G攻略 2026-12-23 下架：舊連結回首頁。
    if (/^\/gold(\.html|\/)?$/.test(url.pathname)) return Response.redirect(url.origin + '/', 302);
    const isHome = url.pathname === '/' || url.pathname === '/index.html';
    let areq = req;
    if (isHome || PATCH[url.pathname.replace(/\.html$/, '')]) { const hh = new Headers(req.headers); hh.delete('if-none-match'); hh.delete('if-modified-since'); areq = new Request(req, { headers: hh }); }
    const res = await env.ASSETS.fetch(areq);
    // 首頁：留言板按鈕改名「需求互助」，沒有按鈕的舊版首頁自動補上；另外拿掉已不用的裝備出處說明。
    // 之後換上新版 index.html 時，這些替換找不到字串就不會動，可以保留。
    if (isHome && res.status === 200 && (res.headers.get('content-type') || '').includes('text/html')) {
      let html = await res.text();
      html = html.split('開團專區（留言板）').join('需求互助（留言板）');
      if (!html.includes('href="board.html"')) html = html.replace('<a class="gd" href="guides.html">', '<a class="gd" href="board.html">需求互助（留言板）</a> <a class="gd" href="guides.html">');
      for (const s of SRC_NOTES) html = html.split(s).join('');
      // 首頁：需求互助放最上面最大一塊，另外加 60 級攻略按鈕（新版 index.html 已內建時不動）。
      if (!html.includes('class="hub"')) {
        html = html.replace('<a class="gd" href="board.html">需求互助（留言板）</a> ', '<a class="gd" href="lv60.html">60 級之後做什麼</a> ');
        html = html.replace('<p class="dc">', '<a class="hub" href="board.html"><b>需求互助（留言板）</b><span>開任務團、組副本、找人幫忙做東西</span></a>\n<p class="dc">');
        html = html.replace('.dc a.gd:hover{background:#f2b632}', '.dc a.gd:hover{background:#f2b632}' + HUB_CSS);
      }
      // 首頁：三篇圖文攻略直接放一列連結，原本的團本攻略按鈕改名（新版 index.html 已內建時不動）。
      if (!html.includes('class="dc gl"')) {
        html = html.replace('<p class="dc">', GL_HTML + '\n<p class="dc">');
        html = html.replace('.hub:hover{background:#ffc94a}', '.hub:hover{background:#ffc94a}' + GL_CSS);
        html = html.split('團本攻略：黑龍・地深獸穴・海加爾山之巔').join('團本攻略總整理（影片・文章）');
      }
      // 首頁：龍火護符專區（在團本圖文攻略下面；新版 index.html 已內建時不動）。
      if (!html.includes('href="drakefire.html"')) html = html.replace('<p class="dc">', DF_HTML + '\n<p class="dc">');
      // 首頁：一般副本任務影片（在龍火護符專區下面；新版 index.html 已內建時不動）。
      if (!html.includes('href="dungeons.html"')) html = html.replace('<p class="dc">', DG_HTML + '\n<p class="dc">');
      // 首頁：公會插件下載按鈕（新版 index.html 已內建時不動）。
      if (!html.includes('href="addon.html"')) html = html.replace('<a class="gd" href="lv60.html">', ADDON_BTN + ' <a class="gd" href="lv60.html">');
      // 首頁：「加入公會」入口，放在需求互助下面（新版 index.html 已內建時不動）。
      if (!html.includes('href="join.html"')) {
        html = html.replace('<span>開任務團、組副本、找人幫忙做東西</span></a>\n', '<span>開任務團、組副本、找人幫忙做東西</span></a>\n<a class="hub join" href="join.html"><b>加入公會</b><span>填角色資料申請入會，管理員會在遊戲裡密你</span></a>\n');
        html = html.replace('.hub:hover{background:#ffc94a}', '.hub:hover{background:#ffc94a}.hub.join{background:transparent;border:1px solid #f2b632;color:#eadfc8}.hub.join b{color:#f2b632}.hub.join:hover{background:#2a2219}');
      }
      // 首頁：「本週開團」改用管理員在 raids-edit.html 編輯的內容（D1 blocks 表沒有資料時保留原本內容），下面加編輯連結。
      {
        const i = html.indexOf('<section id="raids">');
        const a = i < 0 ? -1 : html.indexOf('<div class="rd">', i);
        const z = a < 0 ? -1 : html.indexOf('<details class="dd">', a);
        if (a > 0 && z > a) {
          const r = env.DB ? await getBlock(env, 'raids') : null;
          let inner = html.slice(a, z);
          if (r && r.html != null) { try { inner = '<div class="rd">\n' + (await sanitizeHtml(r.html)) + '\n</div>\n'; } catch {} }
          html = html.slice(0, a) + inner + html.slice(z);
        }
      }
      // 首頁最下面：管理員用的「編輯本週開團」小連結（只有管理員會用到，不放在本週開團裡）。
      if (!html.includes('href="raids-edit.html"')) {
        const m = html.lastIndexOf('</main>');
        if (m > 0) html = html.slice(0, m) + '<p class="adm" style="text-align:right;font-size:12px;margin:32px 0 6px;opacity:.55"><a href="raids-edit.html" style="color:#8a7d64;text-decoration:none">管理員：編輯本週開團</a></p>\n' + html.slice(m);
      }
      const h = new Headers(res.headers); h.delete('content-length'); h.delete('etag');
      return new Response(html, { status: res.status, headers: h });
    }
    const spec = PATCH[url.pathname.replace(/\.html$/, '')];
    if (spec && res.status === 200 && (res.headers.get('content-type') || '').includes('text/html')) {
      const u = new Uint8Array(await res.arrayBuffer());
      let parts = patchBytes(u, spec);
      // 攻略總整理：加「一般副本任務影片」入口（新版 guides.html 已內建時不動）。
      if (url.pathname.replace(/\.html$/, '') === '/guides') {
        let t = new TextDecoder().decode(parts ? new Uint8Array(await new Blob(parts).arrayBuffer()) : u);
        if (!t.includes('href="dungeons.html"')) {
          t = t.replace('黑石深淵全解教學</a>。</p>', '黑石深淵全解教學</a>。</p>\n' + DG_GUIDE);
          t = t.replace('<a href="brd.html">黑石深淵 →</a>', '<a href="brd.html">黑石深淵 →</a><a href="dungeons.html">副本任務影片 →</a>');
          parts = [enc.encode(t)];
        }
      }
      const h = new Headers(res.headers); h.delete('content-length');
      if (parts) { const et = h.get('etag'); if (et) h.set('etag', et.replace(/"$/, '-' + PV + '"')); }
      return new Response(new Blob(parts || [u]), { status: 200, headers: h });
    }
    return res;
  },
};
