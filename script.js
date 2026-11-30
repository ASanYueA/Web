const container = document.getElementById('page-container');
const navLinks = document.querySelectorAll('.navbar a');

// 每个页面内容（实际项目可改成 fetch 加载 HTML 文件）
const pages = {
  home: `<h1>首页</h1><p>首页内容...</p>`,
  about: `<h1>关于</h1><p>关于内容...</p>`,
};

navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = link.dataset.page;
    container.innerHTML = pages[target] || '<p>页面不存在</p>';
  });
});

// 默认显示首页
container.innerHTML = pages.home;