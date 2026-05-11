# Order_Management_System

## 一、警告（请先看）
- 严禁修改 `RestaurantSystem/module1_DishManagement_WJH` 与 `RestaurantSystem/module2_TableAllocation_YZH` 的任何代码。
- 严禁改动 `node_modules`（你消息里写的是 `mode_modules`，这里按 `node_modules` 执行）。
- 每位同学只在自己的模块目录下开发，例如：
  - `RestaurantSystem/module3_Reservation`
  - `RestaurantSystem/module4_Ordering`
  - `RestaurantSystem/module5_Checkout`
- 如果你写了前端页面，默认不会自动生效；你需要在 `RestaurantSystem/server.js` 中按规范挂载静态资源和路由。

## 二、如何改 server.js（只改你自己的部分）
- 只在“你负责的模块”相关区域新增内容，不要重构已有结构，不要改别人模块的挂载路径。
- 静态资源挂载示例（假设你做 M3）：

```js
app.use(
  "/module3_Reservation",
  express.static(path.join(__dirname, "module3_Reservation"))
);
```

- 路由挂载示例（假设你做 M3）：

```js
const routerM3 = require("./module3_Reservation/router");
app.use("/api/v1/alpha-process", routerM3);
```

- 首页导航逻辑修改原则：
  - 只把你自己模块的 `live` 状态改为可进入。
  - 只改你自己模块跳转链接。
  - 不删除、不重命名已有模块入口。

## 三、GitHub 拉取与提交步骤
- 首次拉取：

```bash
git clone https://github.com/jiaweisi666/Order_Management_System.git
cd Order_Management_System
cd RestaurantSystem
npm install --registry=https://registry.npmmirror.com
node server.js
```

- 日常提交（每次开发后）：

```bash
cd Order_Management_System
git add .
git commit -m "feat: 你的修改说明"
git push origin main
```

- 开发前先同步远端：

```bash
git pull origin main
```

- 冲突处理原则：
  - 优先保留 `module1_DishManagement_WJH`、`module2_TableAllocation_YZH` 现有实现。
  - 仅处理你自己模块目录内的冲突。
