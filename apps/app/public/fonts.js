// 标题用的 Noto Serif SC：异步插入样式表，不阻塞首屏；国内等访问不到 Google Fonts 时用系统宋体（见 src/global.css）
(function () {
  var l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;600;700&display=swap';
  document.head.appendChild(l);
})();
