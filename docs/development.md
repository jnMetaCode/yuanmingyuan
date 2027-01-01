# 本地测试与构建 · Local development

[项目首页](../README.md) · [English](../README.en.md) · [在线漫游](https://ymy.aiolaola.com/)

## 先跑不依赖模型的测试

以下命令在 macOS 或 Linux 终端运行。需要 Git、Python 3.13、Pillow 和 Node.js 22。测试使用虚构身份和临时 SQLite，邮件使用模拟传输。

These checks use synthetic users and temporary SQLite databases. They require no model files, external database, mail credentials or live submissions. Run the commands from a terminal with Git, Python 3.13 and Node.js 22.

```sh
git clone https://github.com/jnMetaCode/yuanmingyuan.git
cd yuanmingyuan
python3.13 -m venv .venv
. .venv/bin/activate
python -m pip install -r tools/contribution39/community/requirements.txt
python -B tools/deploy39/check_source.py
python -B tools/contribution39/community/intake_drill.py
python -B tools/contribution39/community/honors_test.py
python -B tools/contribution39/community/rank_link_test.py
```

四个脚本依次检查 Git 暂存内容、模拟收件流程、贡献榜和署名关联。每个脚本应输出 `PASS`。提交前先检查 `git diff --cached` 再运行第一项。允许提交的路径见 [source-files.txt](../source-files.txt)。图集仅允许逐张核对过摘要的官网截图。

## 完整构建需要另备输入

The complete 3D build requires the authorized local inputs listed in [inputs.json](../inputs.json). Set `LOCAL_INPUT_ROOT` to the directory containing those files at the listed relative paths. If you do not have them, use the [web tour](https://ymy.aiolaola.com/?lang=en).

使用干净副本，安装 ImageMagick 7 并确认能运行 `magick`。把环境变量 `LOCAL_INPUT_ROOT` 设为已获授权的本地输入目录。恢复脚本检查文件摘要，不会联网下载模型。以下命令在仓库根目录运行。

```sh
python3.13 -B tools/deploy39/restore.py "${LOCAL_INPUT_ROOT:?Set LOCAL_INPUT_ROOT first}"
npm install --ignore-scripts --no-audit --no-fund
npm run build
node tools/handoff39.mjs
```

项目依赖固定为 Three.js 0.164.1 与 esbuild 0.28.1。macOS ARM64 离线构建可在独立临时目录使用 [兼容锁文件](../tools/compat39/package-lock.json) 及其中指向的三份本地归档，运行 `npm ci --offline --ignore-scripts`。将该目录的 `node_modules` 用于构建。

[部署说明](../tools/deploy39/DEPLOY.md)和[共研服务](../tools/contribution39/community/README.md)介绍独立环境的配置。请将版本库、配置、原始资料、数据库和测试输出留在站点目录之外。
