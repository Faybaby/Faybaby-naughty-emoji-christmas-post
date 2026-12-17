# Christmas Post · 圣诞盲盒贺卡

[打开在线版](https://animatedxmascards.com/) · [下载完整 ZIP](https://github.com/Faybaby/Faybaby-naughty-emoji-christmas-post/archive/refs/heads/main.zip)

想把新版互动贺卡发给朋友，请在在线版点击 **Save card file**。已下载的旧 HTML 不会自动更新，请重新保存。GitHub 的 ZIP 包含源码。根目录的 **index.html** 是旧的离线快照。新版离线贺卡可在更新后从网站下载，或按下方步骤生成。新版离线文件内嵌字体、插画、邮票及预录语音。手机上的文件预览器可能无法执行动画，建议用系统浏览器打开在线版。

## 开卡

- 初次使用时，在首页点三次信封上的火漆印，再点信封，即可体验手风琴洗牌和多米诺连锁。网站会记住上次选择的模式。
- 每次新开盲盒独立抽取封面，彩图概率为 30%，纯色为 70%。57 款彩图洗牌轮换，抽到纯色时会保留下一个彩图名额。18 枚复古邮票单独洗牌。
- 55 张内页都有独立的铅笔路径，先画轮廓，再分区上色。展开贺卡时还会依次贴邮票、盖邮戳。系统开启减少动态效果时会简化动画。
- 新版问答提供三个选项，只有一个正确答案。切换语言只翻译选项。答错可重试，也可以跳过。网页及新下载的贺卡都会显示 3 秒倒计时。没有作答时会自动选中正确答案。
- 在右上角的地球按钮切换中文、英文、日文和西班牙文，答题时切换语言会刷新三秒倒计时。音效开关会记住选择，浏览器要求第一次点击后才能发声。
- 在编辑页用 **Matching sets** 同时预览封面和内页，选 **Classic** 可换回纯色。**Another wish** 保留画面，**Shuffle prank** 会把恶搞祝福配给牛来或奶龙。新增 102 条恶搞和 74 条温馨祝福，均配有四种语言和表情谜题。
- 在 **Edit card** 里可以改文字、换内页、指定封面和邮票。**Unfold card** 会重播这张卡。横竖版切换和分享都会保留已选款式。
- 在线分享链接会包含贺卡内容，请只发送给预期的收件人。想发离线互动版，可保存贺卡文件。自选照片仅随导出的 PNG 保存。

## 开发

使用 Node.js 18 或更高版本，无需安装依赖。在仓库根目录运行以下命令。

```sh
npm run build
npm test
```

构建生成适合静态托管的 `dist/`。新版离线模板是 `dist/card-source.txt`，可以复制为 `card.html` 后在浏览器中离线打开。部署时请保留 `dist/art/` 和 `dist/card-source.txt`。后者供在线用户下载完整离线贺卡。

### 配置手风琴牌背

修改 `src/shuffle-backs.json` 后运行 `npm run build`。`default` 提供全局设置，`crush`、`bestie`、`lover`、`coworker`、`mom`、`dad`、`sibling` 和 `family` 可分别覆盖设置。每次洗牌整副牌使用同一款牌背。

- `image` 填相对 `src/` 的图片路径，例如 `"art/winter-back.webp"`。建议使用 3∶4 竖图，支持 WebP、PNG、JPEG 和 SVG。构建会把指定图片嵌入在线版和离线版。
- `image` 为 `null` 时显示双金边、花体「For you」的经典牌背。`color` 为 `#RRGGBB` 底色，默认酒红，同事、父亲和家庭使用蓝色。牌背配置独立于抽中的贺卡封面。

### 源文件

| 文件 | 用途 |
| --- | --- |
| `src/index.html` | 页面、布局和样式 |
| `src/app.js` | 抽取逻辑、交互、问答、翻页、贴票、盖章和分享 |
| `src/pencils.js` | 55 组原图坐标路径、排线和上色时序 |
| `src/art/` | 内页 02–15、63–65 和 70–107，邮票与邮戳 16–34，彩图封面 43–62、66–69 和 108–140 |
| `src/covers.json`、`src/scenes.json`、`src/pranks.json`、`src/pairing.js` | 封面与内页对应表、祝福和插画匹配规则 |
| `src/fonts/`、`src/vendor/`、`src/readings.json` | 字体、前端库和预录语音 |
| `build.cjs` | 本地打包及线上版本构建 |
| `tests/` | 概率边界、分享还原、动画时序、问答与布局测试 |

要调整抽取比例，请修改 `src/app.js` 中的 `drawStationery` 及相应测试，重新构建后再提交。请修改 `src/` 下的源文件，不要把根目录的旧快照当作当前版本。
