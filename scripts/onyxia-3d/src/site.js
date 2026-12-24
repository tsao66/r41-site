// 給 r41.site 用的入口：樣式一起帶進去，three.js 從 jsDelivr 載入固定版本。
import css from './style.css';
import { mount } from './player.js';
if (!document.getElementById('o3css')) { const s = document.createElement('style'); s.id = 'o3css'; s.textContent = css; document.head.append(s); }
export { mount };
