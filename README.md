# 重返圆明园 · Yuanmingyuan

**[进入官网，走进海晏堂](https://ymy.aiolaola.com/)**　·　[十三景游园指南](https://ymy.aiolaola.com/?guide=1)　·　[三园地图](https://ymy.aiolaola.com/?map=hai)　·　[English tour](https://ymy.aiolaola.com/?lang=en)　·　[English README](README.en.md)

如果站在海晏堂的水池边，十二生肖会怎样报时？在这座可以走进去的数字圆明园里，选一尊兽首看它喷水，再沿着台阶走入正大光明殿，或从福海上空俯瞰蓬岛瑶台。

[![海晏堂西面的十二生肖水钟与弧形石阶，点击进入三维漫游](docs/gallery/haiyantang.jpg)](https://ymy.aiolaola.com/)

这是一项持续进行的三维复原研究。我们把历史图档、考古资料与研究复原图放在一起，尝试回答建筑在哪里、各景怎样相连、从人的视角能看到什么。网页中的 **查依据** 可以帮你分辨已有出处的细节和仍待核实的推测。

## 第一次来，从这里开始

1. **看水钟**　打开[官网](https://ymy.aiolaola.com/)，无需注册或安装。选自己的生肖，再点「正午齐喷」，看看两种喷水方式有什么不同。
2. **进殿走走**　打开[正大光明殿](https://ymy.aiolaola.com/?to=main)，按住鼠标拖动环顾，用 `W A S D` 或方向键行走，滚轮调整远近。在可进入的殿前按 `I` 进殿。
3. **换个景点**　按 `M` 打开地图，或点「十三景」选景。按 `H` 隐藏或恢复操作栏，按 `Esc` 退出面板或净览。

建议用电脑浏览器体验。加载较慢时可试试[轻量模式](https://ymy.aiolaola.com/?soft=1&lite=1&to=hai)，只想看图文可以直接翻阅[游园指南](https://ymy.aiolaola.com/?guide=1)。

## 点一张图，换一个视角

| [海晏堂 · 池前看兽首](https://ymy.aiolaola.com/?to=hai&view=near) | [大水法 · 十犬逐鹿](https://ymy.aiolaola.com/?to=da) |
|:---:|:---:|
| [![海晏堂池前的水柱、兽首与石雕](docs/gallery/water-clock.jpg)](https://ymy.aiolaola.com/?to=hai&view=near) | [![大水法喷泉中的铜鹿与群犬](docs/gallery/dashuifa.jpg)](https://ymy.aiolaola.com/?to=da) |
| **[正大光明殿 · 殿内试陈](https://ymy.aiolaola.com/?to=main&view=inside)** | **[上下天光 · 隔水望楼](https://ymy.aiolaola.com/?to=shang&view=bank)** |
| [![从正殿内看匾额、梁架与屏风](docs/gallery/zhengda-guangming.jpg)](https://ymy.aiolaola.com/?to=main&view=inside) | [![上下天光的重楼与水中倒影](docs/gallery/shangxia-tianguang.jpg)](https://ymy.aiolaola.com/?to=shang&view=bank) |
| **[蓬岛瑶台 · 俯瞰屋顶](https://ymy.aiolaola.com/?to=peng&view=bird)** | **[三园地图 · 从海晏堂定位](https://ymy.aiolaola.com/?map=hai)** |
| [![俯看蓬岛瑶台的正殿与前抱厦](docs/gallery/pengdao-yaotai.jpg)](https://ymy.aiolaola.com/?to=peng&view=bird) | [![三园地图上的水系、建筑轮廓与景点列表](docs/gallery/garden-map.jpg)](https://ymy.aiolaola.com/?map=hai) |

以上均为官网体验版截图。建筑形制、色彩、陈设和水景含推测成分，地图与画面不能用作实测依据。[查看素材来源与署名](https://ymy.aiolaola.com/park/credits.txt)

## 一起完善这座园子

一张带出处的照片、一幅图纸的馆藏编号，或一个能复现的问题，都能帮上忙。中英文线索都欢迎。

- **有公开资料**　[提供一条线索](https://github.com/jnMetaCode/yuanmingyuan/issues/new?title=%5B资料线索%5D%20)。写明景点、你看到的差异，以及书名页码、馆藏号或公开链接。例如，若找到海晏堂石盆的剖面图，可以标出哪一处能看清出水口与放射槽的关系。
- **想先整理附件**　[资料页](https://ymy.aiolaola.com/feedback/index.html)可选照片或 PDF，也能只写文字。**当前体验版只保存到本机，不会自动送审。** GitHub Issues 对所有人公开，请勿贴出私人联系方式、未公开档案或无权分享的图片。
- **遇到操作问题**　[报告问题](https://github.com/jnMetaCode/yuanmingyuan/issues/new?title=%5B体验反馈%5D%20)，附上景点、浏览器、操作步骤和预期效果。

## 给开发者

网页漫游使用 Three.js，共研工具包括资料整理、审核与贡献记录。当前仓库提供部分源码和模拟测试。完整模型包、纹理、研究输入及真实投稿数据未随仓库发布，克隆后不能直接还原官网。

[本地测试与构建](docs/development.md)　·　[共研服务](tools/contribution39/community/README.md)　·　[部署说明](tools/deploy39/DEPLOY.md)　·　[输入清单](inputs.json)

本仓库尚未指定开源许可证。第三方依赖、图片、模型和历史资料的使用范围请分别核对。
