Example.com Anti-Redirect Test v1.3
===================================

新增拦截：
window.opener = null;
window.open('', '_self');
window.close();

这是网页常见的脚本关页组合。window.opener = null 本身只是切断当前窗口与
打开它的窗口之间的引用；真正用于关页的是后面的 window.open('', '_self')
和 window.close()。

安装：
1. 解压 ZIP。
2. 修改manifest.json里匹配网址
3. 打开 chrome://extensions
4. 开启开发者模式。
5. 点击“加载已解压的扩展程序”。
6. 选择 anti_redirect文件夹。
7. 打开 目标网址。

右下角测试：
- window.close
- _self 关页套路
- 延时跳转
