# StockHelper - 自选股助手

自选股助手，实时查看您关注的股票行情，助您快速掌握涨跌盈亏。

在浏览器扩展的小窗口中即可查看股票价格、收益和走势，无需频繁切换到手机或股票软件，方便上班期间快速查看行情。

> 本项目基于开源项目 [funds（自选基金助手）](https://github.com/x2rr/funds) Fork 改造，将基金数据层替换为股票数据层，感谢原作者 [LiuRabt](https://github.com/x2rr) 的开源贡献。

## 主要功能

### 自选股行情
- 支持 A 股和港股实时行情查看
- 搜索股票支持代码、名称、拼音首字母
- 实时显示股票价格、涨跌额、涨跌幅
- 输入持仓股数和成本价，自动计算日盈亏、持仓盈亏、收益率
- 底部汇总显示日盈亏总计和持仓盈亏总计
- 涨停/跌停股票高亮标记
- 点击股票名称查看分时走势图

### 打新助手
- 显示近期可申购的新股列表（申购代码、发行价、申购上限、板块）
- 显示近期可申购的可转债列表（申购代码、正股、评级、发行规模）
- 今日可申购的标记"今"标签高亮显示
- 新股/新债 Tab 切换
- 数据来自东方财富，覆盖主板、创业板、科创板、北交所

### 行情与工具
- 顶部展示自定义大盘指数（上证、沪深300、创业板指等）
- 角标实时提醒（单只股票/全部持仓/单个指数）
- 行情中心（大盘资金流向、行业板块涨跌）
- 标准/暗色双主题切换
- 按涨跌幅、盈亏等多维度排序，支持拖拽排序
- 配置信息导入导出
- 交易日/节假日智能判断，休市自动停止刷新
- 以独立窗口模式打开（右键扩展图标）

## 数据来源

所有行情数据来自[东方财富](https://www.eastmoney.com/)公开 API，无需认证，无服务器成本。

| 数据类型 | API 来源 |
|---|---|
| 股票实时行情 | push2.eastmoney.com |
| 股票搜索 | searchapi.eastmoney.com |
| 分时走势/K线 | push2his.eastmoney.com |
| 新股申购 | datacenter-web.eastmoney.com (RPTA_APP_IPOAPPLY) |
| 新债申购 | datacenter-web.eastmoney.com (RPT_BOND_CB_LIST) |
| 大盘指数 | push2.eastmoney.com |
| 节假日数据 | x2rr.github.io |

## 如何使用

### 安装

1. 下载本项目代码
2. 执行 `npm install` 安装依赖
3. 执行 `npm run build` 构建生产版本
4. 打开 Chrome，进入 `chrome://extensions/`
5. 开启右上角"开发者模式"
6. 点击"加载已解压的扩展程序"，选择项目的 `dist` 目录
7. 工具栏出现"自选股助手"图标，点击即可使用

### 基本操作

1. 点击扩展图标打开弹窗
2. 点击"编辑"按钮进入编辑模式
3. 在搜索框输入股票代码、名称或拼音搜索并添加
4. 输入持仓股数和成本价，自动计算盈亏
5. 点击"完成编辑"退出编辑模式
6. 点击股票名称可查看分时走势图
7. 点击"打新"按钮查看近期新股和新债申购信息
8. 在"设置"中可调整显示列、角标、主题等

## 技术栈

| 项目 | 技术 |
|---|---|
| 前端框架 | Vue 2.6 |
| UI 组件库 | Element UI 2.13（按需引入） |
| 图表库 | ECharts 4.9 |
| HTTP 请求 | Axios |
| 构建工具 | Webpack 4 |
| CSS 预处理 | SCSS (Dart Sass) |
| 扩展规范 | Chrome Manifest V3 |

## 项目结构

```
StockHelper/
├── src/
│   ├── manifest.json          # Chrome 扩展清单 (Manifest V3)
│   ├── background.js          # Service Worker（角标、定时轮询、交易日判断）
│   ├── popup/
│   │   ├── popup.html/js      # 弹窗入口
│   │   └── App.vue            # 主界面（股票列表、行情、盈亏计算）
│   ├── options/
│   │   ├── options.html/js    # 设置页入口
│   │   └── App.vue            # 设置页面
│   └── common/                # 公共组件
│       ├── ipoList.vue        # 打新助手（新股/新债申购列表）
│       ├── indDetail.vue      # 分时走势图（股票/指数通用）
│       ├── market.vue         # 行情中心
│       ├── marketLine.vue     # 大盘资金流向
│       ├── marketBar.vue      # 行业板块涨跌
│       ├── configBox.vue      # 配置导入导出
│       ├── reward.vue         # 赞赏
│       └── js/                # ECharts 主题
├── holiday.json               # 节假日数据
├── webpack.config.js          # 构建配置
└── package.json
```

## 开发调试

```bash
# 安装依赖
npm install

# 开发模式构建（带热重载）
npm run watch:dev

# 生产模式构建
npm run build

# 打包 zip
npm run build-zip
```

开发模式下会生成 `dist` 目录，在 Chrome 中加载该目录即可调试。

## 与原项目 (funds) 的主要差异

| 改造点 | funds（基金） | StockHelper（股票） |
|---|---|---|
| 数据 API | 天天基金 API | 东方财富股票行情 API |
| 搜索 API | 基金搜索 | 东方财富股票搜索（支持 A 股 + 港股） |
| 数据模型 | `{code, num, cost}` | `{code, market, num, cost}` |
| 收益计算 | (估算净值-昨日净值)×份额 | (现价-昨收)×股数 / (现价-成本)×股数 |
| 扩展规范 | Manifest V2 | Manifest V3 |
| SCSS 编译 | node-sass | Dart Sass 1.32 |
| 新增功能 | 无 | 打新助手（新股/新债申购） |

## 更新日志

### v1.1.0

- 新增打新助手功能（新股申购 + 新债申购列表）
- 今日可申购项高亮标记
- 显示板块标签（主板/创业板/科创板/北交所）
- 移除更新日志弹窗

### v1.0.0

- 基于 funds（自选基金助手）开源项目 Fork 改造为股票版本
- 支持 A 股和港股实时行情查看
- 支持持仓盈亏计算（日盈亏、持仓盈亏、收益率）
- 支持股票分时走势图查看
- 支持大盘指数行情展示
- 支持涨跌停股票高亮标记
- 升级至 Manifest V3
- 保留行情中心（大盘资金、行业板块）
- 保留暗色模式、排序、拖拽排序、独立窗口等功能

## 许可证

[GPL-3.0](LICENSE)

## 致谢

- [x2rr/funds](https://github.com/x2rr/funds) - 自选基金助手，本项目的基础
- [东方财富](https://www.eastmoney.com/) - 行情数据来源
- [Vue.js](https://vuejs.org/) / [Element UI](https://element.eleme.io/) / [ECharts](https://echarts.apache.org/)
