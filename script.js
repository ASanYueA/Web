// 1. 找到那个盒子
const container = document.getElementById('page-container');

// 2. 找到导航栏所有链接
const navLinks = document.querySelectorAll('.navbar a');

// 3. 写一个"加载页面"的函数
async function loadPage(url) {

  // 第一步：清空盒子（把旧内容扔掉）
  container.innerHTML = '<p>加载中…</p>';

  try {
    // 第二步：去拿对应文件的内容
    const res = await fetch(url);          // 请求文件
    if (!res.ok) throw new Error('文件没找到'); // 404 时手动报错
    const html = await res.text();          // 把文件内容读成文字

    // 第三步：把新内容放进盒子（这一步会自动覆盖"加载中…"）
    container.innerHTML = html;

  } catch (err) {
    // 出错时显示提示，别让页面白屏
    container.innerHTML = `<p style="color:red;">加载失败：${err.message}</p>`;
  }
}

// 4. 给每个导航链接绑定点击事件
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();                  // 阻止浏览器跳转（关键！）
    loadPage(link.dataset.page);         // 加载对应页面
  });
});