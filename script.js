const container = document.getElementById('page-container');
const navLinks = document.querySelectorAll('header nav a');
const homeContent = container.innerHTML;

async function loadPage(url) {
  container.innerHTML = '<p>加载中…</p>';
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('文件不存在：' + url);
    container.innerHTML = await res.text();
    container.scrollTop = 0;
  } catch (err) {
    container.innerHTML = `<p style="color:red;">加载失败：${err.message}</p>`;
  }
}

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

container.addEventListener('click', e => {
  const link = e.target.closest('a');
  if (!link) return;
  const url = link.getAttribute('href');
  if (url && url.startsWith('pages/')) {
    e.preventDefault();
    loadPage(url);
  }
});
