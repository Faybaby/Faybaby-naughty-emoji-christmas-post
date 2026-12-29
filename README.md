# Christmas Post · 圣诞盲盒贺卡

[打开在线版](https://animatedxmascards.com/) · [下载完整 ZIP](https://github.com/Faybaby/Faybaby-naughty-emoji-christmas-post/archive/refs/heads/main.zip)

想把新版互动贺卡发给朋友，请在在线版点击 **Save card file**。已下载的旧 HTML 不会自动更新，请重新保存。GitHub 的 ZIP 包含源码。根目录的 **index.html** 是旧的离线快照。新版离线贺卡可在更新后从网站下载，或按下方步骤生成。新版离线文件内嵌字体、插画、邮票及预录语音。手机上的文件预览器可能无法执行动画，建议用系统浏览器打开在线版。

## 开卡

- 每张新卡默认随机选一次开场。圣诞老人雪橇占 45%，经典信封、环形洗牌和手风琴洗牌平分其余 55%。点击首页信封的火漆印可依次固定雪橇、环形、信封、手风琴，再切回随机。浏览器会记住选择。分享时可以单独更换这张卡的开场。
- 每次新开盲盒独立抽取封面，插画概率为 40%，经典款为 60%。60 款插画洗牌轮换，抽到经典款时会保留下一个插画名额。18 枚复古邮票单独洗牌。
- 55 张内页都有独立的铅笔路径，先画轮廓，再分区上色。展开贺卡时还会依次贴邮票、盖邮戳。系统开启减少动态效果时会简化动画。
- 新版问答提供三个选项，只有一个正确答案。切换语言只翻译选项。答错可重试，也可以跳过。网页及新下载的贺卡都会显示 3 秒倒计时。没有作答时会自动选中正确答案。
- 在右上角的地球按钮切换中文、英文、日文和西班牙文，答题时切换语言会刷新三秒倒计时。音效开关会记住选择，浏览器要求第一次点击后才能发声。
- 在编辑页用 **Matching sets** 同时预览封面和内页，选 **Classic** 可换回金纹经典封面。**Another wish** 保留画面，**Shuffle prank** 会把恶搞祝福配给小牛；小黄旧卡暂时隐藏，已发送链接仍可打开。新增 102 条恶搞和 74 条温馨祝福，均配有四种语言和表情谜题。
- 在 **Edit card** 里可以改文字、换内页、指定封面和邮票。**Unfold card** 会重播这张卡。横竖版切换和分享都会保留已选款式。
- 雪橇、信封、环形洗牌和手风琴洗牌共用翻牌动画。环形洗牌时，68 张牌围成一圈，横竖屏切换时保持同一张中奖牌。经典牌抽中前只显示「For you」，翻过来后保留底色并露出金色星芒和松树。插画封面和自定义牌背仍可独立配置。
- 复制链接或保存互动贺卡时，可以选择上述四种开场或直接显示封面。收件人看到的始终是已抽中的卡。PNG 是静态图片。
- 在线分享链接会包含贺卡内容，请只发送给预期的收件人。想发离线互动版，可保存贺卡文件。自选照片仅随导出的 PNG 保存。

## 开发

使用 Node.js 18 或更高版本，无需安装依赖。在仓库根目录运行以下命令。

```sh
npm run build
npm test
```

构建生成适合静态托管的 `dist/`。新版离线模板是 `dist/card-source.txt`，可以复制为 `card.html` 后在浏览器中离线打开。部署时请保留 `dist/art/` 和 `dist/card-source.txt`。后者供在线用户下载完整离线贺卡。

### 配置牌背

插画牌使用 `src/covers.json` 中对应封面的 `backColor`，格式为 `#RRGGBB`。选择插画背景的主色，避开人物、文字和金边。同一内页可以搭配不同颜色的封面。请保留封面顺序，旧分享链接会按位置查找原图。

修改 `src/shuffle-backs.json` 后运行 `npm run build`。`default` 提供全局设置，`crush`、`bestie`、`lover`、`coworker`、`mom`、`dad`、`sibling` 和 `family` 可分别覆盖设置。手风琴洗牌在 63 个抽取位置上运行。画面追踪 13 张代表牌，其中包含实际抽中的那一张。每张牌在换手、扇展、倒下和抽出过程中保持自己的颜色，翻过侧边后才显示抽到的封面。

- `image` 填相对 `src/` 的图片路径，例如 `"art/winter-back.webp"`。建议使用 3∶4 竖图，支持 WebP、PNG、JPEG 和 SVG。构建会把指定图片嵌入在线版和离线版。
- `image` 为 `null` 时显示双金边、花体「For you」的经典牌背。`color` 为 `#RRGGBB` 底色，会与 `colors` 数组一起组成去重后的调色板。默认同时使用玫红、蓝、松绿、酒红和紫。颜色起点独立于抽卡结果。将某个角色的 `colors` 设为 `[]` 可使用该角色的单一底色。抽到插画牌时，中奖牌从洗牌开始就使用该插画的底色。自定义图片优先于调色板，保留原图颜色。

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

### North Pole Weather Post

The snow-card page keeps its original canonical and title. It contains a static English weather section plus a city selector and city-local Christmas countdown. It does not load weather on private card links. The `Publish Christmas weather edition` GitHub Actions workflow runs December 1–25 at 08:07 Eastern (13:07 UTC), verifies National Weather Service point forecasts, and commits only `public/weather/latest.json`. It can also be dispatched manually. The public site reads that small same-repository public issue on demand with no referrer; no visitor location or card content is sent. The built copy is a backup. When no issue exists, the selected city can request its official forecast directly and always offers the official link. Failed collections leave the last verified issue and original date intact. No forecast for a date is not the same as a zero snow chance.
