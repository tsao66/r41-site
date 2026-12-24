import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
URL = 'https://www.threads.com/@meowloverzhou/post/DhFRNsLEsLP'
css = ('.vid{margin-top:24px;max-width:560px}.vid .text-post-media{background:#fff;border:1px solid #00000026;border-radius:16px;'
       'max-width:540px;min-width:270px;width:calc(100% - 2px);margin:1px;padding:0}'
       '.vid .fb{display:block;padding:28px 20px;text-align:center;color:#10141a;font-weight:600;text-decoration:none}'
       '.vsrc{color:var(--dim);font-size:15px;line-height:1.6;margin-top:14px;max-width:42em}\n')
sec = ('<section class="boss" id="video"><header><p class="where">開打前先看</p><h2>3D 動畫攻略影片</h2>'
       '<p class="lead">把奧妮克希亞的打法做成 3D 動畫。她轉頭的那段用俯視畫面演出來，看得出誰要沿牆躲、誰可以留在原地繼續打。新手看一遍就知道怎麼站、怎麼躲，老玩家開打前也能快速複習。</p></header>\n'
       f'<div class="vid"><blockquote class="text-post-media" data-text-post-permalink="{URL}" data-text-post-version="0" id="ig-tp-DhFRNsLEsLP">'
       f'<a class="fb" href="{URL}" target="_blank" rel="noopener">影片載入中…沒出現的話點這裡到 Threads 看</a></blockquote></div>\n'
       f'<p class="vsrc">影片來源：Threads <a href="{URL}" target="_blank" rel="noopener">@meowloverzhou 的貼文</a>，貼文註明影片轉載自「学习时长两年半的砖家」。影片放在 Threads 上，這裡直接嵌入播放，不另外存檔。</p>\n'
       '<script async src="https://www.threads.com/embed.js"></script></section>\n\n')
anchor = '<section class="boss" id="forever">'
assert s.count(anchor) == 1 and 'id="video"' not in s
s = s.replace(anchor, sec + anchor)
nav = '<a href="drakefire.html">龍火護符</a><a href="#forever">'
assert s.count(nav) == 1
s = s.replace(nav, '<a href="drakefire.html">龍火護符</a><a href="#video">3D 影片</a><a href="#forever">')
st = '</style>'
assert st in s
i = s.find(st); s = s[:i] + css + s[i:]
assert '.hf{' in s[:32768]
open(dst, 'w', encoding='utf-8').write(s)
