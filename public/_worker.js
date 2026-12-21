// r41.site 需求互助 API (Cloudflare Pages advanced mode).
// Bindings: DB (D1). Optional secret: ADMIN_PASSWORD.
const TAGS = ['任務團', '副本', '求幫忙做東西', '其他'];
const LIM = { name: 24, when: 40, body: 1000 };
const GAP_SEC = 10;          // 同一個人兩則留言至少隔幾秒
const PAGE = 50;
const HUB_CSS = '.hub{display:flex;align-items:center;gap:.6em;margin:.5em 0 .2em;padding:.55em .9em;border-radius:6px;background:#f2b632;color:#3a2a10;text-decoration:none;white-space:nowrap;overflow:hidden}.hub b{color:#1a140c;flex:none}.hub span{font-size:.9em;overflow:hidden;text-overflow:ellipsis}.hub:hover{background:#ffc94a}';
const GL_HTML = '<div class="gbx"><p class="gbt"><b>團本圖文攻略</b><span>削弱後打法，含站位圖</span></p><p class="dc gl"><a class="gd" href="onyxia.html">黑龍公主</a> <a class="gd" href="barrow-deeps.html">地深獸穴五王</a> <a class="gd" href="hyjal.html">海加爾山之巔 13 王</a></p></div>';
const ADDON_BTN = '<a class="gd" href="addon.html">公會插件下載（0.6 BETA）</a>';
const DF_HTML = '<div class="gbx"><p class="gbt"><b>龍火護符專區</b><span>進黑龍公主的通行證，團隊每個人都要有自己的一個</span></p><p class="dc gl df"><a class="gd" href="drakefire.html">龍火護符是什麼・怎麼解</a> <a class="gd" href="brd.html">黑石深淵全解教學</a></p></div>';
const DG_HTML = '<div class="gbx"><p class="gbt"><b>一般副本任務影片</b><span>練等時的五人副本，任務一趟全清，聯盟、部落都有</span></p><p class="dc gl dg"><a class="gd" href="dungeons.html">13～60 級副本任務影片</a></p></div>';
const DG_GUIDE = '<p>練等時的五人副本任務，看 <a href="dungeons.html" style="color:#f2b632;font-weight:600">一般副本任務影片</a>：每個副本的任務一趟全清，聯盟、部落都有。</p>';
const GL_CSS = '.gbx{margin:.5em 0 .2em;padding:.5em .9em .65em;border:1px solid #b8860b;border-radius:6px}.gbt{margin:0 0 .45em;display:flex;flex-wrap:wrap;align-items:baseline;gap:.15em .8em}.gbt b{color:#f2b632;font-size:1.05em}.gbt span{font-size:.85em;color:#d9c9a3}.dc.gl{margin:0}';
// 攻略頁線上修補：線上的 html 還是舊檔，送出時照這份清單改字（清單來源 patches_src.py）。
// 用位元組比對，不解碼整頁，1.4 MB 的地深獸穴頁也幾乎不花 CPU。新檔已含標記 m 時整頁不動。
const PV = 'p9';
const PATCH = {"/hyjal":{"m":".hf{","o":[["峰","山之巔","r"],["\n<","\n.hf{background:var(--panel);border-left:3px solid var(--gold);border-radius:4px;padding:8px 12px;font-size:16px;margin-top:10px;max-width:46em}.hf b{color:var(--gold)}<","r"],["峰","山之巔","r"],["Hyjal Summit · ","","r"],["新","新</p><p class=\"hf\"><b>12/16 熱修正</b>　官方 12/17 公告：小怪血量 −15%、近戰傷害 −10%，13 隻首領全部再削弱。每隻首領的改動寫在該段開頭，打法文字裡受影響的數字也標出來了。</p><p class=\"hf\"><b>12/17–12/21 更新</b>　官方 12/17 更正：荒野之王血量是 −40%（原公告寫 −60% 是筆誤），尼蘇斯碾壓荊棘的傷害削弱取消。另外補到阿拉羅就會開打敏德雷爾，荊棘議會和阿娜拉的人離開戰鬥區域會重置。各王開頭的「實戰補充」是台服團隊在 12/17 削弱後的打法。","r"],["v><","v><a href=\"guides.html\">← 團本攻略</a><","r"],["班","邦","r"],["暮暗潛伏","老幽潛","r"],["加拉里","嘉拉利","r"],["斯里斯","思莉絲","r"],["迷時","時光流逝","r"],["希爾維斯翠絲","席兒維絲翠","r"],["班","邦","r"],["斯里斯","思莉絲","r"],["開。<","開。12/16 熱修正後，所有小怪血量 −15%、近戰傷害 −10%。<","r"],["治療","補師","r"],["。<","。圖片是英文影片的截圖，畫面上的英文是影片原有的字，每張圖下面都有中文說明。<","r"],["班","邦","r"],["暮暗潛伏","幽潛","r"],["深淵者加拉里","『深淵』嘉拉利","r"],["斯里斯","思莉絲","r"],["鬼影纏身的卡斯里斯","陰森的卡思莉絲","r"],["迷時","時光流逝","r"],["希爾維斯翠絲·暮歌","席兒維絲翠","r"],[" 10 秒"," 15 秒","r"],["治療","補師","r"],["班","邦","r"],["班達拉爾 <span class=\"en\">Bandalar</span>","邦達拉爾","r"],["%。<","%。</p><p class=\"nerf\">12/16 熱修正：首領近戰 −30%，荊棘光環 −40%，天堂之怒和野性斬擊各 −25%，樹人近戰 −20%。</p><p class=\"hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>的打法：坦克把他反拉到 12 點鐘方向，大團在場中央集合。樹人從 12、3、6、9 點四個方向出來，三坦團讓二、三坦去接。糾纏根鬚點名後先別急著解，等天堂之怒點完名、知道誰要跑，再馬上驅散。<","r"],[" <span class=\"en\">Entangling Roots</span>","","r"],[">治療",">補師","r"],["物","裝","r"],["穿刺者 <i>Dreampiercer</i>","破除者","r"],[" <i>Seed of Eternity</i>","","r"],["暮暗潛伏者 → 加拉里斯 → 卡斯里斯","幽潛者 → 嘉拉利斯 → 卡思莉絲","r"],["暮暗潛伏者 <span class=\"en\">Old Gloomlurker</span>","幽潛者","r"],["%。<","%。</p><p class=\"nerf\">12/16 熱修正：首領近戰 −30%，陰森哀嚎 −25%，哀慟之擊 −40%，恐魔血量 −30%，Writhing Agony 改成每 3 秒一跳（原本 2 秒）。</p><p class=\"hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>：首領會在入口附近遊蕩，坦克接到後直接找最近的一棵樹背靠著，哀慟之擊就不會被打飛。削弱後陰森哀嚎幾乎沒壓力。記得要在 30 碼內才看得到首領本體。<","r"],["弟","怪","r"],["治療","補師","r"],["治療","補師","r"],["物","裝","r"],["深淵者加拉里斯 <span class=\"en\">Gharalis the Abyssal</span>","『深淵』嘉拉利斯","r"],["斯里斯","思莉絲","r"],["%。<","%。</p><p class=\"nerf\">12/16 熱修正：首領近戰 −30%，沸騰尖嘯直接和持續傷害各 −30%，惡毒撕咬直接 −40%、流血 −50%，惡臭瘴氣改成每 2 秒一跳（原本 1.5 秒），卡思莉絲在這場的傷害 −25%。</p><p class=\"hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>削弱後改成單坦、不換坦：把首領拉在水邊，中惡臭瘴氣的人直接跳進旁邊的水裡洗掉，噴在地上的酸液沒擋到大團就不用管。不要泡在水裡打王，每次沸騰尖嘯水都會跟著沸騰。<","r"],["減","緩","r"],["治療","補師","r"],["斯里斯","思莉絲","r"],["斯里斯","思莉絲","r"],["斯里斯","思莉絲","r"],["斯里斯","思莉絲","r"],["加拉里","嘉拉利","r"],["斯里斯","思莉絲","r"],["治療","補師","r"],["斯里斯","思莉絲","r"],["加拉里","嘉拉利","r"],["物","裝","r"],["鬼影纏身的卡斯里斯 <span class=\"en\">Kathris the Haunted</span>","陰森的卡思莉絲","r"],["弱。<","弱。</p><p class=\"nerf\">12/16 熱修正：血量 −20%；鬼影纏身間隔多 15 秒，尖嘯和籠罩之箭間隔各多 5 秒，籠罩之箭的效果剩 15 秒（原本 25 秒）；Tortured Mind 傷害 −30%、只打 5 人（原本 7 人）；Fragmented Soul 血量 −80%（應該就是點名後留下的幽魂）。</p><p class=\"hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>分兩種打法：一路衝到 10%（要單體輸出夠高），或每輪正常清幽魂（範圍輸出強、聖騎士多時比較好打）。看蝕魂術（全團暗影傷害）快好時再把她推過 30%、20%、10%，可以多 5 秒輸出和跑位。神聖憤怒排順序輪流暈幽魂，敏銳盜賊可以繼續打首領。<","r"],[">治療",">補師","r"],["強度","傷害與治療","r"],["迷時軍團 → 希爾維斯翠絲","時光流逝軍團 → 席兒維絲翠","r"],[" <span class=\"en\">Ancient of Decay</span>","","r"],["%。<","%。</p><p class=\"nerf\">12/16 熱修正：血量 −35%，近戰 −30%，黴菌感染 −40%；爆炸蘑菇出現的頻率減半，孢子爆炸 −60%，而且多顆蘑菇的傷害不會再疊在一起（3 秒內只算一次）。</p><p class=\"hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>：左右兩邊各派一名驅散，中黴菌感染的人跑到自己那一側，用標記標自己等驅散。不要原地跳，可能會重複算到又中一次。腐敗時全團照標記一起移動，下一輪再移到下一個標記，中間要保持乾淨。坦克兩層換一次。<","r"],["片菌","片蘑","r"],["菌","蘑","r"],["治療","補師","r"],["的菌","的蘑","r"],[" <i>Seed of Unreason</i>","","r"],["迷時軍團 <span class=\"en\">Time-Lost Battalion</span>","時光流逝軍團","r"],["候。<","候。</p><p class=\"nerf\">12/16 熱修正：三名指揮官血量各 −40%、近戰 −20%；混亂攻擊 −25%、濺射範圍 −20%，相位撕裂 −25%，投擲巨石 −60%；邪能引燃一次 5 人（原本 6 人）；護盾（Prismatic Aegis）吸收量 −40%、傷害 −15%；利爪德魯伊近戰 −50%、血量 −20%。</p><p class=\"hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>用三坦：一坦接正在場上的指揮官，一坦提早站到下一名指揮官出場的位置等著嘲諷（換場會清仇恨），三坦專拉援軍小怪；遠程派兩人打弓箭手。護盾一出來就停打小怪（弓箭手除外），全員分散全力破盾。投擲巨石全團一起跑位閃掉。<","r"],["命","命（12/16 熱修正後傷害 −60%）","r"],["害","害（12/16 熱修正後吸收量 −40%，約 6 萬）","r"],[">治療",">補師","r"],["背水一戰腿甲 <i>Legguards of the Last Stand</i>","殊死腿甲","r"],["希爾維斯翠絲·暮歌 <span class=\"en\">Sylvestris Dusksong</span>","席兒維絲翠","r"],["p></","p><p class=\"nerf\">12/16 熱修正：她和暴風怨靈血量各 −30%，跳彈和射擊各 −40%，風暴躍擊 −30%；毀滅之咒改成 15 秒後才爆（原本 10 秒）、一次 5 人（原本 8 人）、每 30–35 秒一次。</p><p class=\"hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>：雙坦，充能射擊會擊退坦克並清仇恨，另一名坦克立刻嘲諷。暴風怨靈一轉頭就是要放風暴躍擊，衝刺路線上不要站人。最後階段暴風怨靈身上有閃電光環，請獵人或薩滿開自然抗性，近戰注意血量。</p></","r"],["風暴怨靈（Stormwraith）","暴風怨靈","r"],["數 10 秒內要解除詛咒<","數結束前要解除詛咒（12/16 熱修正後是 15 秒）<","r"],["0","5","r"],["0 秒","5 秒（12/16 熱修正前是 10 秒）","r"],["風暴","暴風","r"],["與治療","與補師","r"],["治療","補師","r"],["治療","補師","r"],["減","緩","r"],["治療","補師","r"],["治療","補師","r"],["/p></h","/p><p class=\"nerf\">12/16 熱修正：血量 −10%，近戰 −15%；月之印記一次只點 3 人；星落 −30%，幽影印記 −30%，月火 −13%；Lunar Expulsion 和 Umbral Expulsion 傷害 −20%、範圍縮成 10 碼（原本 20 碼）；Lunar Venting 和 Lunar Bombardment 各 −25%；奇點改成每 1 秒一跳（原本 0.5 秒）。</p><p class=\"nerf\">12/17：離開她的戰鬥區域會重置。移動方向在房間內先講好，不要走出去。</p></h","r"],["人，","人（12/16 熱修正後一次 3 人），","r"],["治療","補師","r"],["治療","補師","r"],["強度","傷害與治療","r"],["%。<","%。</p><p class=\"nerf\">12/16 熱修正：敏德雷爾和阿拉羅血量各 −20%，敏德雷爾近戰 −12%；月火術直接 −20%、持續 −35%；旋風間隔多 20 秒；兩名女獵手血量和近戰 −20%，飛刃只彈 2 次（原本 4 次）；利爪德魯伊血量 −40%；Wither 和綻放一次各 4 人（原本 5 人）；光束（Lucent Beam）持續傷害 −40%、直接傷害 +15%、間隔多 15 秒。</p><p class=\"nerf\">12/17：補師補到阿拉羅就會開戰。全團 Buff 上好、確認準備好，再開始補。<","r"],[" <span class=\"en\">Druid of the Claw</span>","","r"],["Cyclone / Moonfire","颶風術／月火術","r"],[">治療",">補師","r"],["強度","傷害與治療","r"],["強度","傷害與治療","r"],["p></","p><p class=\"nerf\">12/16 熱修正：血量 −30%，近戰 −15%；不再施放冰冷刺骨，也不會再連擊（Thrash）；鋸齒倒刺直接 −25%、流血 −30%、一次 5 人（原本 6 人）、間隔多 15 秒，開場第一次晚 5 秒；多重射擊 −30%。</p></","r"],[" <span class=\"en\">Multi-Shot</span>","","r"],[">治療",">補師","r"],["整場都在傷害全團","在 12/16 熱修正後已經移除","r"],["術強度","術傷害與治療","r"],["/p></h","/p><p class=\"nerf\">12/16 熱修正：四名德魯伊血量 −15%；樹人血量 −50%，召喚樹人的間隔多 10 秒；颶風持續傷害 −40%、改成每 3 秒一跳、緩速效果減半、間隔多 15 秒；巨貓形態（Dire Cat Form）現在會讓牠造成的傷害減半，掃擊（Rake）改成每 3 秒一跳，槌擊（Maul）−25%；星湧術 −25%，但星歌女士的技能不能再靠卡視線躲；蟲群 −20%、一次 5 人（原本 10 人）；Empowering Roar 的增傷由 10% 降為 5%。</p><p class=\"nerf\">12/17：離開戰鬥區域會重置，開打前先講好房間邊界。</p></h","r"],[" · Hurricane","","r"],["減","緩","r"],["治療","補師","r"],["物","裝","r"],["物","裝","r"],["名治療","名補師","r"],["弱。<","弱。</p><p class=\"nerf\">12/16 熱修正：血量 −20%，近戰 −25%；翡翠閃電 −40%，Rootbound Agony −40%；碾壓荊棘血量 −30%（傷害 −10% 已在 12/17 取消），但不能再被暈眩；荊棘的讀條（Crushing Embrace）改成 25 秒（原本 20 秒）。</p><p class=\"hf\"><b>實戰補充</b>　荊棘不能再被暈眩，出現時留一組輸出立刻轉火打掉。（<a href=\"https://timesaver.gg/blog/wow-forever-hyjal-summit-raid-guide\">Timesaver</a> 12/18 版）<","r"],["；快讀完時用暈眩可以爭取一點時間","。12/16 熱修正後荊棘不能再被暈眩，只能打掉；讀條改成 25 秒（原本 20 秒）","r"],[">治療",">補師","r"],["物","裝","r"],["物","裝","r"],["物","裝","r"],["過。<","過。</p><p class=\"nerf\">12/16 熱修正：血量 −40%（官方 12/17 更正，原公告寫 −60%），近戰 −30%；夢境墜落 −60%；恐怖撕裂直接 −35%、持續 −40%；繭的血量 −30%；荒野精魂血量 −25%、爆炸傷害 −50%；Malignancy −20%。</p><p class=\"hf\"><b>實戰補充</b>　血量只少 40%，會比原本預期多約五成血。持續喊出荒野精魂的目標；如果精魂打得很輕鬆、首領血量卻跟不上，就多派一人打首領，精魂爆炸常死人就反過來，一次只調一個人。（<a href=\"https://timesaver.gg/blog/wow-forever-hyjal-summit-raid-guide\">Timesaver</a> 12/18 版）<","r"],["Chain Lightning","閃電鏈","r"],["治療","補師","r"],[">內",">「實戰補充」整理自巴哈姆特 WOW 哈啦板的台服團隊攻略 <a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">20人本海加爾山之巔 BOSS技能整理及打法分享</a>（12/17 削弱後更新）；想要可以直接套用的分工表和站位圖，可以看 ROLL 公會會長的 <a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682174\">海加爾山／地深獸穴攻略＋站位圖＋通關影片</a>。12/17 更正取自同一篇暴雪公告。</p><p>12/16 熱修正的數字取自暴雪官方 12/17 公告 <a href=\"https://worldofwarcraft.blizzard.com/en-us/news/24315281\">WoW: Forever Hotfixes</a>，技能名稱沿用本頁的譯名，本頁沒有的保留英文。</p><p>內","r"]]},"/barrow-deeps":{"m":".hf{","o":[["\n<","\n.hf{background:var(--panel);border-left:3px solid var(--gold);border-radius:4px;padding:8px 12px;font-size:16px;margin-top:10px;max-width:46em}.hf b{color:var(--gold)}<","r"],["Barrow Deeps · ","","r"],["新","新</p><p class=\"hf\"><b>12/16 熱修正</b>　官方 12/17 公告：小怪血量 −15%、近戰傷害 −10%，五隻首領全部再削弱（門後三隻也一起削弱）。每隻首領的改動寫在該段開頭，打法文字裡受影響的數字也標出來了。</p><p class=\"hf\"><b>12/21 新增</b>　頁面下方加了<a href=\"#prison\">門後三王與隱藏王</a>的文字打法。12/17 起，在冬泉谷入口死掉時，靈魂狀態可以找附近的守望者，直接傳送到海加爾山入口。","r"],["v><","v><a href=\"guides.html\">← 團本攻略</a><","r"],["本","場","r"],["井","井</a><a href=\"#prison\">門後三王</a><a href=\"#umbrinoth\">隱藏王","r"],["Lake Kel'Theril","凱斯利爾湖","r"],["Tainted Foothills","污化丘陵","r"],["爾監","爾牢","r"],["過","過，現在已經有團隊打通，打法見<a href=\"#prison\">門後三王</a>","r"],["治療","補師","r"],["治療","補師","r"],["。","。圖片是英文影片的截圖，畫面上的英文是影片原有的字，每張圖下面都有中文說明。","r"],[" <span class=\"en\">Chillhowl</span>","","r"],["l><","l><p class=\"hf\"><b>12/16 熱修正</b>　血量 −14%，近戰 −10%，石筍動盪 −10%，暴風雪 −20%。</p><","r"],["治療","補師","r"],[" <span class=\"en\">Stalagmite</span>","","r"],[" <span class=\"en\">Snowball</span>","","r"],["治療","補師","r"],[" <span class=\"en\">Rime Slam / Bitter Cold</span>","","r"],["嚴寒疾","寒冽狂","r"],["（Furious Smash）","","r"],["治療","補師","r"],["物","裝","r"],[" <i>Eskhandar's Pelt</i>","","r"],["物","裝","r"],["Crystalstring Hornbow","晶弦角弓","r"],["物","裝","r"],[" <span class=\"en\">Amethrax</span>","","r"],["壞","碎","r"],["l><","l><p class=\"hf\"><b>12/16 熱修正</b>　血量 −20%，近戰 −20%，晶簇脈衝 −25%，水晶破碎者 −20%，遍體鱗傷縮短為 15 秒（原本 20 秒），大紫水晶（Unstable Amethyst）的持續傷害 −25%。</p><","r"],["點。<","點。（12/16 熱修正後再 −25%。）<","r"],["治療","補師","r"],["壞","碎","r"],["20 秒內","15 秒內（12/16 熱修正前是 20 秒）","r"],["壞","碎","r"],["治療","補師","r"],["壞","碎","r"],["治療","補師","r"],["壞","碎","r"],["物","裝","r"],["物","裝","r"],["Crystalline Rampart","結晶壁壘","r"],["物","裝","r"],[" <span class=\"en\">Elder Tangleclaw</span>","","r"],["l><","l><p class=\"hf\"><b>12/16 熱修正</b>　首領血量 −10%、近戰 −20%；圖騰血量 −20%；閃電鏈 −20%；水圖騰的泡泡（Crushing Waters）血量 −20%、傷害 −25%；小土怪近戰 −20%。</p><","r"],[">治療",">補師","r"],[" <span class=\"en\">Chain Lightning</span>","","r"],["血","血（12/16 熱修正後傷害再 −20%）","r"],["Flame Nova","烈焰新星","r"],[">治療<",">補師<","r"],["物","裝","r"],["Blackmaw Chopper","黑喉砍斧","r"],["物","裝","r"],["物","裝","r"],["Khalith the Dreadspinner &amp; ","","r"],["l><","l><p class=\"hf\"><b>12/16 熱修正</b>　兩隻血量各 −10%；卡利斯跑得更慢；阿瑞克斯近戰 −30%；毀滅荒疫直接傷害 −15%、中毒 −25%；恐怖穿刺 −30%。</p><","r"],["鎖定","盯人","r"],["害","害（12/16 熱修正後 −15%）","r"],["治療","補師","r"],["驚懼","恐怖","r"],["害","害（12/16 熱修正後 −30%）","r"],["驚懼","恐怖","r"],["治療","補師","r"],["物","裝","r"],["Broodweaver's Sabatons","育織者脛甲","r"],["物","裝","r"],["物","裝","r"],[" <span class=\"en\">Well of Sorrow</span>","","r"],["4","5","r"],["暴","暴（12/16 延後 60 秒）","r"],["l><","l><p class=\"hf\"><b>12/16 熱修正</b>　狂暴時間延後 60 秒（原本 4:00，現在約 5:00）；腐化之淚血量 −10%；絕憫洪流 −25%；壓倒性的力量的傷害 −25%。</p><","r"],["（Violent Swell）","","r"],[" <span class=\"en\">Power Overwhelming</span>","","r"],["線","量","r"],["線","量","r"],["線","量","r"],[" <span class=\"en\">Merciless Flood</span>","","r"],[" <span class=\"en\">Hydraulic Press</span>","","r"],["：3:45 時仍在衝刺，離狂暴只剩 15 秒<","：3:45 時仍在衝刺；12/16 熱修正前，這時離狂暴只剩 15 秒<","r"],["據。）","字。）12/16 熱修正把狂暴延後 60 秒，現在約 5:00 才狂暴。","r"],[">治療",">補師","r"],["物","裝","r"],["物","裝","r"],["物","裝","r"],["\n","\n<section class=\"boss\" id=\"prison\"><header><p class=\"where\">集滿五片裂片之後</p><h2>門後三王與隱藏王</h2><p class=\"lead\">用看守者胸針打開沃達納爾牢獄，大廳有兩隻小王（Oghma、Ze'flaera），不難打。右邊是拉弗斯和妲莉莎，左邊是德萊納‧歌木，走上樓梯是宋雅‧暗聖。宋雅之後還有一隻隱藏王。</p><p class=\"hf\"><b>先看這裡</b>　下面三隻是文字整理，沒有圖。資料來自 12/16 的影片和公開戰鬥記錄，當時打通的團隊還不多，數字是 12/16 熱修正前的，請當作起點。</p></header></section>\n<section class=\"boss\" id=\"ravus\"><header><p class=\"where\">牢獄右側</p><h2>拉弗斯和妲莉莎</h2><p class=\"lead\">兩隻惡魔共用一條血，打哪一隻都算。重點是擋住被魅惑的人、把炸彈帶走。</p><ul class=\"facts\"><li>2 坦 3 補</li><li>兩隻相距 30 碼以上</li><li>擋住被魅惑的人</li><li>炸彈帶到後方</li></ul><p class=\"nerf\">12/16 熱修正：兩隻血量各 −40%、近戰 −40%；Ravish −35%，激情新星 −20%，炸彈 −30%，被魅惑玩家得到的血量加成 −25%。</p></header>\n<ol class=\"steps\"><li class=\"step noimg\"><div class=\"txt\"><h3>魅惑：別讓人走到首領身邊</h3><p>兩隻大約每 40 秒各魅惑一人，被魅惑的人會走向首領，<strong>走到 15 碼內會直接死</strong>。</p><p>用暈眩、冰凍或緩速擋住他。影片的做法：被魅惑的人固定是離另一隻首領最遠的人，兩條路線會在房間中間交叉，獵人把冰凍陷阱放在那裡，聖騎士再補自由祝福。</p><p>不要對被魅惑的人上持續傷害，他解除魅惑後還會一直掉血。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>炸彈 <span class=\"en\">Out With a Bang</span></h3><p>大約每 30 秒有一人身上出現粉紅色炸彈，帶到房間後方再讓它爆。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>激情新星 <span class=\"en\">Passion Nova</span></h3><p>兩隻首領要相距 30 碼以上，全團就只會吃到一次。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>Ravish：坦克重擊</h3><p>大約每 13 秒一次，坦克要開減傷。坦克倒下的話，下一次會打死別人。開打時把兩隻拉到房間後方。</p></div></li></ol><div class=\"roles\"><h3>職責速查</h3><dl><div class=\"tank\"><dt>坦克</dt><dd>兩隻拉到後方、相距 30 碼；Ravish 前開減傷。</dd></div><div class=\"heal\"><dt>補師</dt><dd>需要第 3 名補師；炸彈和新星前補滿。</dd></div><div class=\"melee\"><dt>近戰</dt><dd>被魅惑的人用暈眩擋住，不上持續傷害。</dd></div><div class=\"ranged\"><dt>遠程</dt><dd>冰凍陷阱、緩速擋人；被點炸彈就往後跑。</dd></div></dl></div></section>\n<section class=\"boss\" id=\"dellynar\"><header><p class=\"where\">牢獄左側</p><h2>德萊納‧歌木</h2><p class=\"lead\">門後最好打的一隻，前提是開打前把全團分成兩組，輪流擋秘法球。</p><ul class=\"facts\"><li>1–2 坦 2 補</li><li>全團分兩組輪流擋球</li><li>每顆球 3–4 人擋</li><li>時間停止前補滿</li></ul><p class=\"nerf\">12/16 熱修正：血量 −20%、近戰 −20%；符文風暴 −33%，每跳之間多 1.5 秒；秘法球命中 −33%。</p></header>\n<ol class=\"steps\"><li class=\"step noimg\"><div class=\"txt\"><h3>秘法球：分兩組輪流擋</h3><p>球每穿過一個人就少一層，到達時剩幾層，全團就各吃幾下。每顆球派 3–4 人站在路線上擋。</p><p>擋過球的人 30 秒內再碰到球，傷害會提高 500%，所以兩組要輪流。</p><p>坦克站在擋球的人後面幾步，讓自己最後才被打到。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>分身與傳送</h3><p>四個無敵的分身會傷害 8 碼內的人，全團一起往同一邊移動。</p><p>每兩顆球之後首領會傳送到牆邊，全團跑到對面那一側。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>符文風暴 <span class=\"en\">Runic Tempest</span></h3><p>被標記的人 12 秒內會傷害 5 碼內的人，要離開人群。影片建議補他，戰鬥記錄那邊建議把他隔開。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>10% 以下：時間停止</h3><p>全團會被暈住，先把所有人補滿再推過 10%。</p></div></li></ol><div class=\"roles\"><h3>職責速查</h3><dl><div class=\"tank\"><dt>坦克</dt><dd>站在擋球的人後面；影片用 2 坦，戰鬥記錄說 1 坦開減傷也行。</dd></div><div class=\"heal\"><dt>補師</dt><dd>時間停止前補滿全團；符文風暴的人要顧。</dd></div><div class=\"melee\"><dt>近戰</dt><dd>照分組輪流擋球，不要連續擋兩顆。</dd></div><div class=\"ranged\"><dt>遠程</dt><dd>首領傳送就跑到對面；被標記就離開人群。</dd></div></dl></div></section>\n<section class=\"boss\" id=\"sonya\"><header><p class=\"where\">走上樓梯</p><h2>宋雅‧暗聖</h2><p class=\"lead\">門後最難的一隻，資料也最少。坦克每次暗影打擊都要換，約 20% 會出現必須限時打掉的復仇化身。</p><ul class=\"facts\"><li>2 坦 2 補</li><li>每次暗影打擊換坦</li><li>站外圈，避開柱子</li><li>化身約 1 分鐘內打掉</li></ul><p class=\"nerf\">12/16 熱修正：血量 −20%、近戰 −15%；刀扇間隔多 5 秒、直接 −20%、持續 −25%、範圍縮小；Deepening Shadows −50%；復仇化身血量 −20%、近戰 −25%。12/18 修正：不會再卡在戰鬥中，守望者寶箱所有參戰的人都能拿。</p></header>\n<ol class=\"steps\"><li class=\"step noimg\"><div class=\"txt\"><h3>暗影打擊：每次都換坦</h3><p>大幅降低護甲，還帶持續暗影傷害，<strong>每次都要換坦</strong>。同時會把人踢飛，站在外圈，不要被踢進水池。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>刀扇、陷阱和渡鴉印記</h3><p>她每次傳送後會在身邊放刀扇，遠程要散開。</p><p>夜之陷阱會定身 6 秒，常藏在柱子和牆邊，盡量避開。</p><p>渡鴉印記是一道追著人的光束，躲到障礙物後面擋住視線就會斷。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>黑暗階段</h3><p>全團集中站在外圈。她傳送後全團一起往前走一段再停，重複三次，避開她留下的爆炸。</p><p>影片說在 75%、50%、25% 觸發；戰鬥記錄則是每 60–80 秒一次，以記錄為準。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>約 20%：復仇化身</h3><p>化身出現後，宋雅受到的傷害減少 99%。副坦接化身，全團把爆發、藥水和工兵炸藥留到這裡，<strong>大約一分鐘內要打掉</strong>。暗影防護有幫助。化身死後宋雅才打得動。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>戰鬥復活</h3><p>這個房間的戰鬥復活常常失敗，滅團後走下樓梯喝水、上 Buff 比較快。</p></div></li></ol><div class=\"roles\"><h3>職責速查</h3><dl><div class=\"tank\"><dt>坦克</dt><dd>每次暗影打擊換坦；副坦接復仇化身。</dd></div><div class=\"heal\"><dt>補師</dt><dd>黑暗階段和刀扇後補滿；暗影防護。</dd></div><div class=\"melee\"><dt>近戰</dt><dd>爆發留給復仇化身。</dd></div><div class=\"ranged\"><dt>遠程</dt><dd>刀扇時散開；用柱子擋渡鴉印記，但小心陷阱。</dd></div></dl></div></section>\n<section class=\"boss\" id=\"umbrinoth\"><header><p class=\"where\">宋雅之後</p><h2>隱藏王 Umbrinoth</h2><p class=\"lead\">打完宋雅後，讓補師復活她的屍體，就會開出往下的通道。暴雪說這是選擇性挑戰，不會再削弱。</p><ul class=\"facts\"><li>約 225 萬血</li><li>約 8 分半狂暴</li><li>主要是火焰傷害</li><li>還沒有完整打法</li></ul></header>\n<ol class=\"steps\"><li class=\"step noimg\"><div class=\"txt\"><h3>目前知道的機制</h3><p>12/15 美服 ice bear 第 16 次嘗試首殺，打了 8 分多鐘。</p><p>地獄斬擊由站在首領正面的人分攤，全團集合在同一個標記。</p><p>混亂印記：被點的人把地獄火帶離人群。</p><p>末日印記：10 秒內沒驅散就會死，並炸到 3 碼內的人，要散開。</p><p>虛空裂隙會叫出小鬼，後期還會加入地獄獵犬和狂暴的惡魔守衛。</p><p>首殺掉了三件裝等 72 的史詩：法系鎖甲手套、布甲肩膀和補師項鍊。</p></div></li></ol></section>\n","r"],["。","。12/16 又再削弱了一次。","r"],[">內",">門後三王與隱藏王整理自 Kami Labs 的 <a href=\"https://kami-labs.fr/en/wow-forever/derniers-boss-des-profondeurs-des-saisons-wow-forever/\">The last 3 Barrow Deeps bosses</a>（根據 Kesslive 12/16 的影片和 Umbral Market 的公開戰鬥記錄）與 <a href=\"https://kami-labs.fr/en/wow-forever/umbrinoth-boss-cache-wow-forever/\">Umbrinoth</a>；首領的中文名稱查自阿莫比，查不到的保留英文。12/17、12/18 修正取自同一篇暴雪公告。</p><p>12/16 熱修正的數字取自暴雪官方 12/17 公告 <a href=\"https://worldofwarcraft.blizzard.com/en-us/news/24315281\">WoW: Forever Hotfixes</a>，技能名稱沿用本頁的譯名，本頁沒有的保留英文。</p><p>內","r"],["數據","資料","r"]]},"/onyxia":{"m":".hf{","o":[["}\n<","}\n.hf{background:var(--panel);border-left:3px solid var(--gold);border-radius:4px;padding:8px 12px;font-size:16px;margin-top:10px;max-width:46em}.hf b{color:var(--gold)}<","r"],["p></","p><p class=\"hf\"><b>12/16 熱修正</b>　官方 12/17 公告：奧妮克希亞血量 −33%，巢穴守衛和雛龍血量各 −30%。打法不變，下面的血量已經照比例換算。</p></","r"],["v><","v><a href=\"guides.html\">← 團本攻略</a><","r"],["本須知","場須知</a><a href=\"drakefire.html\">龍火護符","r"],["治療","補師","r"],["恐龍沼澤（Wyrmbog）","巨龍沼澤","r"],["guides.html#amulet\">團本攻略頁的龍火護符</a>","drakefire.html\">龍火護符專區</a>（聯盟、部落流程）","r"],["治療","補師","r"],["合","精煉藥","r"],["治療","補師","r"],["6","4","r"],[">",">（12/16 熱修正 −33%；修正前約 600 萬","r"],["倍","倍）","r"],["47 萬血","33 萬血（12/16 熱修正 −30%，修正前約 47 萬）","r"],[" <span class=\"en\">Phase 1</span>","","r"],["治療","補師","r"],["Flame Breath / Cleave / Wing Buffet","火息術／順劈斬／羽翼攻擊","r"],["焰吐息","息術","r"],["龍翼打","羽翼攻","r"],["龍尾","尾部","r"],[" <span class=\"en\">Tail Sweep</span>","","r"],[" <span class=\"en\">Phase 2</span>","","r"],["治療","補師","r"],["名治療","名補師。12/16 熱修正後雛龍血量 −30%","r"],["47 萬血","33 萬血（12/16 熱修正前約 47 萬）","r"],[" <span class=\"en\">Fireball</span>","","r"],[" <span class=\"en\">Phase 3</span>","","r"],[" <span class=\"en\">Bellowing Roar</span>","","r"],["Eruption","爆發","r"],[">治療",">補師","r"],["據","字","r"],["Corrupted Helm of the Warden","守望者腐化頭盔","r"],["Corrupted Helm of the Sentinel","哨兵腐化頭盔","r"],["Corrupted Helm of the Harbinger","先驅者腐化頭盔","r"],["Matron's Call","監護員的召喚","r"],["奶","補","r"],["Deceit","欺騙","r"],["物","裝","r"],[">整",">12/16 熱修正的數字取自暴雪官方 12/17 公告 <a href=\"https://worldofwarcraft.blizzard.com/en-us/news/24315281\">WoW: Forever Hotfixes</a>，換算後的血量是約略值。</p><p>整","r"]]},"/guides":{"m":"hf1216","o":[["（聯盟）","","r"],["理","理。</p>\n<p>還沒有龍火護符？看 <a href=\"drakefire.html\" style=\"color:#f2b632;font-weight:600\">龍火護符專區</a>：是什麼、聯盟和部落怎麼解。五人本看 <a href=\"brd.html\" style=\"color:#f2b632;font-weight:600\">黑石深淵全解教學</a>","r"],["週常","每週","r"],["行","場。</p>\n<p>想在遊戲裡直接發需求、報名開團？裝 <a href=\"addon.html\" style=\"color:#f2b632;font-weight:600\">公會插件 R41 公會助手（0.6 BETA）</a>：下載和安裝說明","r"],["#amulet","drakefire.html","r"],["符","符 →</a><a href=\"brd.html\">黑石深淵 →","r"],["略 →</","略 →</a><a href=\"addon.html\">公會插件 →</","r"],["而且可以被嘲諷","黑龍能不能嘲諷，各家說法不同","r"],["本。<","本。</li>\n<li class=\"hf1216\">12/16 熱修正（官方 12/17 公告）：地深獸穴和海加爾山之巔的小怪血量 −15%、近戰傷害 −10%，所有首領再削弱（有改血量的多半 −10% 到 −40%，荒野之王 −40%，官方 12/17 更正）；奧妮克希亞血量 −33%，巢穴守衛和雛龍 −30%。站內三篇圖文攻略都已標上這次的改動。<","r"],["任務流程在本頁最下面","流程看<a href=\"drakefire.html\">龍火護符專區</a>（聯盟、部落都有）","r"],["後 4 ","後 3 ","r"],["減","緩","r"],["班","邦","r"],["峰","山之巔","r"],["班達拉爾、老暮潛伏者、加拉里斯、卡斯里斯","邦達拉爾、老幽潛者、嘉拉利斯、卡思莉絲","r"],["迷時軍團、希爾維斯翠絲","時光流逝軍團、席兒維絲翠","r"],["（黑龍前置任務，聯盟）","與黑石深淵","r"],["永恆的流程跟經典版一樣（暴雪公告）。48 級可接，要打黑石深淵和黑石塔上層，需要組隊。任務名附英文，台服譯名可能略有不同","龍火護符的完整流程（聯盟 11 步、部落 12 步、黑石塔上層鑰匙）移到專區，任務名照遊戲內台服名稱","r"],["ol class=\"q\">\n<li><b>龍族的威脅（Dragonkin Menace）</b>：燃燒平原「摩根的崗哨」找海倫蒂斯（Helendis Riverhorn）接。到燃燒平原東北的恐翼小徑殺黑龍幼崽 15、黑龍人 10、黑龍族 4、黑龍 1，回報。多數是精英怪，建議組隊。</li>\n<li><b>真正的主人（The True Masters）</b>：赤脊山湖畔鎮找所羅門法官拿信 → 暴風城要塞跟伯瓦爾、普瑞斯托女士、再伯瓦爾對話 → 回所羅門 → 摩根的崗哨找馬克斯韋爾元帥 → 燃燒平原火焰峰找爛衣約翰（Ragged John）把對話聽完 → 回馬克斯韋爾。</li>\n<li><b>溫德索爾元帥（Marshal Windsor）</b>：黑石深淵，打審訊官格斯塔恩拿監獄鑰匙，在監獄區東南的牢房找到溫德索爾。</li>\n<li><b>被遺棄的希望（Abandoned Hope）</b>：回摩根的崗哨交給馬克斯韋爾。</li>\n<li><b>一張皺巴巴的紙條（A Crumpled Up Note）</b>：黑石深淵裡打怪掉落，交給溫德索爾。</li>\n<li><b>一線希望（A Shred of Hope）</b>：黑石深淵，打傀儡統帥阿格曼奇和安格弗將軍拿物品，交給溫德索爾。</li>\n<li><b>越獄！（Jail Break!）</b>：黑石深淵，護送溫德索爾出去（先把路上的怪清乾淨），回報馬克斯韋爾。</li>\n<li><b>暴風城的會合（Stormwind Rendezvous）</b>：暴風城英雄谷找侍從洛爾（Squire Rowe），叫出雷吉納德·溫德索爾。</li>\n<li><b>偉大的偽裝（The Great Masquerade）</b>：護送溫德索爾走進暴風城要塞，交給伯瓦爾。</li>\n<li><b>龍之眼（The Dragon's Eye）</b>：冬泉谷瑪索瑞爾上方找哈雷（Haleh），帶著龍之眼碎片進洞點符文。洞裡是 56–57 級精英龍類。</li>\n<li><b>龍火護符（Drakefire Amulet）</b>：黑石塔上層打達基薩斯將軍，拿「黑龍勇士之血」，回冬泉谷交給哈雷，拿到龍火護符。</li>\n</ol>\n<ul class=\"g\">\n<li><span class=\"tag web\">文字</span>","p><b>專區：</b><a href=\"drakefire.html\">龍火護符是什麼、怎麼解</a>　<b>五人本：</b>","r"],["https://www.warcrafttavern.com/forever/guides/onyxias-lair-attunement-alliance/\" target=\"_blank\" rel=\"noopener\">Warcraft Tavern：Onyxia's Lair Attunement Guide – Alliance（永恆）</a><span class=\"why\">英文，每一步都有 NPC 座標。</span></li>\n</ul","brd.html\">黑石深淵全解教學</a>（路線、鑰匙、20 隻首領、任務）</p","r"]]},"/gold":{"m":"<!--tw1-->","o":[["e><","e><!--tw1--><","r"],["週常","每週任務","r"],["行","場","r"],["合","精煉藥","r"],["合","精煉藥","r"],["（奧術水晶）","","r"],["合","精煉藥","r"],["合","精煉藥","r"],["合","精煉藥","r"],["合","精煉藥","r"],["奧術","秘法","r"],["奧術","秘法","r"],["合劑圖紙","精煉藥劑配方","r"],["圖紙","配方","r"],["合劑（命中、暴","精煉藥劑（命中、致命一","r"],["暴擊合","致命一擊精煉藥","r"],["暴","致命一","r"],["圖紙","設計圖","r"],["奧術","秘法","r"],["數據","資料","r"],["數據","資料","r"],["數據","資料","r"],["數據","資料","r"],["修","修正","r"],["修：","修正：","r"],["修","修正","r"],["週常","每週任務","r"],["T 奶","坦補","r"],["合","精煉藥","r"],["合","精煉藥","r"],["修","修正","r"],["合","精煉藥","r"],["合","精煉藥","r"],["合","精煉藥","r"],["修後","修正後","r"]]},"/lv60":{"m":"<!--tw1-->","o":[["e><","e><!--tw1--><","r"],["滿級","滿等","r"],["修","修正","r"],["滿級","滿等","r"],["周常","每週任務","r"],["性價比","CP 值","r"],["貼","帖","r"],["滿級","滿等","r"],["級","等","r"],["級","等","r"],["圖紙","配方","r"],["圖紙","設計圖","r"],["貼","帖","r"],["貼","帖","r"],["框","視窗","r"],["帖","文","r"],["帖","文","r"]]},"/winterveil":{"m":"<!--tw1-->","o":[["e></","e><!--tw1--></","r"],[" Forever","：永恆","r"],["練級","練等","r"],["框","視窗","r"]]},"/addon":{"m":"<!--tw1-->","o":[["4 ","4.1 ","r"],[">\n</",">\n<!--tw1--></","r"],["4 ","4.1 ","r"],[".0",".1-BETA","r"],["4 ","4.1 ","r"],["29","33","r"],[".0",".1-BETA","r"],["天。<","天。</li>\n<li>發完需求，清單會自動切回「全部」，馬上看得到自己剛發的。<","r"],[">你",">預設的 4 行是：<br>【分裝規則】主天賦用得到、而且比身上好的才按「需求」，其他一律「貪婪」。<br>副天賦想要的裝備，請先在隊伍頻道問，沒人主天賦需求再拿。<br>材料、圖紙、世界掉落的綠藍裝全部貪婪。有疑問先喊，不要先按，謝謝！<br>紫色裝綁大家全部按「需求」</li>\n<li>0.4.0 以前沒改過規則的人，更新後會自動換成這 4 行；自己改過的不會動。</li>\n<li>你","r"],["動貼。</","動貼。</li>\n</ul>\n\n<h3>誰有裝插件</h3>\n<ul>\n<li>「公會資訊」分頁右下會顯示現在線上有幾個人裝了 R41。按「名單」可以看名字和版本，按「重新整理」會再問一次（60 秒可以按一次）。</li>\n<li>也可以輸入 <code>/r41 who</code>。</li>\n<li>只會列出現在線上、裝了 0.4.1 以後版本的公會成員。還在用 0.4.0 以前版本的人不會出現在名單上。</","r"],["料","料</td></tr>\n<tr><td><code>/r41 who</code></td><td>看現在線上有誰裝了 R41 和各自的版本","r"],[".0",".1","r"],["上架","更新","r"]]}};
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
      // 首頁：需求互助放最上面最大一塊，另外加 60 級攻略、賺G攻略按鈕（新版 index.html 已內建時不動）。
      if (!html.includes('class="hub"')) {
        html = html.replace('<a class="gd" href="board.html">需求互助（留言板）</a> ', '<a class="gd" href="lv60.html">60 級之後做什麼</a> <a class="gd" href="gold.html">賺G攻略</a> ');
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
