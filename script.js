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
