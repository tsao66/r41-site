# 12/23 晚：參考 Joe愛玩遊戲 12/19 深穴直播（P2_3Oj70LTg），補實戰影片、團長提醒、掉落名稱。
from edits import rep
from edits_1223 import hdr_add
V='https://www.youtube.com/watch?v=P2_3Oj70LTg'
JOE='<a href="%s" target="_blank" rel="noopener">Joe愛玩遊戲 12/19 直播</a>'%V
def vid(t): return '<p class="hf"><b>影片實戰</b>　'+t+'</p>'
VIDSEC=('<section class="boss" id="joe"><header><p class="where">門後三王開打前</p><h2>實戰影片：Joe愛玩遊戲</h2>'
 '<p class="lead">台服聯盟團 12/19 削弱後的 10 人直播，2 小時 45 分。前五王、拉弗斯和妲莉莎、德萊納都有擊殺；宋雅打了幾次，都在最後階段滅團，影片停在滅團那裡。影片沒有章節和字幕，下面的時間是本站對照畫面抓的大約位置。</p>'
 '<ul class="facts"><li>0:00 起 前五王</li><li>約 1:22 進牢獄</li><li>約 1:30 拉弗斯和妲莉莎</li><li>約 1:50 德萊納</li><li>約 2:12 起 宋雅</li></ul></header>'
 '<div style="position:relative;padding-top:56.25%;margin:12px 0"><iframe src="https://www.youtube-nocookie.com/embed/P2_3Oj70LTg" title="Joe愛玩遊戲：10人地深獸穴團本 削弱後輕鬆打" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>'
 '<p>影片放在 YouTube，這裡直接嵌入播放，不另外存檔。各王段落裡標「影片實戰」的，是影片團隊在團隊頻道裡的指揮和掉落，本站整理成文字；他們邊打邊講的語音沒有收錄。原片：'+JOE+'。</p></section>\n')
def barrow(s):
    s=rep(s,'<section class="boss" id="prison">',VIDSEC+'<section class="boss" id="prison">')
    s=rep(s,'<a href="#well">悲傷之井</a><a href="#prison">開門</a>','<a href="#well">悲傷之井</a><a href="#joe">實戰影片</a><a href="#prison">開門</a>')
    s=hdr_add(s,'dellynar',vid('Joe 的團用兩個標記分組（方塊組、菱形組），每組守自己的標記、不要跑到另一組那邊；分身靠近就跑開；首領傳送推進之後，兩組一起換到對面的方位。'))
    s=hdr_add(s,'ravus',vid('Joe 的團一次擊殺。這次掉的手套是「守望者腐化手套」，另外掉了「情人之詐」。'))
    s=hdr_add(s,'sonya',vid('Joe 的團打了幾次，滅團都在最後出現靈魂的那段。團長開打前的提醒：補師留一半法力給最後 20%；近戰打一下就退開；地上的紫色東西要避開；全員爆發留到最後那一波。轉場時他們事先講好整團往同一個方向移動；也試過分散站，但分散時每一波都有人中招。'))
    s=rep(s,'<b>哨兵腐化手套</b><span class="meta">T1 手套兌換物</span><span>阿莫比玩家記到</span>',
          '<b>哨兵腐化手套</b><span class="meta">T1 手套兌換物</span><span>阿莫比玩家記到（另有守望者版本，Joe 的影片掉的是守望者腐化手套）</span></div></li><li><div><b>情人之詐</b><span class="meta">類型待查</span><span>Joe 的影片掉落</span>')
    s=rep(s,'<p>兩支影片說法不同的地方，文中都有註明。',
          '<p>「實戰影片」一段和各王的「影片實戰」補充，來自 '+JOE+'（10 人地深獸穴團本 削弱後輕鬆打），整理自畫面上的團隊頻道和拾取訊息。</p><p>兩支影片說法不同的地方，文中都有註明。')
    return s
def guides(s):
    s=rep(s,'<p class="sub">目前只開前 5 隻首領，後 3 隻在門後，要守望者聲望換胸針才能進。</p>',
          '<p class="sub">共 8 隻首領：前 5 隻打完各掉一片裂片，集滿換看守者胸針、守望者聲望夠了，就能開門打後 3 隻。</p>')
    a='<li><span class="tag yt">YouTube</span><a href="https://www.youtube.com/watch?v=JC3Mce7nZbc"'
    s=rep(s,a,'<li><span class="tag yt">YouTube</span><a href="'+V+'" target="_blank" rel="noopener">Joe愛玩遊戲：10人地深獸穴團本 削弱後輕鬆打</a><span class="why">中文，台服聯盟團 12/19 削弱後直播，2 小時 45 分。前五王、拉弗斯和妲莉莎、德萊納擊殺，宋雅打到最後階段。沒有章節，圖文攻略頁有大約時間。</span></li>\n'+a)
    return s
