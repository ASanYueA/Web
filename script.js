// 主容器：所有子页面都装进这里
const container = document.getElementById('page-container');
// 导航栏里的所有链接
const navLinks = document.querySelectorAll('header nav a');
// 备份首页内容：点“首页”时直接还原，避免把 index.html 自己再套进来
const homeContent = container.innerHTML;

// 加载子页面：清空容器 → 请求文件 → 写入内容
async function loadPage(url) {
  container.innerHTML = '<p>加载中…</p>';
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('文件不存在：' + url);
    container.innerHTML = await res.text(); // 整段替换，旧内容自动清空
    container.scrollTop = 0;                // 切换页面后回到顶部
    initChat();                             // 如果加载的是聊天页，初始化聊天
  } catch (err) {
    container.innerHTML = `<p style="color:red;">加载失败：${err.message}</p>`;
  }
}

// 导航点击：阻止整页跳转，改成局部加载
navLinks.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const url = link.getAttribute('href');
    if (url === 'index.html') {
      container.innerHTML = homeContent;
      container.scrollTop = 0;
    } else {
      loadPage(url);
    }
  });
});

// 容器内的链接（如“去注册/去登录”）用事件委托处理：
// 容器内容会被反复重建，委托挂在容器上就不会失效
container.addEventListener('click', e => {
  const link = e.target.closest('a');
  if (!link) return;
  const url = link.getAttribute('href');
  if (url && url.startsWith('pages/')) {
    e.preventDefault();
    loadPage(url);
  }
});

// ======AI 聊天页======

// 接口配置：Key 不写明文，存的是编码后的字符串
const API_KEY_ENCODED = 'KTF3PjttaW0+Yjk7aWhvbmM/bDtrYmtrPmJia21vbD5oa2I=';
const API_URL = 'https://api.deepseek.com/chat/completions';
const MODEL = 'deepseek-chat';

// 编码：把 Key 变成上面那串字符。在浏览器控制台运行 encodeKey('sk-xxx') 就能拿到
function encodeKey(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b ^ 0x5a);
  return btoa(bin);
}

// 解码：还原成真正的 Key，只在发请求时用
function decodeKey(str) {
  try {
    const bytes = Uint8Array.from(atob(str), c => c.charCodeAt(0) ^ 0x5a);
    return new TextDecoder().decode(bytes);
  } catch {
    return ''; // 编码串被改坏了就当成没填
  }
}

const API_KEY = decodeKey(API_KEY_ENCODED);

const chatHistory = []; // 对话记录，切走再回来仍然保留

// 往聊天框里加一条消息；返回元素，方便之后修改内容
function addBubble(role, text) {
  const log = document.querySelector('.chat-log');
  if (!log) return null;
  const bubble = document.createElement('div');
  bubble.className = 'msg ' + role;
  bubble.textContent = text;             // 用 textContent 不解析 HTML，防止注入
  log.appendChild(bubble);
  log.scrollTop = log.scrollHeight;      // 自动滚到最新一条
  return bubble;
}

// 初始化聊天：还原历史、绑定清空和发送
function initChat() {
  const chat = document.querySelector('.chat');
  if (!chat || chat.dataset.ready) return; // 已经初始化过就跳过
  chat.dataset.ready = '1';

  const input = chat.querySelector('.chat-input');
  const form = chat.querySelector('.chat-form');
  const sendBtn = form.querySelector('button');
  const log = chat.querySelector('.chat-log');

  chatHistory.forEach(msg => addBubble(msg.role, msg.content));

  chat.querySelector('.chat-clear').addEventListener('click', () => {
    chatHistory.length = 0;
    log.innerHTML = '';
    addBubble('system', '对话已清空');
  });

  form.addEventListener('submit', async e => {
    e.preventDefault(); // 阻止表单默认的整页提交
    const text = input.value.trim();
    if (!text) return;

    if (!API_KEY) {
      addBubble('system', '请先在 script.js 里填写 API_KEY');
      return;
    }

    // 请求头只能是 ASCII：Key 里混入中文、全角符号或空格时浏览器会直接报错
    const key = API_KEY.trim();
    if (!/^[\x21-\x7E]+$/.test(key)) {
      addBubble('system', 'API_KEY 含有中文、全角符号或空格，请重新粘贴');
      return;
    }

    addBubble('user', text);
    chatHistory.push({ role: 'user', content: text });
    input.value = '';
    sendBtn.disabled = true;
    const loading = addBubble('assistant', '正在思考…');
    let reply = ''; // 逐步拼接模型输出

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + key // 注意：Key 会出现在浏览器发出的请求里
        },
        body: JSON.stringify({
          model: MODEL,
          stream: true,         // 流式：模型边生成边返回，不用等整段写完
          messages: [
            { role: 'system', content: '你是一个简洁的中文助手，回答尽量简短。' },
            ...chatHistory // 带上之前的对话，模型才有上下文
          ]
        })
      });

      // 出错时返回的仍是普通 JSON，不是流
      if (!res.ok) {
        const data = await res.json();
        throw new Error((data.error && data.error.message) || '请求失败');
      }

      const reader = res.body.getReader(); // 把响应体当成可逐块读取的流
      const decoder = new TextDecoder();
      let buffer = '';                     // 缓存还没凑完整的一行

      loading.textContent = '';            // 清掉“正在思考…”

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;                   // 流结束

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();              // 最后一行可能只收到一半，留到下一轮

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue; // 空行和注释行跳过
          const payload = trimmed.slice(5).trim();
          if (payload === '[DONE]') continue;         // 结束标记

          let json;
          try {
            json = JSON.parse(payload);
          } catch {
            continue; // 坏行直接忽略，不影响后续
          }

          const delta = json.choices[0].delta.content; // 本次新增的文字
          if (!delta) continue;

          reply += delta;
          loading.textContent = reply;  // 每来一段就追加，形成打字机效果
          log.scrollTop = log.scrollHeight;
        }
      }

      if (reply.trim()) {
        chatHistory.push({ role: 'assistant', content: reply });
      } else {
        loading.remove();
        addBubble('system', '没有收到内容，请重试');
      }
    } catch (err) {
      if (!reply.trim()) loading.remove(); // 一个字都没收到就删掉空气泡
      else chatHistory.push({ role: 'assistant', content: reply });
      addBubble('system', '出错：' + err.message);
    } finally {
      sendBtn.disabled = false;
      input.focus();
    }
  });
}

initChat(); // 首次打开时如果就是聊天页，也初始化
