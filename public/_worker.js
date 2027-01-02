// r41.site 需求互助 API (Cloudflare Pages advanced mode).
// Bindings: DB (D1). Optional secret: ADMIN_PASSWORD.
const TAGS = ['任務團', '副本', '求幫忙做東西', '其他'];
const LIM = { name: 24, when: 40, body: 1000 };
const GAP_SEC = 10;          // 同一個人兩則留言至少隔幾秒
const PAGE = 50;
const HUB_CSS = '.hub{display:flex;align-items:center;gap:.6em;margin:.5em 0 .2em;padding:.55em .9em;border-radius:6px;background:#f2b632;color:#3a2a10;text-decoration:none;white-space:nowrap;overflow:hidden}.hub b{color:#1a140c;flex:none}.hub span{font-size:.9em;overflow:hidden;text-overflow:ellipsis}.hub:hover{background:#ffc94a}';
const GL_HTML = '<details class="gbx"><summary>團本圖文攻略</summary><p class="gbs">含站位圖、動畫</p><p class="dc gl"><a class="gd" href="onyxia.html">黑龍公主</a> <a class="gd" href="barrow-deeps.html">地深獸穴八王 <b class="nw">(NEW)</b></a> <a class="gd" href="hyjal.html">海加爾山之巔 13 王</a> <a class="gd" href="guides.html">團本攻略總整理（影片・文章）</a></p></details>';
const ADDON_BTN = '<a class="gd" href="addon.html">公會插件下載（0.7.2 BETA）</a>';
const DF_HTML = '<details class="gbx"><summary>龍火護符專區</summary><p class="gbs">進黑龍公主的通行證，團隊每個人都要有自己的一個</p><p class="dc gl df"><a class="gd" href="drakefire.html">龍火護符是什麼・怎麼解</a> <a class="gd" href="brd.html">黑石深淵全解教學</a></p></details>';
const DG_HTML = '<details class="gbx"><summary>一般副本任務影片</summary><p class="gbs">練等時的五人副本，任務一趟全清，聯盟、部落都有</p><p class="dc gl dg"><a class="gd" href="dungeons.html">13～60 級副本任務影片</a></p></details>';
const L6_HTML = '<details class="gbx"><summary>其他</summary><p class="gbs">滿級攻略、查別人的裝等、公會插件</p><p class="dc gl"><a class="gd" href="lv60.html">60 級之後做什麼</a> <a class="gd" href="all60.html">60 級裝等查詢（台灣 PvP 聯盟）</a> ' + ADDON_BTN + '</p></details>';
const DG_GUIDE = '<p>練等時的五人副本任務，看 <a href="dungeons.html" style="color:#f2b632;font-weight:600">一般副本任務影片</a>：每個副本的任務一趟全清，聯盟、部落都有。</p>';
const GL_CSS = '.gbg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:.5em;align-items:start;margin:.5em 0 .2em}.gbx{border:1px solid #b8860b;border-radius:6px}.gbx summary{display:flex;align-items:center;justify-content:space-between;gap:.8em;min-height:44px;padding:0 .9em;color:#f2b632;font-weight:600;cursor:pointer;list-style:none;border-radius:6px}.gbx summary::-webkit-details-marker{display:none}.gbx summary::after{content:"";flex:none;width:.5em;height:.5em;margin-top:-.25em;border:solid #f2b632;border-width:0 2px 2px 0;transform:rotate(45deg)}.gbx[open] summary::after{margin-top:.25em;transform:rotate(225deg)}.gbx summary:hover{background:#2a2219}.gbx summary:focus-visible{outline:2px solid #f2b632;outline-offset:2px}.gbx .gbs{margin:0;padding:0 .9em .5em;font-size:.85em;color:#d9c9a3}.gbx .dc{padding:0 .9em .75em}.dc.gl{margin:0}.nw{color:#c4160a;background:#fff3c4;border-radius:4px;padding:0 .3em;font-size:.85em;white-space:nowrap;animation:nw 1.1s ease-in-out infinite}@keyframes nw{50%{opacity:.25}}@media(prefers-reduced-motion:reduce){.nw{animation:none}}';
// 攻略頁線上修補：線上的 html 還是舊檔，送出時照這份清單改字（清單來源 patches_src.py）。
// 用位元組比對，不解碼整頁，1.4 MB 的地深獸穴頁也幾乎不花 CPU。新檔已含標記 m 時整頁不動。
const PV = 'p16';
const PATCH = {"/hyjal":{"m":".hf{","o":[["峰","山之巔","r"],["（削弱後）","","r"],["\n<","\n.hf{background:var(--panel);border-left:3px solid var(--gold);border-radius:4px;padding:8px 12px;font-size:16px;margin-top:10px;max-width:46em}.hf b{color:var(--gold)}<","r"],["峰","山之巔","r"],["Hyjal Summit · ","","r"],["已依 12 月 10 日削弱與作者 12 月 14 日更正更新","13 隻首領逐一解說","r"],["v><","v><a href=\"guides.html\">← 團本攻略</a><","r"],["班","邦","r"],["暮暗潛伏","老幽潛","r"],["加拉里","嘉拉利","r"],["斯里斯","思莉絲","r"],["迷時","時光流逝","r"],["希爾維斯翠絲","席兒維絲翠","r"],["班","邦","r"],["斯里斯","思莉絲","r"],["在 12/10 之後變得更","很","r"],["整。<","整。各王開頭的「實戰補充」，沒有另外註明的是台服團隊的打法。<","r"],["治療","補師","r"],["。<","。圖片是英文影片的截圖，畫面上的英文是影片原有的字，每張圖下面都有中文說明。<","r"],["來自削弱<strong>之前</strong>的記錄，只能看相對難度","取自 <a href=\"https://talentsforever.com/raids/hyjal-summit\">Talents Forever</a> 整理的戰鬥記錄。真正的關卡是荊棘議會、敏德雷爾、尼蘇斯和荒野之王","r"],["班","邦","r"],["63","0","r"],["暮暗潛伏","幽潛","r"],["6","","r"],["深淵者加拉里","『深淵』嘉拉利","r"],["7","","r"],["斯里斯","思莉絲","r"],["鬼影纏身的卡斯里斯","陰森的卡思莉絲","r"],["87","39","r"],["82","7","r"],["迷時","時光流逝","r"],["75","2","r"],["希爾維斯翠絲·暮歌","席兒維絲翠","r"],["53","0","r"],[" 10 秒"," 15 秒","r"],["94","17","r"],["83","58","r"],["84","18","r"],["（樣本很少，僅供參考）","","r"],["91","76","r"],[">7",">5","r"],["治療","補師","r"],["90","55","r"],["班","邦","r"],["班達拉爾 <span class=\"en\">Bandalar</span>","邦達拉爾","r"],["nerf\">12/10 改動：首領與樹人血量 −20%，荊棘光環 −15%，所有怪物近戰傷害 −25%","hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>的打法：坦克把他反拉到 12 點鐘方向，大團在場中央集合。樹人從 12、3、6、9 點四個方向出來，三坦團讓二、三坦去接。糾纏根鬚點名後先別急著解，等天堂之怒點完名、知道誰要跑，再馬上驅散。</p><p class=\"hf\"><b>節奏</b>　一輪約 61 秒：樹人約 20 秒開始叫，根鬚約 49 秒，天堂之怒約 52 秒，6 秒後爆炸。樹人在 48 秒前清完，場面才乾淨；同時中根鬚和天堂之怒的人先解","r"],["，拖","，先接最遠的，拖","r"],[" <span class=\"en\">Entangling Roots</span>","","r"],["傷","傷，血低就先退開一下","r"],[">治療",">補師","r"],["物","裝","r"],["穿刺者 <i>Dreampiercer</i>","破除者","r"],[" <i>Seed of Eternity</i>","","r"],["暮暗潛伏者 → 加拉里斯 → 卡斯里斯","幽潛者 → 嘉拉利斯 → 卡思莉絲","r"],["暮暗潛伏者 <span class=\"en\">Old Gloomlurker</span>","幽潛者","r"],["nerf\">12/10 改動：恐魔血量 −25%，陰森哀嚎 −10%，怪物近戰傷害 −25%","hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>：首領會在入口附近遊蕩，坦克接到後直接找最近的一棵樹背靠著，哀慟之擊就不會被打飛。陰森哀嚎幾乎沒壓力。記得要在 30 碼內才看得到首領本體。</p><p class=\"hf\"><b>節奏</b>　他和霧潛伏者都是潛行的，坦克走前面，全團一起下水；離開水域會重置。陰森哀嚎約 17 秒開始，每 16–20 秒一次","r"],["弟","怪","r"],[" 30 秒"," 33 秒","r"],["0","4","r"],["在房間四周放好","沿著湖邊放 6–8 個","r"],["輸出","，除了主坦和兩名補師，其他人都","r"],["，並帶一到兩名治療","","r"],[" class=\"fix\"><b>作者更正</b>　",">","r"],["治療","補師","r"],["物","裝","r"],["深淵者加拉里斯 <span class=\"en\">Gharalis the Abyssal</span>","『深淵』嘉拉利斯","r"],["斯里斯","思莉絲","r"],["nerf\">12/10 改動：沸騰尖嘯直接傷害 −10%、流血 −20%，怪物近戰傷害 −25%","hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>用單坦、不換坦：把首領拉在水邊，中惡臭瘴氣的人直接跳進旁邊的水裡洗掉，噴在地上的酸液沒擋到大團就不用管。不要泡在水裡打王，每次沸騰尖嘯水都會跟著沸騰。</p><p class=\"hf\"><b>節奏</b>　沸騰尖嘯約 14 秒開始，每 20–35 秒一次；讀條時不要在水裡","r"],["。圖中「約 1 分鐘」的限制已經取消","","r"],["。圖中「約 1 分鐘」的限制已經取消","","r"],["。圖中「約 1 分鐘」的限制已經取消","","r"],[" class=\"fix\"><b>作者更正</b>　珍珠已經不會在一分鐘後消失，不用再搶時間；",">","r"],["現","現。珍珠能放多久說法不一，最保險是三個人拿好，一起放","r"],["減","緩","r"],["治療","補師","r"],["斯里斯","思莉絲","r"],["斯里斯","思莉絲","r"],["斯里斯","思莉絲","r"],["斯里斯","思莉絲","r"],["副坦接住她","首領剩 10% 時先帶到場中央，爆發和藥水留給她。她出來後副坦接住","r"],["她。","，","r"],[">",">只有約 30 秒</strong>。<strong>","r"],["束","束。她逃走時會讓全團暈 8 秒，快到 40% 前先補滿","r"],["加拉里","嘉拉利","r"],["斯里斯","思莉絲","r"],["治療","補師","r"],["斯里斯","思莉絲","r"],["加拉里","嘉拉利","r"],["物","裝","r"],["鬼影纏身的卡斯里斯 <span class=\"en\">Kathris the Haunted</span>","陰森的卡思莉絲","r"],["，而且 12/10 幾乎沒有削弱她","","r"],["nerf\">12/10 改動：只有通用的怪物近戰傷害 −25%，等於沒有削弱","hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>分兩種打法：一路衝到 10%（要單體輸出夠高），或每輪正常清幽魂（範圍輸出強、聖騎士多時比較好打）。看蝕魂術（全團暗影傷害）快好時再把她推過 30%、20%、10%，可以多 5 秒輸出和跑位。神聖憤怒排順序輪流暈幽魂，敏銳盜賊可以繼續打首領","r"],["詛咒要盡快","約 7 秒開始，每 15–20 秒一次，排 2–3 人輪流斷。</p><p><strong>折磨心靈</strong> <span class=\"en\">Tortured Mind</span> 是詛咒，一次約 5 人，<strong>12 秒沒解就會被心控</strong>，法師和德魯伊優先","r"],["離開中間","退到最大近戰距離","r"],["否則會被恐懼","就不會被恐懼，還能繼續打","r"],[" class=\"fix\"><b>作者更正</b>　",">","r"],["裡。<","裡。</p><p>輸出夠的團也可以把 10 隻幽魂引到最遠處一起暈住，不清，全力把她打死。<","r"],["治療","補師","r"],["漏斷尖嘯後要盡快解詛咒","折磨心靈 12 秒內要解掉","r"],["離開中央","退到最大近戰距離","r"],["強度","傷害與治療","r"],["迷時軍團 → 希爾維斯翠絲","時光流逝軍團 → 席兒維絲翠","r"],[" <span class=\"en\">Ancient of Decay</span>","","r"],["nerf\">12/10 改動：血量 −20%，黴菌感染 −20%，怪物近戰傷害 −25%","hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>：左右兩邊各派一名驅散，中黴菌感染的人跑到自己那一側，用標記標自己等驅散。不要原地跳，可能會重複算到又中一次。腐敗時全團照標記一起移動，下一輪再移到下一個標記，中間要保持乾淨。坦克兩層換一次。</p><p class=\"hf\"><b>節奏</b>　黴菌感染約 10 秒開始，每 12–13 秒 3 人；腐敗約 26 秒開始，每 51 秒一次","r"],["片菌","片蘑","r"],["要先排好誰負責、順序如何","派兩名牧師、聖騎士或薩滿手動解。<strong>不要用驅病圖騰這類自動解的技能</strong>，人還沒走到定點就解掉，蘑菇會長在大團裡。</p><p>每解一次，那個人受到的自然傷害多 20%，持續 5 分鐘，後段要盯層數高的人","r"],["菌","蘑","r"],["大多數滅團都是從這裡開始的","看到就離開。好幾顆同時爆炸時，3 秒內只會算一次傷害","r"],[" class=\"fix\"><b>作者更正</b>　",">","r"],["動。","動。蘑菇爆得慢，用走的就夠，不用衝。","r"],["治療","補師","r"],["的菌","的蘑","r"],[" <i>Seed of Unreason</i>","","r"],["迷時軍團 <span class=\"en\">Time-Lost Battalion</span>","時光流逝軍團","r"],["。","。多數團隊是滅在首領重疊的時候。","r"],["nerf\">12/10 改動：混亂攻擊與相位撕裂 −10%，怪物近戰傷害 −25%。多數團隊是滅在首領重疊的時候","hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>用三坦：一坦接正在場上的指揮官，一坦提早到下一名指揮官出場的位置旁邊等著嘲諷（換場會清仇恨），三坦專拉援軍小怪；遠程派兩人打弓箭手。護盾一出來就停打小怪（弓箭手除外），全員分散全力破盾。投擲巨石全團一起跑位閃掉","r"],["劈","劈；遠程先殺弓箭手，樹妖的毒和山之詛咒都要解","r"],[" 10","約 8","r"],["碼。","碼。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>瓦伊羅里安變惡魔：補師開大招</h3><p>上場約 35–40 秒後會變身約 10 秒，打隨機玩家並濺射，補師的大招留在這裡。</p><p>變回來時仇恨會清掉，坦克馬上嘲諷。","r"],[" class=\"fix\"><b>作者更正</b>　",">一次點 5 人。","r"],["；影片原本說退到火線上，作者已經改口","","r"],["可能一擊斃命","打正面的人","r"],[" class=\"fix\"><b>作者更正</b>　",">","r"],["開。","開。不要跟別人站成一直線，石頭滾過去會打到好幾個人。","r"],[" class=\"fix\"><b>作者更正</b>　",">","r"],["池","池。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>阿斯特萊雅：相位撕裂要換坦 <span class=\"en\">Phasic Rend</span></h3><p>她會在坦克身上疊減益，結束時炸全團，層數越高越痛。<strong>疊 1 層就換坦，最多不要超過 2 層。</strong></p><p>這是整場傷害最高的技能，每次炸之前全團補滿","r"],[" 10","約 6","r"],["而且","前一隻剩約 10% 就要準備接下一隻。他們會","r"],[">治療",">補師","r"],["背水一戰腿甲 <i>Legguards of the Last Stand</i>","殊死腿甲","r"],["希爾維斯翠絲·暮歌 <span class=\"en\">Sylvestris Dusksong</span>","席兒維絲翠","r"],["nerf\">12/10 改動：除了通用的怪物近戰傷害 −25%，沒有其他改動","hf\"><b>實戰補充</b>　<a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">巴哈台服團隊</a>：雙坦，充能射擊會擊退坦克並清仇恨，另一名坦克立刻嘲諷。暴風怨靈一轉頭就是要放風暴躍擊，衝刺路線上不要站人。最後階段暴風怨靈身上有閃電光環，請獵人或薩滿開自然抗性，近戰注意血量","r"],["風暴怨靈（Stormwraith）","暴風怨靈","r"],["倒數 10","15","r"],["倒數 10","15","r"],["倒數 10","15","r"],["0","5","r"],["詛咒前 10","一次點 5 人，約每 30–35 秒一次。詛咒前 15","r"],["風暴","暴風","r"],["落地後","她被打到約 75–80% 時牠會落地，","r"],["，專","，約每 17 秒一次，專","r"],["與治療","與補師","r"],["治療","補師","r"],["治療","補師","r"],["p><","p>血量剩約 60% 時，她會騎上角鷹獸，兩隻各一名坦克。</p><p><","r"],[">會",">約每 16 秒一次，會","r"],["減","緩","r"],["和治療站到外圍","離角鷹獸 10 碼以上。近戰免不了吃閃電光環，補師的大招留在這裡","r"],["治療","補師","r"],["削弱前滅團率最高的首領，94% 的嘗試以滅團收場。","","r"],["切","切：全團排成一列，一起順時針走","r"],["nerf\">12/10 改動：血量 −20%，星落延後 0.5 秒落地，月之連擊與奇點 −20%，怪物近戰傷害 −25%","hf\"><b>注意</b>　離開她的戰鬥區域會重置。移動方向在房間內先講好，不要走出去。星落約 0:18、0:38、0:56；約 1:03 跳到場中央；奇點約 2:20，之後重來","r"],["針移動","針走 3 碼以上就夠，不用跑","r"],["會點幾","一次點 3 ","r"],["坦克中了以後","看到讀條，中招的坦克就走開，離所有人 20 碼","r"],["中招的人走開 20 碼再驅散","約 4 秒內驅散。不要走出補師的驅散範圍","r"],["治療","補師","r"],[">先",">她會跳到場中央開盾，趁這時先把全團補滿。先","r"],["全團補滿，","","r"],["改成點三個人，","一樣點三個人，但","r"],["治療","補師","r"],["強度","傷害與治療","r"],["nerf\">12/10 改動：敏德雷爾與阿拉羅血量 −10%，月火術 −10%，怪物近戰傷害 −25%","hf\"><b>注意</b>　補師補到阿拉羅就會開戰。全團 Buff 上好、確認準備好，再開始補","r"],["跑進來時，遠程轉火","約 35 秒開始，每 30 秒兩隻，出現在西北和東北的冰塊上。兩邊各指定一組遠程去打","r"],["半血","到 50% ","r"],["。所有人","，<strong>這是這隻最常見的滅團點</strong>。看到讀條，所有人立刻","r"],["跳","跳 2 次","r"],[" <span class=\"en\">Druid of the Claw</span>","","r"],[">牠",">約 1:07 開始，每分鐘一隻。牠","r"],["死。","死","r"],[">",">；也可以讓獵人緩速放風箏，全團邊走邊打。","r"],["Cyclone / Moonfire","颶風術／月火術","r"],["掉","掉，去和回都要讓開。被打到會暈 6 秒，受到的治療少 75%","r"],["把自己冰封時","接戰時會把自己冰封一次，之後約每 45 秒一次，每次 10 秒","r"],["會提高","多 25%","r"],["裡","裡。</p></div></li><li class=\"step noimg\"><div class=\"txt\"><h3>換坦和解詛咒</h3><p><strong>精靈之火：</strong>坦克中了護甲會大減，另一名坦克馬上嘲諷。</p><p><strong>10 秒詛咒：</strong>一次點好幾個人，10 秒內沒解會爆出高額傷害。法師和德魯伊先分好誰解誰","r"],["治療","補師","r"],["強度","傷害與治療","r"],["強度","傷害與治療","r"],["nerf\">12/10 改動：只有通用的怪物近戰傷害 −2","hf\"><b>節奏</b>　火焰和冰霜兩個階段輪流，各約 46 秒。多重射擊在火焰階段，陷阱、破甲、嚎風在冰霜階段，每個冰霜階段兩次嚎風。15% 他會狂暴，約 4:30 硬狂暴，爆發留到 1","r"],[" <span class=\"en\">Multi-Shot</span>","","r"],["隨機玩家身上的流血，削弱前的頭號殺手，現在仍然","一次點 5 人的流血，","r"],["準備補靠近他的人","坦克身邊 5 碼內都會痛","r"],["準備補靠近他的人","坦克身邊 5 碼內都會痛","r"],["準備補靠近他的人","坦克身邊 5 碼內都會痛","r"],["重擊他附近 20 碼內的某個人，是本場最痛的火焰傷害。留意靠近他的人。","打坦克和坦克身邊約 5 碼內的人，每下約 2,600–2,800 火焰傷害。<strong>近戰站他背後，離坦克 5 碼以上。</strong>","r"],["擠","擠，坦克帶頭全團一起移動","r"],["推。<","推。場邊的大貓頭鷹會顯示風從哪一側來，每次不同。<","r"],["就","就往貓頭鷹那邊","r"],["身上。</","身上。</p><p><strong>更穩的做法：</strong>風來之前由一個人（通常是副坦）去踩場中央的陷阱，全團站到留下的冰面上，重推的力道會小很多。所以中央的陷阱先留著，不要亂踩。</","r"],["治療","補師","r"],["；冰冷刺骨整場都在傷害全團","","r"],["離","離坦克 5 碼以上；離","r"],["術強度","術傷害與治療","r"],["nerf\">12/10 改動：只有通用的怪物近戰傷害 −25%","hf\"><b>注意</b>　離開戰鬥區域會重置，開打前先講好房間邊界。滅團多半是漏斷寧靜，或被樹人淹沒","r"],["野性德魯伊","叫樹人的","r"],["每一次寧靜都要打斷。","梅芙的寧靜每一次都要打斷","r"],["有人開樹皮術，","：約 21 秒第一次，之後約每 22 秒。先排好順序，例如梅芙的坦克 → 盜賊 → 薩滿。</p><p>森達瑞爾會給其中一隻套樹皮術（減傷 75%），看到","r"],["隻","隻。</p><p>另一種站法：森達瑞爾和樹人留在西邊圓形地板，其他三隻拉到約 60 碼外的坡道，大團待在坡道","r"],["\"><figure><button class=\"shot\" type=\"button\" aria-label=\"放大圖片：藍圈是颶風射程，全團待在月亮標記以外\"><img src=\"hyjal-img/085.webp\" width=\"800\" height=\"800\" loading=\"lazy\" alt=\"藍圈是颶風射程，全團待在月亮標記以外\"></button><figcaption>藍圈是颶風射程，全團待在月亮標記以外</figcaption></figure"," noimg\"","r"],["貝林：遠離颶風","森達瑞爾：颶風和樹人","r"],["Baelin · Hurricane","Sendariel","r"],["一名坦克把他拉到房間最左側，利用柱子和地形周旋","颶風丟在隨機玩家腳下，持續 30 秒並緩速","r"],["其他人離他 40 碼","落在身上馬上走出來","r"],["放一個世界標記當界線","讀條中也要走","r"],["颶風落在身上就走出來","他也負責叫樹人，坦克用防騎最適合，奉獻可以一次拉住所有樹人","r"],["減","緩","r"],["掉","掉。樹人出來先等坦克拉穩，再開範圍傷害","r"],["內。<","內。她的技能沒辦法靠卡視線躲。<","r"],["群","群約每 47 秒一次，一次中 5 人，","r"],["解","解。坦克身上的月火術也要立刻驅散，再走出腳下的圈","r"],["\"><figure><button class=\"shot\" type=\"button\" aria-label=\"放大圖片：獵人負責解除激怒\"><img src=\"hyjal-img/088.webp\" width=\"800\" height=\"800\" loading=\"lazy\" alt=\"獵人負責解除激怒\"></button><figcaption>獵人負責解除激怒</figcaption></figure"," noimg\"","r"],["森達瑞爾激怒：寧神射擊","貝林：豹和熊輪流變 <span class=\"en\">Baelin</span>","r"],[">獵",">變豹後會開猛虎之怒，<strong>獵","r"],["除","除</strong>。變熊時打坦克最痛，坦克開減傷","r"],["諷","諷。</p><p>把他拉到柱子後面擋住視線，他的咆哮就強化不到其他三隻","r"],["旁；森達瑞爾","後面，","r"],["諷","諷；森達瑞爾的坦克連樹人一起拉","r"],["治療","補師","r"],["站在月亮標記以外","颶風落在身上就走","r"],["人寧","人對貝林用寧","r"],["物","裝","r"],["物","裝","r"],["名治療","名補師","r"],["nerf\">12/10 改動：只有通用的怪物近戰傷害 −25%，幾乎沒有削弱","hf\"><b>節奏</b>　荊棘約 30 秒第一次，之後約每 51 秒；約 0:51 進夢境，約 1:26 昏迷 10 秒，爆發對準昏迷。大約剩 10% 就結束。滅團多半是荊棘沒打掉，出現時留一組輸出立刻轉火","r"],["。</p></di","。</p><p>另一種打法：閃電會先打離他最遠的人，所以派一到兩名獵人單獨站遠，離所有人 13 碼以上專門吃閃電，其他人就能站近一點。兩種選一種。</p></di","r"],["；快讀完時用暈眩可以爭取一點時間","。一次 5 人，坦克也可能中。荊棘不能暈眩，讀條 25 秒；快讀完還打不掉，用恐懼或陷阱打斷它","r"],[">治療",">補師","r"],["物","裝","r"],["物","裝","r"],["物","裝","r"],["nerf\">12/10 改動：夢境墜落 −10%，而且不能再靠漏洞跳過","hf\"><b>實戰補充</b>　持續喊出荒野精魂的目標；如果精魂打得很輕鬆、首領血量卻跟不上，就多派一人打首領，精魂爆炸常死人就反過來，一次只調一個人。（<a href=\"https://timesaver.gg/blog/wow-forever-hyjal-summit-raid-guide\">Timesaver</a>）</p><p class=\"hf\"><b>節奏</b>　每個形態 30 秒，順序隨機。蜘蛛約 18 秒時包繭；烏鴉約 16 秒時恐懼，戰慄圖騰在那之前放。夢境墜落從 85% 開始，佔全團受到傷害快一半，自然抗性圖騰、野性守護和抗性藥水都有用","r"],["破。</p></div","破。</p><p>這個形態和最後階段還會讓 5 個人中毒，每 3 秒約 1,000，持續 30 秒，馬上解。</p></div","r"],[">6",">約 65–6","r"],["。要","。綠池會落在外圈，留在平台中間最安全；他站在綠池裡會回血，要拉開。要","r"],["Chain Lightning","閃電鏈","r"],["所以主坦要","再跳到 10 碼內的人，越跳越痛，是這隻死最多人的技能；蜥蜴形態也有。主坦","r"],["遠離所有人。薩滿放根基圖騰可以","<strong>其他人離他 10 碼</strong>。坦克隊放一到兩名薩滿輪流放根基圖騰","r"],["治療","補師","r"],[">內",">「實戰補充」整理自巴哈姆特 WOW 哈啦板的台服團隊攻略 <a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682187\">20人本海加爾山之巔 BOSS技能整理及打法分享</a>；想要可以直接套用的分工表和站位圖，可以看 ROLL 公會會長的 <a href=\"https://forum.gamer.com.tw/C.php?bsn=5219&amp;snA=682174\">海加爾山／地深獸穴攻略＋站位圖＋通關影片</a>。</p><p>部分數字依<a href=\"https://worldofwarcraft.blizzard.com/en-us/news/24315281\">暴雪官方公告</a>換算，是約略值。</p><p>內","r"],["。標示「作者更正」的部分，來自影片說明欄 12 月 14 日的更新","，並參考影片說明欄的補充","r"],["滅團比例為影片引用的","各王的時間、換坦和解減益的分工、滅團原因，另外參考 <a href=\"https://talentsforever.com/raids/hyjal-summit\">Talents Forever</a>、<a href=\"https://mobalytics.gg/wow-forever/raids\">Mobalytics（Progress 公會）</a>、<a href=\"https://www.method.gg/wow-forever/raids\">Method</a> 和 <a href=\"https://www.warcrafttavern.com/forever/guides/raids/\">Warcraft Tavern</a>；滅團比例也取自","r"],[" 記錄樣本。裝備數值為 12 月 12 日的資料，暴雪正在調整團本裝備，實際數值可能","。裝備數值可能和遊戲內略有","r"]]},"/onyxia":{"m":"<!--nohf-->","o":[["druid tank and healer notes, ","","r"],["e><","e><!--nohf--><","r"],["</p><p class=\"hf\"><b>12/16 熱修正</b>　官方 12/17 公告：奧妮克希亞血量 −33%，巢穴守衛和雛龍血量各 −30%。打法不變，下面的血量已經照比例換算。","","r"],["<a href=\"#video\">","<a href=\"#anim\">3D 動畫</a>","b"],["</a><a href=\"#druid\">德魯伊","","r"],["<section class=\"boss\" id=\"video\">","<section class=\"boss\" id=\"anim\"><header><p class=\"where\">有旁白和字幕</p><h2>3D 動畫：三個階段怎麼打</h2><p class=\"lead\">全程約 3 分鐘，從拉龍、起飛到落地各示範一遍。可以跳到想看的段落，也可以左右拖曳換角度看。</p></header>\n<div id=\"o3\" style=\"margin-top:24px\"><p>動畫載入中…</p></div><p class=\"vsrc\">示意動畫，時間、人物和房間都不是實際比例。旁白用你裝置內建的中文語音，沒有的話看字幕。</p>\n<script type=\"module\">const b=document.getElementById('o3'),i=new IntersectionObserver(e=>{if(!e.at(-1).isIntersecting)return;i.disconnect();import('https://cdn.jsdelivr.net/gh/tsao66/r41-site@e11958b17369b334dac4eb24f547d3e63fcb48f0/scripts/onyxia-3d/site/app.js').then(m=>{b.textContent='';m.mount(b)}).catch(()=>{b.textContent='動畫載入失敗，請重新整理再試一次。'})},{rootMargin:'400px'});i.observe(b)</script></section>\n\n","b"],["12/16 熱修正 −33%；修正前約 600 萬，","","r"],["6","4","r"],["（12/16 熱修正 −30%，修正前約 47 萬）","","r"],["每場一定有深呼吸","深呼吸一律當作會有來準備。","r"],["，而且提示出現後的反應時間比以前寬一點","空中階段在 2 分鐘內壓到 40%，有時一次都不會放；拖久了可能放 2–4 次","r"],["（","（Umbral Market、classicwowforever；","r"],["3","3 說每場都有","r"],["能不能嘲諷，各家說法不同","多數說法是可以嘲諷","r"],["Icy Veins 和 17173 說不能嘲諷，","Umbral Market 對照擊殺記錄後這樣寫，classicwowforever 和 ","r"],["說可以。不管哪個對，都不要把命押在嘲諷上，靠仇恨領先最穩","也是；Icy Veins、17173 仍寫不能。開打前先試一次，主力還是靠仇恨領先；坦克以外的人不要嘲諷，她會轉頭","r"],["，約","，長 45 碼，約","r"],["0；","0，約 11 秒第一次，之後約每 18 秒，讀條 2 秒；","r"],["兩側蛋區會一波一波孵出雛龍","約 13–15 秒，兩側蛋區孵出第一波，約十幾隻，之後一波一波來","r"],["。12/16 熱修正後雛龍血量 −30%","","r"],["（12/16 熱修正前約 47 萬）","","r"],["副坦把守衛拉離人群，要在她落地前打掉。Conquest Capped 的整理裡一處說不是每場都有、另一處說多數場次都有；牠們從哪裡出現，各攻略說法也不一樣，開打前團長先講好誰去接","起飛後約 25–40 秒，兩隻從<strong>南側入口</strong>出來。各派一名坦克拉到側牆邊，她到 40% 前要打掉。衝擊新星讀條 5 秒，近戰看到就退開","r"],["空","空，所以二階段坦克不要當仇恨第一；清完雛龍再慢慢把仇恨補回來，準備落地","r"],["，不","，離火線中線要 35 碼以上才安全。不","r"],[">二",">到 40% 後約 15 秒她才落地，利用這段時間站好位、喝藥、給主坦上防恐懼。<strong>落地時還會孵出一大批雛龍，先指定一名坦克接。</strong></p><p>二","r"],["定期","大約每 20 秒一次（15–40 秒都有），","r"],["人","人 4 秒，岩漿緊接著噴","r"],["）","），要排兩名以上","r"],["<section class=\"boss\" id=\"druid\"><header><h2>德魯伊</h2><p class=\"lead\">下面是 NGA 德魯伊版玩家 12/9–12/11 的實戰分享，是個人經驗，不是官方數字。</p></header>\n<div class=\"roles\"><h3>熊坦</h3><ul class=\"list\">\n<li><strong>堆耐力和護甲。</strong>一位熊主坦的經驗是滿增益約 11,500 血，再吃耐力食物；另一位的比較是：全套 T0.5 滿增益約 17,700 護甲、14,000 血，黑龍一下打 1,500–1,800；沒有 T0.5、8,000 血 9,900 護甲時一下打 3,200。</li>\n<li><strong>割傷是主要的單體仇恨技能</strong>，落地重新拉仇恨時很重要。</li>\n<li><strong>德魯伊沒有自己解恐懼的技能</strong>，當主坦一定要牧師的防護恐懼結界，或帶能解恐懼的 PvP 飾品當保險。</li>\n<li>帶火抗，吐息傷害高的時候開樹皮術；抗魔類藥水比石盾藥水好用（貼文作者的看法）。</li>\n</ul>\n<h3 style=\"margin-top:18px\">恢復德</h3><ul class=\"list\">\n<li>二階段跟著遠程散開，先補被火球打中的人，再補兩側清雛龍的副坦。</li>\n<li>三階段在咆哮前把回春術鋪好，恐懼期間 HoT 會繼續跳。</li>\n</ul></div></section>\n\n","","r"],["德魯伊用得到的","其他掉落","r"],["，補德首選武器","","r"],["熊坦","坦克","r"],["熊坦","坦克","r"],["</ul></div>\n<div class=\"loot\"><h3>其他</h3><ul>","","r"],["12/16 熱修正的數字取自暴雪官方 12/17 公告 ","血量依","r"],["WoW: Forever Hotfixes</a>，換算後的血量","暴雪官方公告</a>換算，","r"],["、W","、<a href=\"https://umbralmarket.com/forever/guides\">Umbral Market</a> 和 <a href=\"https://classicwowforever.com/raids/\">classicwowforever</a>（嘲諷、深呼吸、守衛和雛龍的時間）、W","r"],["德魯伊段落來自 NGA 德魯伊版：<a href=\"https://bbs.nga.cn/read.php?tid=48081706\">熊主坦黑龍心得</a>、<a href=\"https://bbs.nga.cn/read.php?tid=48079620\">T0.5 熊坦數據</a>、<a href=\"https://bbs.nga.cn/read.php?tid=48064786\">熊坦仇恨計算</a>。","","r"]]},"/guides":{"m":"<!--nohf-->","o":[["e><","e><!--nohf--><","r"],["（聯盟）","","r"],["理","理。</p>\n<p>還沒有龍火護符？看 <a href=\"drakefire.html\" style=\"color:#f2b632;font-weight:600\">龍火護符專區</a>：是什麼、聯盟和部落怎麼解。五人本看 <a href=\"brd.html\" style=\"color:#f2b632;font-weight:600\">黑石深淵全解教學</a>","r"],["存金幣買坐騎、付團費？看","在遊戲裡直接發需求、報名開團？裝","r"],["gold","addon","r"],["賺G攻略</a>：專業冷卻、採集、單刷、週常任務金和拍賣行","公會插件 R41 公會助手（0.7.2 BETA）</a>：下載和安裝說明","r"],["#amulet","drakefire.html","r"],["符","符 →</a><a href=\"brd.html\">黑石深淵 →","r"],["gold","addon","r"],["賺G攻略","公會插件","r"],["而且可以被嘲諷","黑龍多數說法是可以嘲諷，但主力還是靠仇恨領先","r"],["暴雪 12/11、12/15、12/16 連續削弱地深獸穴和海加爾山之巔，並強化團本裝備。看攻略時請挑「削弱後」的版本","下面有些影片和文章是團本剛開放時做的，首領血量和傷害會比現在高，數字以站內圖文攻略為準","r"],["任務流程在本頁最下面","流程看<a href=\"drakefire.html\">龍火護符專區</a>（聯盟、部落都有）","r"],["\">\n","\">\n<li><span class=\"tag yt\">YouTube</span><a href=\"https://www.youtube.com/watch?v=nquOub2gMiM\" target=\"_blank\" rel=\"noopener\">GuideMMO：Onyxia's Lair Raid Strategy Guide</a><span class=\"why\">英文，不到 4 分鐘，黑龍攻略裡觀看最多（12/24 查到 17.7 萬），適合開打前快速複習。</span></li>\n","r"],["目前只開前 5 隻首領，後 4 隻在門後，要守望者聲望換胸針才能進","共 8 隻首領：前 5 隻打完各掉一片裂片，集滿換看守者胸針、守望者聲望夠了，就能開門打後 3 隻","r"],["五王攻略（削弱後，","八王攻略（前五王","r"],["\">\n","\">\n<li><span class=\"tag yt\">YouTube</span><a href=\"https://www.youtube.com/watch?v=h7NFumzqjhs\" target=\"_blank\" rel=\"noopener\">Kesslive：Barrow Deeps 前五王攻略</a><span class=\"why\">英文，24 分鐘，深穴攻略裡觀看最多（12/24 查到 44.4 萬），有分章節。開放第一週錄的，首領血量和傷害以站內圖文攻略為準。</span></li>\n<li><span class=\"tag yt\">YouTube</span><a href=\"https://www.youtube.com/watch?v=e_F6LZ54XaI\" target=\"_blank\" rel=\"noopener\">Kesslive：Barrow Deeps 門後三王攻略</a><span class=\"why\">英文，23 分鐘，門後三王的影片裡觀看最多（12/24 查到 12.5 萬），小怪也有講。</span></li>\n<li><span class=\"tag yt\">YouTube</span><a href=\"https://www.youtube.com/watch?v=P2_3Oj70LTg\" target=\"_blank\" rel=\"noopener\">Joe愛玩遊戲：10人地深獸穴團本 削弱後輕鬆打</a><span class=\"why\">中文，台服聯盟團 12/19 削弱後直播，2 小時 45 分。前五王、拉弗斯和妲莉莎、德萊納擊殺，宋雅打到最後階段。沒有章節，圖文攻略頁有大約時間。</span></li>\n","r"],["觀看最多（約 16 萬），削弱後","前五王削弱後的","r"],["減","緩","r"],["班","邦","r"],["峰","山之巔","r"],["削弱後，","","r"],["班達拉爾、老暮潛伏者、加拉里斯、卡斯里斯","邦達拉爾、老幽潛者、嘉拉利斯、卡思莉絲","r"],["迷時軍團、希爾維斯翠絲），最推薦","時光流逝軍團、席兒維絲翠），最推薦。</span></li>\n<li><span class=\"tag yt\">YouTube</span><a href=\"https://www.youtube.com/watch?v=de8iFcsMWbM\" target=\"_blank\" rel=\"noopener\">Jampanos：Hyjal Summit 13 王完整攻略</a><span class=\"why\">英文，34 分鐘，海加爾攻略裡觀看最多（12/24 查到 27.9 萬），一支看完全部首領","r"],["（黑龍前置任務，聯盟）","與黑石深淵","r"],["永恆的流程跟經典版一樣（暴雪公告）。48 級可接，要打黑石深淵和黑石塔上層，需要組隊。任務名附英文，台服譯名可能略有不同","龍火護符的完整流程（聯盟 11 步、部落 12 步、黑石塔上層鑰匙）移到專區，任務名照遊戲內台服名稱","r"],["ol class=\"q\">\n<li><b>龍族的威脅（Dragonkin Menace）</b>：燃燒平原「摩根的崗哨」找海倫蒂斯（Helendis Riverhorn）接。到燃燒平原東北的恐翼小徑殺黑龍幼崽 15、黑龍人 10、黑龍族 4、黑龍 1，回報。多數是精英怪，建議組隊。</li>\n<li><b>真正的主人（The True Masters）</b>：赤脊山湖畔鎮找所羅門法官拿信 → 暴風城要塞跟伯瓦爾、普瑞斯托女士、再伯瓦爾對話 → 回所羅門 → 摩根的崗哨找馬克斯韋爾元帥 → 燃燒平原火焰峰找爛衣約翰（Ragged John）把對話聽完 → 回馬克斯韋爾。</li>\n<li><b>溫德索爾元帥（Marshal Windsor）</b>：黑石深淵，打審訊官格斯塔恩拿監獄鑰匙，在監獄區東南的牢房找到溫德索爾。</li>\n<li><b>被遺棄的希望（Abandoned Hope）</b>：回摩根的崗哨交給馬克斯韋爾。</li>\n<li><b>一張皺巴巴的紙條（A Crumpled Up Note）</b>：黑石深淵裡打怪掉落，交給溫德索爾。</li>\n<li><b>一線希望（A Shred of Hope）</b>：黑石深淵，打傀儡統帥阿格曼奇和安格弗將軍拿物品，交給溫德索爾。</li>\n<li><b>越獄！（Jail Break!）</b>：黑石深淵，護送溫德索爾出去（先把路上的怪清乾淨），回報馬克斯韋爾。</li>\n<li><b>暴風城的會合（Stormwind Rendezvous）</b>：暴風城英雄谷找侍從洛爾（Squire Rowe），叫出雷吉納德·溫德索爾。</li>\n<li><b>偉大的偽裝（The Great Masquerade）</b>：護送溫德索爾走進暴風城要塞，交給伯瓦爾。</li>\n<li><b>龍之眼（The Dragon's Eye）</b>：冬泉谷瑪索瑞爾上方找哈雷（Haleh），帶著龍之眼碎片進洞點符文。洞裡是 56–57 級精英龍類。</li>\n<li><b>龍火護符（Drakefire Amulet）</b>：黑石塔上層打達基薩斯將軍，拿「黑龍勇士之血」，回冬泉谷交給哈雷，拿到龍火護符。</li>\n</ol>\n<ul class=\"g\">\n<li><span class=\"tag web\">文字</span>","p><b>專區：</b><a href=\"drakefire.html\">龍火護符是什麼、怎麼解</a>　<b>五人本：</b>","r"],["https://www.warcrafttavern.com/forever/guides/onyxias-lair-attunement-alliance/\" target=\"_blank\" rel=\"noopener\">Warcraft Tavern：Onyxia's Lair Attunement Guide – Alliance（永恆）</a><span class=\"why\">英文，每一步都有 NPC 座標。</span></li>\n</ul","brd.html\">黑石深淵全解教學</a>（路線、鑰匙、20 隻首領、任務）</p","r"]]},"/lv60":{"m":"<!--tw1-->","o":[["e><","e><!--tw1--><","r"],["滿級","滿等","r"],["修","修正","r"],["滿級","滿等","r"],["周常","每週任務","r"],["性價比高；12/17 團本削弱後","CP 值高；","r"],["回報護送段 BUG 很多；國服 12/17 藍貼說已修復後續任務。卡住","說護送段容易卡住，遇到","r"],["滿級","滿等","r"],["級","等","r"],["級","等","r"],[" 12/8 起改成","是","r"],["12/9 聲望系統大改，之前","網路上舊","r"],["圖紙","配方","r"],["圖紙","設計圖","r"],["五","八","r"],["12/17 團本大削弱</b>：國服藍貼公告，有人說尾王血量砍了約 60%。台灣區是否同步以官方公告為準。</li>\n<li><span class=\"tag nga\">NGA</span> <b>","","r"],["貼","帖","r"],["框","視窗","r"],["帖","文","r"],["帖","文","r"],["<a href=\"https://bbs.nga.cn/read.php?tid=48121515\" target=\"_blank\" rel=\"noopener\">團本大削弱藍貼</a>（12-17）、","","r"]]},"/winterveil":{"m":"<!--tw1-->","o":[["e></","e><!--tw1--></","r"],[" Forever","：永恆","r"],["練級","練等","r"],["框","視窗","r"]]},"/addon":{"m":"<!--tw1-->","o":[["4 ","4.1 ","r"],[">\n</",">\n<!--tw1--></","r"],["4 ","4.1 ","r"],[".0",".1-BETA","r"],["4 ","4.1 ","r"],["29","33","r"],[".0",".1-BETA","r"],["天。<","天。</li>\n<li>發完需求，清單會自動切回「全部」，馬上看得到自己剛發的。<","r"],[">你",">預設的 4 行是：<br>【分裝規則】主天賦用得到、而且比身上好的才按「需求」，其他一律「貪婪」。<br>副天賦想要的裝備，請先在隊伍頻道問，沒人主天賦需求再拿。<br>材料、圖紙、世界掉落的綠藍裝全部貪婪。有疑問先喊，不要先按，謝謝！<br>紫色裝綁大家全部按「需求」</li>\n<li>0.4.0 以前沒改過規則的人，更新後會自動換成這 4 行；自己改過的不會動。</li>\n<li>你","r"],["動貼。</","動貼。</li>\n</ul>\n\n<h3>誰有裝插件</h3>\n<ul>\n<li>「公會資訊」分頁右下會顯示現在線上有幾個人裝了 R41。按「名單」可以看名字和版本，按「重新整理」會再問一次（60 秒可以按一次）。</li>\n<li>也可以輸入 <code>/r41 who</code>。</li>\n<li>只會列出現在線上、裝了 0.4.1 以後版本的公會成員。還在用 0.4.0 以前版本的人不會出現在名單上。</","r"],["料","料</td></tr>\n<tr><td><code>/r41 who</code></td><td>看現在線上有誰裝了 R41 和各自的版本","r"],[".0",".1","r"],["上架","更新","r"]]},"/brd":{"m":"<!--nogold-->","o":[["12/10、12/11、12/15、12/16 的熱修正都沒有動到黑石深淵；","","r"],["\n<p class=\"lead\">想靠黑石深淵賺錢，看<a href=\"gold.html\">賺G攻略</a>。</p>","","r"]]}};
const enc = new TextEncoder();
// 深穴：入口頁＋一王一頁（來源 guild-gear/animations）。範本在 /raidanim/pages/*.txt，@@n@@ 換成原深穴頁 /barrow-deeps.html 裡第 n 張圖。
const BD_V = 'b8son001', BD_LEN = 1411139, BD_IMG = [5669,93892,95780,134179,134780,173371,174144,213311,214874,260801,261643,303722,304849,307808,308014,310829,311045,313124,313322,314369,315192,362679,363357,414432,415158,462813,463686,508349,510155,512506,512725,514476,514674,517857,518067,519770,520581,561892,562595,600418,601471,640894,641427,679202,679756,717959,718698,751249,751886,797301,798714,801973,802178,804637,804832,807587,807822,809737,810646,846189,846770,887309,887948,924891,925423,964378,965040,1002083,1002827,1056138,1056926,1104541,1105565,1107948,1108142,1110525,1110725,1112516,1112745,1114624,1115466,1155277,1155991,1196790,1197261,1233116,1233974,1272689,1273421,1313044,1313646,1354581,1355295,1396798,1397951,1401206,1401407,1403198,1403425,1406660,1406862,1408797];
const BD_ID = ['chillhowl', 'amethrax', 'tangleclaw', 'khalith', 'well', 'ravus', 'dellynar', 'sonya'];
async function barrow(req, env, url) {
  const id = url.pathname.replace(/^\/barrow-deeps\/?/, '').replace(/\.html$|\/$/, '');
  if (id && !BD_ID.includes(id)) return Response.redirect(url.origin + '/barrow-deeps', 302);
  const clean = '/barrow-deeps' + (id ? '/' + id : '');
  if (url.pathname !== clean) return Response.redirect(url.origin + clean + url.search, 301);
  const etag = '"bd-' + BD_V + '-' + (id || 'entry') + '-r1"';
  const head = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', etag, 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' };
  if ((req.headers.get('if-none-match') || '').includes(etag)) return new Response(null, { status: 304, headers: head });
  const get = p => env.ASSETS.fetch(new Request(url.origin + p));
  const [t, b] = await Promise.all([get('/raidanim/pages/' + (id || 'entry') + '.txt'), get('/barrow-deeps')]);
  const u = new Uint8Array(await b.arrayBuffer());
  if (t.status !== 200 || b.status !== 200 || u.length !== BD_LEN) return new Response(u, { status: b.status, headers: { 'content-type': 'text/html; charset=utf-8' } });
  const parts = brand(await t.text(), clean).split(/@@(\d+)@@/).map((x, i) => i % 2 ? u.subarray(BD_IMG[x * 2], BD_IMG[x * 2 + 1]) : enc.encode(x));
  return new Response(new Blob(parts), { status: 200, headers: head });
}
// ── R 標誌：所有頁面的分頁圖示和手機主畫面圖示，加上攻略頁左上角回首頁的 R。送出時才加，換新的 html（包括 index.html）不用動。
const ICO = '<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" type="image/png" sizes="192x192" href="/r-icon.png"><link rel="apple-touch-icon" href="/r-icon.png">';
const RL_CSS = '<style>.rl{display:inline-block;margin-right:12px;vertical-align:middle}.rl img{display:block;width:40px;height:40px;border-radius:9px}.rl.rt{position:absolute;margin-top:-48px}nav .rl{display:flex;align-items:center;margin:0;padding:0 8px;position:sticky;left:0;z-index:1;background:#0c1016;box-shadow:-12px 0 #0c1016}nav .rl img{width:30px;height:30px;border-radius:7px}.rl:hover img{outline:2px solid #f2b632}</style>';
const RL_PAGES = /^\/(barrow-deeps(\/\w+)?|brd|drakefire|dungeons|guides|hyjal|lv60|onyxia|winterveil)$/;
const rl = c => '<a class="rl' + c + '" href="/" title="回公會首頁"><img src="/r-icon.png" width="40" height="40" alt="回公會首頁"></a>';
function brand(t, path) {
  if (!t.includes('</head>')) return t;
  const g = RL_PAGES.test(path);
  t = t.replace(/<link rel="(icon|apple-touch-icon)"[^>]*>\n?/g, '').replace('</head>', () => ICO + (g ? RL_CSS : '') + '</head>');
  if (!g) return t;
  const b = t.indexOf('<body'), h = t.slice(b);
  const m = /<p class="back">|(?=<a class="back")/.exec(h), n = m || /<header[^>]*>|<nav[^>]*><div[^>]*>/.exec(h);
  if (b < 0 || !n) return t;
  const i = b + n.index + n[0].length;
  return t.slice(0, i) + rl(!m && n[0].startsWith('<header') ? ' rt' : '') + t.slice(i);
}
async function brandRes(res, path) {
  if (res.status !== 200 || !(res.headers.get('content-type') || '').includes('text/html')) return res;
  const h = new Headers(res.headers), et = h.get('etag'); h.delete('content-length');
  if (et) h.set('etag', et.replace(/"$/, '-r1"'));
  const u = new Uint8Array(await res.arrayBuffer());
  // 只解碼最前面到導覽列為止，後面的內容原樣送出。
  const end = findB(u, enc.encode(RL_PAGES.test(path) ? '</nav>' : '</head>'), 0);
  if (end < 0) return new Response(u, { status: 200, headers: h });
  return new Response(new Blob([enc.encode(brand(new TextDecoder().decode(u.subarray(0, end + 7)), path)), u.subarray(end + 7)]), { status: 200, headers: h });
}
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

// ── 首頁耶誕佈景：台北時間 2026-12-28 00:00 起伺服器自動不再加上（原本的首頁沒有改動）。來源 board/xmas/theme.mjs。到期後這一段可以整段刪掉。
const XMAS_END = Date.UTC(2026, 11, 27, 16);
const XMAS = {"css":"<style class=\"xm\">:root{--bg:light-dark(#e9f0ee,#0e1a16);--pan:light-dark(#fbfdfc,#16251f);--line:light-dark(#c3d4cc,#2c4439);--mut:light-dark(#54655d,#a3b3a9)}\nheader{position:relative;isolation:isolate;overflow:hidden;padding:52px 0 150px;border-bottom:0;background:linear-gradient(#0b1c30,#0d2a2b 520px,#0e2b20 1100px)}\nheader>.w{position:relative;z-index:1}\n.xl,.xs,.xt{position:absolute;left:0;right:0;pointer-events:none}\n.xl{top:0;height:46px;z-index:2;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 46' width='240' height='46'%3E%3Cpath d='M0 4Q60 38 120 4Q180 38 240 4' fill='none' stroke='%2333483c' stroke-width='2'/%3E%3C/svg%3E\") 50% 0}\n.xl i{position:absolute;inset:0;background-position:50% 0}\n.xl i:nth-child(1){background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 46' width='240' height='46'%3E%3Ccircle cx='30' cy='25' r='11' fill='%23ff4d57' opacity='.22'/%3E%3Cpath d='M27.5 16h5v4h-5z' fill='%2333483c'/%3E%3Cpath d='M30 19c5 2 6 8 0 15c-6-7-5-13 0-15z' fill='%23ff4d57'/%3E%3Ccircle cx='180' cy='29' r='11' fill='%23ff4d57' opacity='.22'/%3E%3Cpath d='M177.5 20h5v4h-5z' fill='%2333483c'/%3E%3Cpath d='M180 23c5 2 6 8 0 15c-6-7-5-13 0-15z' fill='%23ff4d57'/%3E%3C/svg%3E\")}.xl i:nth-child(2){background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 46' width='240' height='46'%3E%3Ccircle cx='60' cy='29' r='11' fill='%23ffc94a' opacity='.22'/%3E%3Cpath d='M57.5 20h5v4h-5z' fill='%2333483c'/%3E%3Cpath d='M60 23c5 2 6 8 0 15c-6-7-5-13 0-15z' fill='%23ffc94a'/%3E%3Ccircle cx='210' cy='25' r='11' fill='%23ffc94a' opacity='.22'/%3E%3Cpath d='M207.5 16h5v4h-5z' fill='%2333483c'/%3E%3Cpath d='M210 19c5 2 6 8 0 15c-6-7-5-13 0-15z' fill='%23ffc94a'/%3E%3C/svg%3E\")}.xl i:nth-child(3){background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 46' width='240' height='46'%3E%3Ccircle cx='90' cy='25' r='11' fill='%2343d17c' opacity='.22'/%3E%3Cpath d='M87.5 16h5v4h-5z' fill='%2333483c'/%3E%3Cpath d='M90 19c5 2 6 8 0 15c-6-7-5-13 0-15z' fill='%2343d17c'/%3E%3C/svg%3E\")}.xl i:nth-child(4){background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 46' width='240' height='46'%3E%3Ccircle cx='150' cy='25' r='11' fill='%237fd0ff' opacity='.22'/%3E%3Cpath d='M147.5 16h5v4h-5z' fill='%2333483c'/%3E%3Cpath d='M150 19c5 2 6 8 0 15c-6-7-5-13 0-15z' fill='%237fd0ff'/%3E%3C/svg%3E\")}\n.xs{top:0;height:1000px;overflow:hidden;z-index:0;-webkit-mask:linear-gradient(#000 60%,#0000);mask:linear-gradient(#000 60%,#0000)}\n.xs i{position:absolute;left:0;right:0;top:-430px;bottom:0;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 320' width='320' height='320'%3E%3Cg fill='%23fff'%3E%3Ccircle cx='2' cy='293' r='1.4' opacity='0.56'/%3E%3Ccircle cx='232' cy='170' r='1.5' opacity='0.83'/%3E%3Ccircle cx='240' cy='174' r='2.0' opacity='0.77'/%3E%3Ccircle cx='260' cy='79' r='1.5' opacity='0.80'/%3E%3Ccircle cx='222' cy='19' r='2.0' opacity='0.68'/%3E%3Ccircle cx='293' cy='257' r='1.2' opacity='0.71'/%3E%3Ccircle cx='293' cy='219' r='1.9' opacity='0.74'/%3E%3Ccircle cx='290' cy='289' r='1.5' opacity='0.62'/%3E%3Ccircle cx='266' cy='107' r='1.2' opacity='0.60'/%3E%3Ccircle cx='137' cy='95' r='2.3' opacity='0.73'/%3E%3Ccircle cx='232' cy='279' r='1.1' opacity='0.59'/%3E%3Ccircle cx='179' cy='163' r='1.6' opacity='0.55'/%3E%3Ccircle cx='289' cy='20' r='1.5' opacity='0.62'/%3E%3Ccircle cx='212' cy='294' r='1.7' opacity='0.53'/%3E%3Ccircle cx='130' cy='92' r='1.5' opacity='0.66'/%3E%3Ccircle cx='107' cy='170' r='1.9' opacity='0.57'/%3E%3C/g%3E%3C/svg%3E\")}.xs i+i{background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 430 430' width='430' height='430'%3E%3Cg fill='%23fff'%3E%3Ccircle cx='387' cy='197' r='3.6' opacity='0.77'/%3E%3Ccircle cx='272' cy='222' r='3.0' opacity='0.79'/%3E%3Ccircle cx='401' cy='171' r='3.3' opacity='0.58'/%3E%3Ccircle cx='252' cy='152' r='2.7' opacity='0.65'/%3E%3Ccircle cx='339' cy='374' r='2.4' opacity='0.86'/%3E%3Ccircle cx='37' cy='176' r='2.4' opacity='0.49'/%3E%3Ccircle cx='425' cy='97' r='3.2' opacity='0.52'/%3E%3Ccircle cx='197' cy='254' r='2.4' opacity='0.91'/%3E%3Ccircle cx='377' cy='380' r='3.6' opacity='0.90'/%3E%3Ccircle cx='325' cy='120' r='2.2' opacity='0.57'/%3E%3C/g%3E%3C/svg%3E\")}\n.xt{bottom:0;height:130px;z-index:0;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 720 130' width='720' height='130'%3E%3Cg transform='translate(40 100)'%3E%3Cpath d='M-2 0h4v-8h-4z' fill='%233a2a1c'/%3E%3Cpath d='M0 -35L19 -6Q0 0 -19 -6z' fill='%2316402f'/%3E%3Cpath d='M0 -35L8 -23Q2 -26 -8 -23z' fill='%23eef5f7'/%3E%3Cpath d='M0 -49L14 -23Q0 -17 -14 -23z' fill='%2316402f'/%3E%3Cpath d='M0 -49L6 -38Q1 -41 -6 -38z' fill='%23eef5f7'/%3E%3Cpath d='M0 -63L9 -38Q0 -32 -9 -38z' fill='%2316402f'/%3E%3Cpath d='M0 -63L4 -53Q1 -56 -4 -53z' fill='%23eef5f7'/%3E%3C/g%3E%3Cg transform='translate(118 104)'%3E%3Cpath d='M-2 0h4v-8h-4z' fill='%233a2a1c'/%3E%3Cpath d='M0 -28L14 -6Q0 0 -14 -6z' fill='%2316402f'/%3E%3Cpath d='M0 -28L6 -19Q1 -21 -6 -19z' fill='%23eef5f7'/%3E%3Cpath d='M0 -40L11 -19Q0 -13 -11 -19z' fill='%2316402f'/%3E%3Cpath d='M0 -40L4 -31Q1 -33 -4 -31z' fill='%23eef5f7'/%3E%3Cpath d='M0 -50L7 -31Q0 -25 -7 -31z' fill='%2316402f'/%3E%3Cpath d='M0 -50L3 -42Q1 -44 -3 -42z' fill='%23eef5f7'/%3E%3C/g%3E%3Cg transform='translate(205 98)'%3E%3Cpath d='M-2 0h4v-8h-4z' fill='%233a2a1c'/%3E%3Cpath d='M0 -38L21 -6Q0 0 -21 -6z' fill='%2316402f'/%3E%3Cpath d='M0 -38L9 -25Q2 -29 -9 -25z' fill='%23eef5f7'/%3E%3Cpath d='M0 -55L16 -25Q0 -19 -16 -25z' fill='%2316402f'/%3E%3Cpath d='M0 -55L7 -42Q2 -46 -7 -42z' fill='%23eef5f7'/%3E%3Cpath d='M0 -70L10 -42Q0 -36 -10 -42z' fill='%2316402f'/%3E%3Cpath d='M0 -70L4 -59Q1 -62 -4 -59z' fill='%23eef5f7'/%3E%3C/g%3E%3Cg transform='translate(300 104)'%3E%3Cpath d='M-2 0h4v-8h-4z' fill='%233a2a1c'/%3E%3Cpath d='M0 -30L16 -6Q0 0 -16 -6z' fill='%2316402f'/%3E%3Cpath d='M0 -30L7 -20Q2 -23 -7 -20z' fill='%23eef5f7'/%3E%3Cpath d='M0 -42L12 -20Q0 -14 -12 -20z' fill='%2316402f'/%3E%3Cpath d='M0 -42L5 -33Q1 -36 -5 -33z' fill='%23eef5f7'/%3E%3Cpath d='M0 -54L7 -33Q0 -27 -7 -33z' fill='%2316402f'/%3E%3Cpath d='M0 -54L3 -45Q1 -48 -3 -45z' fill='%23eef5f7'/%3E%3C/g%3E%3Cg transform='translate(372 98)'%3E%3Cpath d='M-2 0h4v-8h-4z' fill='%233a2a1c'/%3E%3Cpath d='M0 -34L18 -6Q0 0 -18 -6z' fill='%2316402f'/%3E%3Cpath d='M0 -34L8 -22Q2 -25 -8 -22z' fill='%23eef5f7'/%3E%3Cpath d='M0 -48L13 -22Q0 -16 -13 -22z' fill='%2316402f'/%3E%3Cpath d='M0 -48L6 -37Q1 -40 -6 -37z' fill='%23eef5f7'/%3E%3Cpath d='M0 -61L9 -37Q0 -31 -9 -37z' fill='%2316402f'/%3E%3Cpath d='M0 -61L4 -51Q1 -54 -4 -51z' fill='%23eef5f7'/%3E%3C/g%3E%3Cg transform='translate(455 102)'%3E%3Cpath d='M-2 0h4v-8h-4z' fill='%233a2a1c'/%3E%3Cpath d='M0 -40L22 -6Q0 0 -22 -6z' fill='%2316402f'/%3E%3Cpath d='M0 -40L9 -26Q2 -30 -9 -26z' fill='%23eef5f7'/%3E%3Cpath d='M0 -58L16 -26Q0 -20 -16 -26z' fill='%2316402f'/%3E%3Cpath d='M0 -58L7 -44Q2 -48 -7 -44z' fill='%23eef5f7'/%3E%3Cpath d='M0 -74L11 -44Q0 -38 -11 -44z' fill='%2316402f'/%3E%3Cpath d='M0 -74L4 -62Q1 -65 -4 -62z' fill='%23eef5f7'/%3E%3C/g%3E%3Cg transform='translate(540 102)'%3E%3Cpath d='M-2 0h4v-8h-4z' fill='%233a2a1c'/%3E%3Cpath d='M0 -29L15 -6Q0 0 -15 -6z' fill='%2316402f'/%3E%3Cpath d='M0 -29L6 -19Q2 -22 -6 -19z' fill='%23eef5f7'/%3E%3Cpath d='M0 -41L11 -20Q0 -14 -11 -20z' fill='%2316402f'/%3E%3Cpath d='M0 -41L5 -32Q1 -35 -5 -32z' fill='%23eef5f7'/%3E%3Cpath d='M0 -52L7 -32Q0 -26 -7 -32z' fill='%2316402f'/%3E%3Cpath d='M0 -52L3 -44Q1 -46 -3 -44z' fill='%23eef5f7'/%3E%3C/g%3E%3Cg transform='translate(618 98)'%3E%3Cpath d='M-2 0h4v-8h-4z' fill='%233a2a1c'/%3E%3Cpath d='M0 -36L20 -6Q0 0 -20 -6z' fill='%2316402f'/%3E%3Cpath d='M0 -36L8 -24Q2 -27 -8 -24z' fill='%23eef5f7'/%3E%3Cpath d='M0 -52L15 -24Q0 -18 -15 -24z' fill='%2316402f'/%3E%3Cpath d='M0 -52L6 -40Q1 -44 -6 -40z' fill='%23eef5f7'/%3E%3Cpath d='M0 -67L10 -40Q0 -34 -10 -40z' fill='%2316402f'/%3E%3Cpath d='M0 -67L4 -56Q1 -59 -4 -56z' fill='%23eef5f7'/%3E%3C/g%3E%3Cg transform='translate(690 102)'%3E%3Cpath d='M-2 0h4v-8h-4z' fill='%233a2a1c'/%3E%3Cpath d='M0 -27L14 -6Q0 0 -14 -6z' fill='%2316402f'/%3E%3Cpath d='M0 -27L6 -18Q1 -21 -6 -18z' fill='%23eef5f7'/%3E%3Cpath d='M0 -38L10 -18Q0 -12 -10 -18z' fill='%2316402f'/%3E%3Cpath d='M0 -38L4 -30Q1 -32 -4 -30z' fill='%23eef5f7'/%3E%3Cpath d='M0 -48L7 -30Q0 -24 -7 -30z' fill='%2316402f'/%3E%3Cpath d='M0 -48L3 -41Q1 -43 -3 -41z' fill='%23eef5f7'/%3E%3C/g%3E%3Cpath d='M0 104Q90 84 190 100T400 98T590 100T720 104V130H0z' fill='%23b9cfd8'/%3E%3Cg transform='translate(78 116)'%3E%3Cpath d='M-2 0h4v-8h-4z' fill='%233a2a1c'/%3E%3Cpath d='M0 -40L22 -6Q0 0 -22 -6z' fill='%231f5a40'/%3E%3Cpath d='M0 -40L9 -26Q2 -30 -9 -26z' fill='%23eef5f7'/%3E%3Cpath d='M0 -58L16 -26Q0 -20 -16 -26z' fill='%231f5a40'/%3E%3Cpath d='M0 -58L7 -44Q2 -48 -7 -44z' fill='%23eef5f7'/%3E%3Cpath d='M0 -74L11 -44Q0 -38 -11 -44z' fill='%231f5a40'/%3E%3Cpath d='M0 -74L4 -62Q1 -65 -4 -62z' fill='%23eef5f7'/%3E%3C/g%3E%3Cg transform='translate(250 114)'%3E%3Cpath d='M-2 0h4v-8h-4z' fill='%233a2a1c'/%3E%3Cpath d='M0 -34L18 -6Q0 0 -18 -6z' fill='%231f5a40'/%3E%3Cpath d='M0 -34L8 -22Q2 -25 -8 -22z' fill='%23eef5f7'/%3E%3Cpath d='M0 -48L13 -22Q0 -16 -13 -22z' fill='%231f5a40'/%3E%3Cpath d='M0 -48L6 -37Q1 -40 -6 -37z' fill='%23eef5f7'/%3E%3Cpath d='M0 -61L9 -37Q0 -31 -9 -37z' fill='%231f5a40'/%3E%3Cpath d='M0 -61L4 -51Q1 -54 -4 -51z' fill='%23eef5f7'/%3E%3C/g%3E%3Cg transform='translate(420 116)'%3E%3Cpath d='M-2 0h4v-8h-4z' fill='%233a2a1c'/%3E%3Cpath d='M0 -44L25 -6Q0 0 -25 -6z' fill='%231f5a40'/%3E%3Cpath d='M0 -44L10 -28Q2 -32 -10 -28z' fill='%23eef5f7'/%3E%3Cpath d='M0 -63L18 -28Q0 -22 -18 -28z' fill='%231f5a40'/%3E%3Cpath d='M0 -63L8 -49Q2 -53 -8 -49z' fill='%23eef5f7'/%3E%3Cpath d='M0 -81L12 -49Q0 -43 -12 -49z' fill='%231f5a40'/%3E%3Cpath d='M0 -81L5 -68Q1 -72 -5 -68z' fill='%23eef5f7'/%3E%3C/g%3E%3Cg transform='translate(580 115)'%3E%3Cpath d='M-2 0h4v-8h-4z' fill='%233a2a1c'/%3E%3Cpath d='M0 -35L19 -6Q0 0 -19 -6z' fill='%231f5a40'/%3E%3Cpath d='M0 -35L8 -23Q2 -27 -8 -23z' fill='%23eef5f7'/%3E%3Cpath d='M0 -51L14 -23Q0 -17 -14 -23z' fill='%231f5a40'/%3E%3Cpath d='M0 -51L6 -39Q1 -43 -6 -39z' fill='%23eef5f7'/%3E%3Cpath d='M0 -65L9 -39Q0 -33 -9 -39z' fill='%231f5a40'/%3E%3Cpath d='M0 -65L4 -54Q1 -57 -4 -54z' fill='%23eef5f7'/%3E%3C/g%3E%3Cpath d='M0 116Q120 98 260 113T500 111T720 116V130H0z' fill='%23eef5f7'/%3E%3C/svg%3E\") 50% 100%}\n.xb{position:relative}.xb .xs{height:auto;bottom:6px;border-radius:10px;-webkit-mask:none;mask:none;z-index:1}\n.xb .ban{border-color:#dfeaf0}\n.xb::before{content:\"\";position:absolute;left:-1px;right:-1px;top:-8px;height:30px;z-index:2;pointer-events:none;border-radius:12px 12px 0 0;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 360 30' width='360' height='30'%3E%3Cpath d='M0 6Q40 0 90 4T200 3T300 5T360 6V13Q345 22 330 14Q318 9 305 16Q290 29 272 17Q258 10 240 14Q224 24 206 15Q190 8 172 16Q156 27 138 16Q120 9 104 14Q88 23 70 15Q52 8 36 17Q18 24 0 13z' fill='%23f6fbfd'/%3E%3Cpath d='M0 12Q18 23 36 16Q52 7 70 14Q88 22 104 13Q120 8 138 15Q156 26 172 15Q190 7 206 14Q224 23 240 13Q258 9 272 16Q290 28 305 15Q318 8 330 13Q345 21 360 12' fill='none' stroke='%23b9d3df' stroke-width='1.6'/%3E%3C/svg%3E\") 0 0}\n.xh{position:absolute;z-index:3;left:49.9%;top:-7.5%;width:8.2%;transform:rotate(-5deg);pointer-events:none;filter:drop-shadow(0 2px 3px #0007)}\nheader .xg{margin:12px 0 14px;max-width:none;display:flex;justify-content:center;align-items:center;gap:12px;font:900 clamp(19px,2.6vw,27px)/1.3 \"Noto Serif TC\",serif;color:#fff3d6;text-align:center}.xg svg{flex:none}\n.hub{background:#b3212f;color:#ffeede}.hub b{color:#fff}.hub:hover{background:#c92a3a}\n.hub.join{background:#0c241c;border-color:#e9d9a8}.hub.join:hover{background:#17382c}\n.gbx{border-color:#3d7a5c;background:#0c241c}\n.dc a.gd{background:#1f6b48;color:#fff8ea}.dc a.gd:hover{background:#277f57}\n.rc{background:#10251d;border-color:#35604a;border-left-color:#d8323f}\n.bar{border-color:#35604a}.dd{border-top-color:#2c4a3c}.kp div{border-left-color:#d8323f}\nmain h2::before{content:\"\";display:inline-block;width:.85em;height:.85em;margin-inline-end:.35em;vertical-align:-.06em;background:currentColor;-webkit-mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' width='24' height='24'%3E%3Cg stroke='%23000' stroke-width='1.8' stroke-linecap='round' fill='none'%3E%3Cpath transform='rotate(0 12 12)' d='M12 2v20M9 4.5l3 3 3-3M9 19.5l3-3 3 3'/%3E%3Cpath transform='rotate(60 12 12)' d='M12 2v20M9 4.5l3 3 3-3M9 19.5l3-3 3 3'/%3E%3Cpath transform='rotate(120 12 12)' d='M12 2v20M9 4.5l3 3 3-3M9 19.5l3-3 3 3'/%3E%3C/g%3E%3C/svg%3E\") 50%/contain no-repeat;mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' width='24' height='24'%3E%3Cg stroke='%23000' stroke-width='1.8' stroke-linecap='round' fill='none'%3E%3Cpath transform='rotate(0 12 12)' d='M12 2v20M9 4.5l3 3 3-3M9 19.5l3-3 3 3'/%3E%3Cpath transform='rotate(60 12 12)' d='M12 2v20M9 4.5l3 3 3-3M9 19.5l3-3 3 3'/%3E%3Cpath transform='rotate(120 12 12)' d='M12 2v20M9 4.5l3 3 3-3M9 19.5l3-3 3 3'/%3E%3C/g%3E%3C/svg%3E\") 50%/contain no-repeat}\n@media(max-width:560px){header{padding-bottom:120px}.xt{height:96px;background-size:auto 96px}.xb::before{background-size:216px 18px;height:18px;top:-6px}.xg svg{width:34px;height:auto}}\n@media(prefers-reduced-motion:no-preference){.xs i{animation:xf 26s linear infinite}.xs i+i{animation:xg 19s linear infinite}.xl i{animation:xw 2.8s ease-in-out infinite}.xl i:nth-child(2){animation-delay:-.7s}.xl i:nth-child(3){animation-delay:-1.4s}.xl i:nth-child(4){animation-delay:-2.1s}}\n@keyframes xf{to{transform:translate3d(0,320px,0)}}@keyframes xg{to{transform:translate3d(0,430px,0)}}@keyframes xw{50%{opacity:.45}}\n@media print{.xs,.xl,.xt,.xh{display:none}}</style>","deco":"<div class=\"xl xm\" aria-hidden=\"true\"><i></i><i></i><i></i><i></i></div><div class=\"xs xm\" aria-hidden=\"true\"><i></i><i></i></div><div class=\"xt xm\" aria-hidden=\"true\"></div>","ban":"<div class=\"xs xm\" aria-hidden=\"true\"><i></i><i></i></div><svg class=\"xh xm\" viewBox=\"0 0 120 84\" aria-hidden=\"true\"><path d=\"M20 62C24 30 48 6 76 9C98 12 108 30 109 47C100 38 93 36 88 37C95 46 98 54 98 62z\" fill=\"#c9283a\"/><path d=\"M88 37C82 30 74 27 66 28C78 33 85 44 87 62H98C98 54 95 46 88 37z\" fill=\"#97182a\"/><circle cx=\"109\" cy=\"52\" r=\"10\" fill=\"#fff\"/><rect x=\"10\" y=\"57\" width=\"98\" height=\"21\" rx=\"10.5\" fill=\"#fff\"/><path d=\"M20 72Q60 80 99 72\" stroke=\"#c4d8e2\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/></svg>","greet":"<p class=\"xg xm\"><svg viewBox=\"0 0 64 34\" width=\"46\" height=\"25\" aria-hidden=\"true\"><path d=\"M31 19Q26 9 19 12Q17 5 10 9Q7 6 1 9Q4 14 3 19Q9 19 11 24Q18 21 21 26Q25 20 31 19zM33 19Q38 9 45 12Q47 5 54 9Q57 6 63 9Q60 14 61 19Q55 19 53 24Q46 21 43 26Q39 20 33 19z\" fill=\"#2f9160\"/><path d=\"M29 18L6 12M35 18L58 12\" stroke=\"#bfe3cd\" stroke-width=\"1.2\"/><circle cx=\"27\" cy=\"21\" r=\"5\" fill=\"#d8323f\"/><circle cx=\"37\" cy=\"21\" r=\"5\" fill=\"#d8323f\"/><circle cx=\"32\" cy=\"28\" r=\"5\" fill=\"#ef4653\"/><circle cx=\"30.5\" cy=\"26.5\" r=\"1.3\" fill=\"#fff\"/></svg><span>耶誕快樂・冬幕節愉快</span><svg viewBox=\"0 0 64 34\" width=\"46\" height=\"25\" aria-hidden=\"true\"><path d=\"M31 19Q26 9 19 12Q17 5 10 9Q7 6 1 9Q4 14 3 19Q9 19 11 24Q18 21 21 26Q25 20 31 19zM33 19Q38 9 45 12Q47 5 54 9Q57 6 63 9Q60 14 61 19Q55 19 53 24Q46 21 43 26Q39 20 33 19z\" fill=\"#2f9160\"/><path d=\"M29 18L6 12M35 18L58 12\" stroke=\"#bfe3cd\" stroke-width=\"1.2\"/><circle cx=\"27\" cy=\"21\" r=\"5\" fill=\"#d8323f\"/><circle cx=\"37\" cy=\"21\" r=\"5\" fill=\"#d8323f\"/><circle cx=\"32\" cy=\"28\" r=\"5\" fill=\"#ef4653\"/><circle cx=\"30.5\" cy=\"26.5\" r=\"1.3\" fill=\"#fff\"/></svg></p>"};
function xmas(html, now) {
  if (!(now < XMAS_END)) return html;
  const img = /<img class="ban"[^>]*>/.exec(html);
  if (!img || !html.includes('</head>') || !/<header>/.test(html)) return html;
  // 28 日還開著舊分頁的人：回到分頁時把裝飾拿掉。
  const off = '<script class="xm">{const f=()=>{if(Date.now()>=' + XMAS_END + ')document.querySelectorAll(".xm").forEach(e=>e.remove())};f();document.addEventListener("visibilitychange",f);addEventListener("pageshow",f)}</script>';
  return html.replace('</head>', () => XMAS.css + '</head>')
    .replace('<header>', () => '<header>' + XMAS.deco)
    .replace(img[0], () => '<div class="xb">' + img[0] + XMAS.ban + '</div>' + XMAS.greet)
    .replace(/<\/body>(?![\s\S]*<\/body>)/, () => off + '</body>');
}

const ALL60_END = Date.UTC(2027, 0, 29, 16); // 2027-01-30 00:00 台北
const site = {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      try { return await api(req, env, url); } catch (e) { return bad('伺服器錯誤，請稍後再試', 500); }
    }
    // 賺G攻略 2026-12-23 下架：舊連結回首頁。
    if (/^\/gold(\.html|\/)?$/.test(url.pathname)) return Response.redirect(url.origin + '/', 302);
    if ((req.method === 'GET' || req.method === 'HEAD') && /^\/barrow-deeps(\.html)?(\/|$)/.test(url.pathname)) return barrow(req, env, url);
    // 60 級裝等查詢的玩家資料：暴雪規定 30 天內要重抓或刪除，到期後不再送出（重抓後改 ALL60_END 和 all60.html 的 END）。
    if (url.pathname.startsWith('/all60-data/')) {
      const x = { 'x-robots-tag': 'noindex' };
      if (Date.now() >= ALL60_END) return new Response('gone', { status: 410, headers: { ...x, 'cache-control': 'no-store' } });
      const r = await env.ASSETS.fetch(req), h = new Headers(r.headers); h.set('x-robots-tag', 'noindex');
      return new Response(r.body, { status: r.status, headers: h });
    }
    const isHome = url.pathname === '/' || url.pathname === '/index.html';
    let areq = req;
    { const hh = new Headers(req.headers); hh.delete('if-none-match'); hh.delete('if-modified-since'); areq = new Request(req, { headers: hh }); }
    const res = await env.ASSETS.fetch(areq);
    // 首頁：留言板按鈕改名「需求互助」，沒有按鈕的舊版首頁自動補上；另外拿掉已不用的裝備出處說明。
    // 之後換上新版 index.html 時，這些替換找不到字串就不會動，可以保留。
    if (isHome && res.status === 200 && (res.headers.get('content-type') || '').includes('text/html')) {
      let html = await res.text();
      html = html.split('開團專區（留言板）').join('需求互助（留言板）');
      if (!html.includes('href="board.html"')) html = html.replace('<a class="gd" href="guides.html">', '<a class="gd" href="board.html">需求互助（留言板）</a> <a class="gd" href="guides.html">');
      for (const s of SRC_NOTES) html = html.split(s).join('');
      // 首頁：需求互助放最上面最大一塊，拿掉原本的留言板按鈕（新版 index.html 已內建時不動）。
      if (!html.includes('class="hub"')) {
        html = html.replace('<a class="gd" href="board.html">需求互助（留言板）</a> ', '');
        html = html.replace('<p class="dc">', '<a class="hub" href="board.html"><b>需求互助（留言板）</b><span>開任務團、組副本、找人幫忙做東西</span></a>\n<p class="dc">');
        html = html.replace('.dc a.gd:hover{background:#f2b632}', '.dc a.gd:hover{background:#f2b632}' + HUB_CSS);
      }
      // 首頁：團本圖文攻略、龍火護符、一般副本任務、其他（60 級攻略、公會插件）四塊預設收起、點開才顯示；原本的團本攻略總整理按鈕移進第一塊（新版 index.html 已內建時不動）。
      if (!html.includes('class="dc gl"')) {
        html = html.replace('<p class="dc">', '<div class="gbg">' + GL_HTML + DF_HTML + DG_HTML + L6_HTML + '</div>\n<p class="dc">');
        html = html.replace('.hub:hover{background:#ffc94a}', '.hub:hover{background:#ffc94a}' + GL_CSS);
        html = html.replace(/ ?<a class="gd" href="guides\.html">團本攻略：[^<]*<\/a>/, '');
      }
      // 首頁：冬幕節按鈕 2026-12-31 拿掉（/winterveil 頁面還在）。
      html = html.replace(/ ?<a class="gd" href="winterveil\.html">[^<]*<\/a>/, '');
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
      html = brand(xmas(html, Date.now()), '/');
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

export default {
  async fetch(req, env) {
    const p = new URL(req.url).pathname, res = await site.fetch(req, env);
    if (p === '/' || p === '/index.html' || p.startsWith('/api') || p.startsWith('/barrow-deeps')) return res; // 首頁和深穴在裡面就加好了
    return brandRes(res, p.replace(/\.html$/, ''));
  },
};
