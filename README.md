# Christmas Post · 圣诞盲盒贺卡

[打开在线版](https://animatedxmascards.com/) · [下载完整 ZIP](https://github.com/Faybaby/Faybaby-naughty-emoji-christmas-post/archive/refs/heads/main.zip)

想把新版互动贺卡发给朋友，请在在线版点击 **Save card file**。已下载的旧 HTML 不会自动更新，请重新保存。仓库 ZIP 根目录的 **index.html** 是旧版独立快照。字体、插画、邮票和预录语音都已内嵌。手机上的文件预览器可能无法执行动画，建议用系统浏览器打开在线版。

## 开卡

- 每次新开盲盒独立抽取封面，彩图概率为 30%，纯色为 70%。24 款彩图按 12 组主题轮换，抽到纯色时会保留下一个彩图名额。18 枚复古邮票单独洗牌。
- 19 张内页都有独立的铅笔路径，先画轮廓，再分区上色。展开贺卡时还会依次贴邮票、盖邮戳。系统开启减少动态效果时会简化动画。
- 新版问答提供三个选项，只有一个正确答案。切换语言只翻译选项。答错可重试，也可以跳过。网页及新下载的贺卡都不会自动代答。
- 圣诞老人、驯鹿和姜饼人会随机出现在盲盒中。也可以在编辑栏点 **Santa**、**Reindeer** 或 **Gingerbread** 直接使用。
- 奶龙有两套配对款。点 **Nailong Gift** 或 **Nailong Tree** 会同时选好内页和封面，之后可以单独更换封面。两款黄色极简封面也收录在 **Choose cover** 里。
- 在 **Edit card** 里可以改文字、换内页、指定封面和邮票。**Unfold card** 会重播这张卡。横竖版切换和分享都会保留已选款式。
- 在线分享链接会包含贺卡内容，请只发送给预期的收件人。想发离线互动版，可保存贺卡文件。自选照片仅随导出的 PNG 保存。

## 开发

使用 Node.js 18 或更高版本，无需安装依赖。在仓库根目录运行以下命令。

```sh
npm run build
npm test
```

构建生成适合静态托管的 `dist/`。新版离线模板是 `dist/card-source.txt`，可以复制为 `card.html` 后在浏览器中离线打开。部署时请保留 `dist/art/` 和 `dist/card-source.txt`。后者供在线用户下载完整离线贺卡。

| 文件 | 用途 |
| --- | --- |
| `src/index.html` | 页面、布局和样式 |
| `src/app.js` | 抽取逻辑、交互、问答、翻页、贴票、盖章和分享 |
| `src/pencils.js` | 19 组原图坐标路径、排线和上色时序 |
| `src/art/` | 内页 02–15、63–65 和 70–71、邮票与邮戳 16–34、彩图封面 43–62 和 66–69 |
| `src/fonts/`、`src/vendor/`、`src/readings.json` | 字体、前端库和预录语音 |
| `build.cjs` | 本地打包及线上版本构建 |
| `tests/` | 概率边界、分享还原、动画时序、问答与布局测试 |

要调整抽取比例，请修改 `src/app.js` 中的 `drawStationery` 及相应测试，重新构建后再提交。直接修改根目录的 HTML 会在下一次构建时被覆盖。
