# 重返圆明园 · V39

这是受限预览的源码仓库。默认从海晏堂进入，包含漫游与图文界面、投稿审核、贡献榜和私有部署检查。此处没有公开授权声明。请勿把仓库根目录当作网站目录。

## 不用模型也能测试

使用 Python 3.13、Pillow 和 Node.js 22。服务端依赖记录在 tools/contribution39/community/requirements.txt。以下测试使用临时 SQLite 和虚构用户，不启动真实数据库或邮件。

```sh
python3.13 -B tools/deploy39/check_source.py
python3.13 -B tools/contribution39/community/intake_drill.py
python3.13 -B tools/contribution39/community/honors_test.py
python3.13 -B tools/contribution39/community/rank_link_test.py
```

## 本机授权重建

模型包、嵌入式图版、纹理、研究输入、历史报告、用户记录与密钥都不在仓库内。完整重建需要另行持有与 inputs.json 摘要一致的本机输入。请在干净副本中运行。先校验输入，再以固定兼容版本构建。使用 ImageMagick 7 的 magick 命令生成小图。

```sh
python3.13 -B tools/deploy39/restore.py "$LOCAL_INPUT_ROOT"
npm install --ignore-scripts --no-audit --no-fund
npm run build
node tools/handoff39.mjs
```

已核验的兼容环境为 macOS ARM64、Node.js 22、Three.js 0.164.1、esbuild 0.28.1。离线环境可在临时目录中使用 tools/compat39 的锁文件和对应三份本地归档执行 npm ci --offline --ignore-scripts，再将该临时目录的 node_modules 用于构建。没有本机输入也可以直接校验独立交付的候选 ZIP。版本库只接受 source-files.txt 列出的文本文件。提交前运行 check_source.py 并复核差异。

## 受限部署

详见 [部署说明](tools/deploy39/DEPLOY.md)。[收件与审核](tools/contribution39/community/README.md) 默认只在本机运行。不要将资料目录、配置、数据库、邮件凭据、实拍原图、测试输出放入站点或版本库。展示范围、真机、正式数据库以及邮件服务需另行验收。
