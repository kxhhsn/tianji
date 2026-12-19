// 标题用的 Noto Serif SC：随网站一起部署（public/fonts/，不访问第三方），异步插入样式表，不阻塞首屏；
// 字体文件按 unicode-range 分片，浏览器只下载页面用到的字。加载失败时用系统宋体（见 src/global.css）
(function () {
  var l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = '/fonts/noto-serif-sc-v36/font.css';
  document.head.appendChild(l);
})();
