const express = require("express");
const path = require("node:path");

const dishRouter = require("./module1_DishManagement_WJH/router");
const tableRouter = require("./module2_TableAllocation_YZH/router");
const opaqueRouterA = require("./module3_Reservation/router");
const opaqueRouterB = require("./module4_Ordering/router");
const opaqueRouterC = require("./module5_Checkout/router");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.use(
  "/module1_DishManagement_WJH",
  express.static(path.join(__dirname, "module1_DishManagement_WJH"))
);
app.use(
  "/module2_TableAllocation_YZH",
  express.static(path.join(__dirname, "module2_TableAllocation_YZH"))
);

app.use("/api/dish-lab", dishRouter);
app.use("/api/table-grid", tableRouter);
app.use("/api/v1/alpha-process", opaqueRouterA);
app.use("/api/v1/omega-node", opaqueRouterB);
app.use("/api/v1/vector-shell", opaqueRouterC);

app.get("/", (_req, res) => {
  res.type("html").send(`<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>订餐管理系统导航中心</title>
    <style>
      :root {
        --bg-page: #f8fafc;
        --bg-sidebar: #0f172a;
        --bg-header: #ffffff;
        --bg-panel: #ffffff;
        --text-main: #0f172a;
        --text-subtle: #64748b;
        --text-light: #cbd5e1;
        --border-soft: #e2e8f0;
        --primary: #2563eb;
        --panel-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
      }
      * { box-sizing: border-box; }
      html, body {
        margin: 0;
        min-height: 100%;
      }
      body {
        min-height: 100vh;
        font-family: "Segoe UI", "Microsoft YaHei", sans-serif;
        background: var(--bg-page);
        color: var(--text-main);
      }
      button {
        font: inherit;
        cursor: pointer;
      }
      #nav-root {
        min-height: 100vh;
      }
      .hub-shell {
        min-height: 100vh;
        display: grid;
        grid-template-columns: 248px minmax(0, 1fr);
      }
      .hub-sidebar {
        background:
          radial-gradient(circle at top left, rgba(37, 99, 235, 0.22), transparent 28%),
          linear-gradient(180deg, #0f172a 0%, #111827 100%);
        color: var(--text-light);
        padding: 22px 16px;
        display: grid;
        grid-template-rows: auto auto 1fr auto;
        gap: 20px;
      }
      .brand-block {
        display: grid;
        gap: 10px;
        padding: 8px 10px 18px;
        border-bottom: 1px solid rgba(148, 163, 184, 0.14);
      }
      .brand-mark {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        display: grid;
        place-items: center;
        color: #eff6ff;
        font-weight: 800;
        background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
        box-shadow: 0 10px 24px rgba(37, 99, 235, 0.35);
      }
      .brand-title {
        margin: 0;
        font-size: 18px;
        color: #f8fafc;
      }
      .brand-subtitle {
        margin: 0;
        font-size: 12px;
        color: #94a3b8;
        line-height: 1.7;
      }
      .menu-group {
        display: grid;
        gap: 8px;
      }
      .menu-title {
        margin: 0;
        padding: 0 10px;
        font-size: 12px;
        color: #64748b;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }
      .menu-item {
        position: relative;
        display: flex;
        align-items: center;
        gap: 0;
        padding: 13px 14px;
        border-radius: 12px;
        color: #cbd5e1;
        background: transparent;
        border: none;
        transition: all 0.22s ease;
      }
      .menu-item::before {
        content: "";
        position: absolute;
        left: -6px;
        top: 10px;
        bottom: 10px;
        width: 3px;
        border-radius: 999px;
        background: transparent;
      }
      .menu-item:hover {
        background: rgba(148, 163, 184, 0.08);
        color: #ffffff;
      }
      .menu-item.active {
        background: linear-gradient(90deg, rgba(37, 99, 235, 0.18), rgba(79, 70, 229, 0.12));
        color: #ffffff;
        box-shadow: inset 0 0 0 1px rgba(96, 165, 250, 0.12), 0 0 18px rgba(37, 99, 235, 0.12);
      }
      .menu-item.active::before {
        background: linear-gradient(180deg, #60a5fa 0%, #818cf8 100%);
      }
      .menu-label {
        display: block;
        width: 100%;
        font-weight: 600;
      }
      .sidebar-foot {
        padding: 14px;
        border-radius: 14px;
        background: rgba(15, 23, 42, 0.45);
        border: 1px solid rgba(148, 163, 184, 0.12);
      }
      .sidebar-foot strong,
      .sidebar-foot span {
        display: block;
      }
      .sidebar-foot strong {
        margin-bottom: 6px;
        color: #e2e8f0;
      }
      .sidebar-foot span {
        color: #94a3b8;
        font-size: 12px;
        line-height: 1.7;
      }
      .hub-main {
        min-width: 0;
        display: grid;
        grid-template-rows: auto 1fr;
      }
      .hub-header {
        height: 76px;
        background: var(--bg-header);
        border-bottom: 1px solid rgba(226, 232, 240, 0.9);
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        padding: 0 28px;
      }
      .header-breadcrumbs,
      .header-meta {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .crumb-stack {
        display: grid;
        gap: 2px;
      }
      .crumb-path {
        color: var(--text-subtle);
        font-size: 13px;
      }
      .crumb-title {
        margin: 0;
        font-size: 22px;
      }
      .meta-clock {
        padding: 10px 14px;
        border-radius: 999px;
        background: #f1f5f9;
        color: #334155;
        font-size: 13px;
        white-space: nowrap;
      }
      .user-chip {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px 8px 8px;
        border-radius: 999px;
        background: #f1f5f9;
      }
      .user-avatar {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: #ffffff;
        background: linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%);
        font-weight: 700;
      }
      .user-copy {
        display: grid;
        gap: 2px;
      }
      .user-copy strong {
        font-size: 13px;
      }
      .user-copy span {
        font-size: 12px;
        color: var(--text-subtle);
      }
      .content-shell {
        padding: 24px 28px 28px;
        display: grid;
        gap: 18px;
      }
      .panel {
        background: var(--bg-panel);
        border: 1px solid var(--border-soft);
        border-radius: 8px;
        box-shadow: var(--panel-shadow);
      }
      .hero-panel {
        padding: 24px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
      }
      .hero-copy {
        display: grid;
        gap: 8px;
      }
      .hero-copy h2,
      .hero-copy p {
        margin: 0;
      }
      .hero-copy p {
        color: var(--text-subtle);
        line-height: 1.7;
      }
      .hero-actions,
      .module-grid,
      .kpi-grid {
        display: grid;
        gap: 16px;
      }
      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }
      .ghost-btn,
      .primary-btn,
      .module-action {
        border: none;
        border-radius: 6px;
        transition: all 0.2s ease;
      }
      .ghost-btn,
      .primary-btn {
        padding: 10px 14px;
        font-weight: 600;
      }
      .ghost-btn {
        background: #eff6ff;
        color: #1d4ed8;
      }
      .primary-btn {
        background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
        color: #ffffff;
        box-shadow: 0 10px 20px rgba(37, 99, 235, 0.24);
      }
      .kpi-grid {
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      }
      .kpi-card {
        position: relative;
        overflow: hidden;
        padding: 18px;
      }
      .kpi-card::after {
        content: "";
        position: absolute;
        right: -18px;
        top: -18px;
        width: 92px;
        height: 92px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(37, 99, 235, 0.14) 0%, transparent 70%);
      }
      .kpi-top,
      .kpi-bottom {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
      }
      .kpi-label {
        color: var(--text-subtle);
        font-size: 13px;
      }
      .kpi-value {
        margin: 10px 0 12px;
        font-size: 30px;
        font-weight: 800;
      }
      .kpi-icon {
        width: 38px;
        height: 38px;
        border-radius: 12px;
        display: grid;
        place-items: center;
        color: var(--primary);
        background: rgba(37, 99, 235, 0.12);
      }
      .kpi-trend {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 8px;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.1);
        color: #047857;
        font-size: 12px;
        font-weight: 700;
      }
      .kpi-foot {
        color: var(--text-subtle);
        font-size: 12px;
      }
      .module-grid {
        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      }
      .module-card {
        padding: 20px;
        display: grid;
        gap: 14px;
      }
      .module-top,
      .module-bottom {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
      }
      .module-token {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        display: grid;
        place-items: center;
        font-weight: 800;
        color: #ffffff;
        background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
      }
      .module-owner {
        padding: 6px 10px;
        border-radius: 999px;
        background: #f1f5f9;
        color: #475569;
        font-size: 12px;
        font-weight: 700;
      }
      .module-copy h3,
      .module-copy p {
        margin: 0;
      }
      .module-copy p {
        margin-top: 8px;
        color: var(--text-subtle);
        line-height: 1.7;
      }
      .module-action {
        padding: 0;
        background: transparent;
        color: #2563eb;
        font-weight: 700;
      }
      .module-action.pending {
        color: #64748b;
      }
      .construction-shell {
        min-height: 520px;
        display: grid;
        place-items: center;
        padding: 32px;
      }
      .construction-card {
        max-width: 820px;
        width: 100%;
        text-align: center;
        display: grid;
        gap: 18px;
        padding: 34px 24px;
      }
      .construction-card h3,
      .construction-card p {
        margin: 0;
      }
      .construction-card p {
        color: var(--text-subtle);
        line-height: 1.8;
      }
      .svg-wrap {
        display: grid;
        place-items: center;
      }
      .construction-meta {
        display: inline-flex;
        justify-content: center;
        align-items: center;
        gap: 8px;
        padding: 8px 14px;
        border-radius: 999px;
        background: #eff6ff;
        color: #1d4ed8;
        font-size: 13px;
        font-weight: 700;
        margin: 0 auto;
      }
      @media (max-width: 1080px) {
        .hub-shell {
          grid-template-columns: 84px minmax(0, 1fr);
        }
        .brand-title,
        .brand-subtitle,
        .menu-title,
        .menu-item span:last-child,
        .sidebar-foot {
          display: none;
        }
        .brand-block {
          justify-items: center;
        }
        .menu-item {
          justify-content: center;
          padding: 13px 10px;
        }
      }
      @media (max-width: 900px) {
        .hub-shell {
          grid-template-columns: 1fr;
        }
        .hub-sidebar {
          display: none;
        }
        .hub-header {
          height: auto;
          padding: 16px;
          flex-wrap: wrap;
        }
        .content-shell {
          padding: 16px;
        }
        .hero-panel {
          flex-direction: column;
          align-items: flex-start;
        }
      }
    </style>
  </head>
  <body>
    <div id="nav-root"></div>
    <script>
      (() => {
        const dock = document.getElementById("nav-root");
        const svgNs = "http://www.w3.org/2000/svg";
        let clockNode = null;

        const modules = [
          { key: "overview", title: "系统总览", owner: "CORE", icon: "⌂", live: true },
          { key: "module1", title: "菜品管理", owner: "WJH", route: "/module1_DishManagement_WJH/index.html", live: true, desc: "菜品主数据、上下架与库存维护。" },
          { key: "module2", title: "餐台分派", owner: "YZH", route: "/module2_TableAllocation_YZH/index.html", live: true, desc: "餐台状态调度与平面图管理。" },
          { key: "module3", title: "模块入口 A", owner: "A", live: false, desc: "由其他工程师接入业务链路。" },
          { key: "module4", title: "模块入口 B", owner: "B", live: false, desc: "由其他工程师接入业务链路。" },
          { key: "module5", title: "模块入口 C", owner: "C", live: false, desc: "由其他工程师接入业务链路。" }
        ];

        const state = {
          selectedKey: new URLSearchParams(window.location.search).get("module") || "overview"
        };

        function node(tag, className, text) {
          const element = document.createElement(tag);
          if (className) {
            element.className = className;
          }
          if (typeof text === "string") {
            element.textContent = text;
          }
          return element;
        }

        function svgNode(tag, attrs) {
          const element = document.createElementNS(svgNs, tag);
          Object.keys(attrs).forEach((key) => {
            element.setAttribute(key, attrs[key]);
          });
          return element;
        }

        function nowText() {
          return new Date().toLocaleString("zh-CN", { hour12: false });
        }

        function syncClock() {
          if (clockNode) {
            clockNode.textContent = nowText();
          }
        }

        function getSelectedModule() {
          return modules.find((item) => item.key === state.selectedKey) || modules[0];
        }

        function openModule(item) {
          if (item.route) {
            window.location.href = item.route;
            return;
          }
          state.selectedKey = item.key;
          const nextUrl = item.key === "overview" ? "/" : "/?module=" + item.key;
          window.history.replaceState({}, "", nextUrl);
          render();
        }

        function createSidebar() {
          const aside = node("aside", "hub-sidebar");

          const brand = node("div", "brand-block");
          brand.append(
            node("div", "brand-mark", "RS"),
            node("h1", "brand-title", "RestaurantSystem"),
            node("p", "brand-subtitle", "Enterprise gateway for modular restaurant operations and local JSON driven demos.")
          );

          const menu = node("div", "menu-group");
          menu.append(node("p", "menu-title", "模块导航"));
          modules.forEach((item) => {
            const button = node("button", "menu-item" + (state.selectedKey === item.key ? " active" : ""));
            button.type = "button";
            button.append(node("span", "menu-label", item.title));
            button.addEventListener("click", () => openModule(item));
            menu.append(button);
          });

          const foot = node("div", "sidebar-foot");
          foot.append(
            node("strong", "", "Gateway Status"),
            node("span", "", "菜品管理与餐台分派已接入核心控制台，其余模块保留独立网关接入位。")
          );

          aside.append(brand, menu, node("div"), foot);
          return aside;
        }

        function createHeader(selected) {
          const header = node("header", "hub-header");
          const breadcrumbs = node("div", "header-breadcrumbs");
          const crumbStack = node("div", "crumb-stack");
          crumbStack.append(
            node("span", "crumb-path", "Dashboard / Navigation Hub / " + selected.title),
            node("h2", "crumb-title", selected.title)
          );
          breadcrumbs.append(crumbStack);

          const meta = node("div", "header-meta");
          clockNode = node("div", "meta-clock", nowText());

          const user = node("div", "user-chip");
          const avatar = node("div", "user-avatar", "AD");
          const copy = node("div", "user-copy");
          copy.append(
            node("strong", "", "欢迎回来，Admin"),
            node("span", "", "系统管理员 · 主控网关中心")
          );
          user.append(avatar, copy);
          meta.append(clockNode, user);

          header.append(breadcrumbs, meta);
          return header;
        }

        function createHero() {
          const hero = node("section", "panel hero-panel");
          const copy = node("div", "hero-copy");
          copy.append(
            node("h2", "", "订餐管理系统主控中心"),
            node("p", "", "统一承载 5 个协作模块的导航、状态可视化与演示入口，整体保持轻量部署与企业级后台视觉风格。")
          );
          const actions = node("div", "hero-actions");
          const m1 = node("button", "ghost-btn", "进入菜品管理");
          m1.type = "button";
          m1.addEventListener("click", () => openModule(modules[1]));
          const m2 = node("button", "primary-btn", "进入餐台分派");
          m2.type = "button";
          m2.addEventListener("click", () => openModule(modules[2]));
          actions.append(m1, m2);
          hero.append(copy, actions);
          return hero;
        }

        function createKpis() {
          const grid = node("section", "kpi-grid");
          [
            { label: "模块总数", value: "5", icon: "▦", trend: "↗ 100%", foot: "全模块骨架已完成装配" },
            { label: "已接入模块", value: "2", icon: "◉", trend: "↗ 40%", foot: "两大核心模块可直接演示" },
            { label: "预留接口", value: "3", icon: "△", trend: "↗ 60%", foot: "队友模块保持网关占位" },
            { label: "部署形态", value: "JSON", icon: "◎", trend: "↗ Ready", foot: "无需额外数据库即可运行" }
          ].forEach((item) => {
            const card = node("article", "panel kpi-card");
            const top = node("div", "kpi-top");
            top.append(node("span", "kpi-label", item.label), node("span", "kpi-icon", item.icon));
            const value = node("div", "kpi-value", item.value);
            const bottom = node("div", "kpi-bottom");
            bottom.append(node("span", "kpi-trend", item.trend), node("span", "kpi-foot", item.foot));
            card.append(top, value, bottom);
            grid.append(card);
          });
          return grid;
        }

        function createModuleGrid() {
          const grid = node("section", "module-grid");
          modules.slice(1).forEach((item, index) => {
            const card = node("article", "panel module-card");
            const top = node("div", "module-top");
            top.append(node("span", "module-token", "0" + (index + 1)), node("span", "module-owner", "Owner · " + item.owner));

            const copy = node("div", "module-copy");
            copy.append(node("h3", "", item.title), node("p", "", item.live ? item.desc + " 当前前后端闭环已完成接入。" : item.desc + " 当前显示为建设中占位视图。"));

            const bottom = node("div", "module-bottom");
            const status = node("span", "module-owner", item.live ? "Ready" : "Pending");
            const action = node("button", "module-action" + (item.live ? "" : " pending"), item.live ? "进入模块" : "查看状态");
            action.type = "button";
            action.addEventListener("click", () => openModule(item));
            bottom.append(status, action);

            card.append(top, copy, bottom);
            grid.append(card);
          });
          return grid;
        }

        function createConstructionView(selected) {
          const wrap = node("section", "panel construction-shell");
          const card = node("div", "construction-card");
          const badge = node("div", "construction-meta", selected.title + " · Under Construction");
          const svgWrap = node("div", "svg-wrap");

          const svg = svgNode("svg", {
            width: "320",
            height: "220",
            viewBox: "0 0 320 220",
            fill: "none"
          });
          svg.append(
            svgNode("rect", { x: "40", y: "48", width: "240", height: "124", rx: "20", fill: "#eff6ff", stroke: "#bfdbfe" }),
            svgNode("rect", { x: "72", y: "78", width: "176", height: "12", rx: "6", fill: "#93c5fd" }),
            svgNode("rect", { x: "72", y: "102", width: "106", height: "12", rx: "6", fill: "#dbeafe" }),
            svgNode("rect", { x: "72", y: "126", width: "144", height: "12", rx: "6", fill: "#dbeafe" }),
            svgNode("circle", { cx: "256", cy: "66", r: "18", fill: "#2563eb", opacity: "0.18" }),
            svgNode("circle", { cx: "82", cy: "44", r: "10", fill: "#60a5fa", opacity: "0.4" }),
            svgNode("path", { d: "M244 132 L268 108 L286 126", stroke: "#2563eb", "stroke-width": "8", "stroke-linecap": "round", "stroke-linejoin": "round" }),
            svgNode("circle", { cx: "256", cy: "118", r: "36", stroke: "#2563eb", "stroke-width": "4", opacity: "0.18" }),
            svgNode("path", { d: "M104 184 H216", stroke: "#cbd5e1", "stroke-width": "6", "stroke-linecap": "round" })
          );
          svgWrap.append(svg);

          const title = node("h3", "", selected.title);
          const copy = node("p", "", "该模块正在由其他工程师接入核心网关，当前仅保留标准化入口与联调占位。待对方完成开发后，可直接按既定模块边界接入主系统。");
          const back = node("button", "primary-btn", "返回总览");
          back.type = "button";
          back.addEventListener("click", () => openModule(modules[0]));

          card.append(badge, svgWrap, title, copy, back);
          wrap.append(card);
          return wrap;
        }

        function renderContent(selected) {
          const content = node("main", "content-shell");
          if (selected.key === "overview") {
            content.append(createHero(), createKpis(), createModuleGrid());
            return content;
          }

          if (selected.live && selected.route) {
            const hero = node("section", "panel hero-panel");
            const copy = node("div", "hero-copy");
            copy.append(
              node("h2", "", selected.title),
              node("p", "", "该模块已完成接入，可通过下方按钮直接进入独立工作台。")
            );
            const actions = node("div", "hero-actions");
            const back = node("button", "ghost-btn", "返回总览");
            back.type = "button";
            back.addEventListener("click", () => openModule(modules[0]));
            const enter = node("button", "primary-btn", "进入模块");
            enter.type = "button";
            enter.addEventListener("click", () => openModule(selected));
            actions.append(back, enter);
            hero.append(copy, actions);
            content.append(hero, createKpis(), createModuleGrid());
            return content;
          }

          content.append(createConstructionView(selected));
          return content;
        }

        function render() {
          dock.innerHTML = "";
          clockNode = null;

          const selected = getSelectedModule();
          const shell = node("div", "hub-shell");
          const main = node("div", "hub-main");

          shell.append(createSidebar());
          main.append(createHeader(selected), renderContent(selected));
          shell.append(main);
          dock.append(shell);
          syncClock();
        }

        render();
        setInterval(syncClock, 1000);
      })();
    </script>
  </body>
</html>`);
});

app.use((req, res) => {
  res.status(404).json({
    ok: false,
    message: "未找到对应资源",
    trace: req.originalUrl
  });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    ok: false,
    message: error.message || "服务器内部异常"
  });
});

app.listen(port, () => {
  console.log("RestaurantSystem is running at http://localhost:" + port);
});
