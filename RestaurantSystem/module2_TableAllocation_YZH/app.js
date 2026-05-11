(() => {
  const stage = document.getElementById("table-workspace");
  const apiRoot = "/api/table-grid/units";
  let clockNode = null;

  const stateBox = {
    tables: [],
    tone: "",
    message: ""
  };

  function spark(tag, className, text) {
    const node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (typeof text === "string") {
      node.textContent = text;
    }
    return node;
  }

  function tell(tone, message) {
    stateBox.tone = tone;
    stateBox.message = message;
    render();
  }

  function navigateTo(target) {
    window.location.href = target;
  }

  function getTimeText() {
    return new Date().toLocaleString("zh-CN", {
      hour12: false
    });
  }

  function bindClock() {
    if (clockNode) {
      clockNode.textContent = getTimeText();
    }
  }

  function resolveStateMeta(unit) {
    const state = unit.state || "idle";

    if (state === "busy") {
      return {
        state,
        label: unit.stateLabel || "占用",
        action: "回台"
      };
    }

    if (state === "reserved") {
      return {
        state,
        label: unit.stateLabel || "预订",
        action: "已预订"
      };
    }

    return {
      state: "idle",
      label: unit.stateLabel || "空闲",
      action: "开台"
    };
  }

  function groupByZone(list) {
    return list.reduce((bucket, item) => {
      const zone = item.zone || "未分区";
      if (!bucket[zone]) {
        bucket[zone] = [];
      }
      bucket[zone].push(item);
      return bucket;
    }, {});
  }

  function digestStats() {
    const idle = stateBox.tables.filter((item) => item.state === "idle").length;
    const busy = stateBox.tables.filter((item) => item.state === "busy").length;
    const reserved = stateBox.tables.filter((item) => item.state === "reserved").length;
    const capacity = stateBox.tables.reduce((sum, item) => sum + Number(item.capacity || 0), 0);

    return [
      { label: "餐台总数", value: stateBox.tables.length, icon: "▦", trend: "↗ 3.9%", foot: "本日平面资源已同步" },
      { label: "空闲餐台", value: idle, icon: "◌", trend: "↗ 7.2%", foot: "可即时承接新客流" },
      { label: "占用餐台", value: busy, icon: "◉", trend: "↗ 5.4%", foot: "当前高峰负载平稳" },
      { label: "预订餐台", value: reserved, icon: "△", trend: "↗ 1.8%", foot: "预留状态可扩展接入" },
      { label: "总容纳人数", value: capacity, icon: "⌂", trend: "↗ 6.7%", foot: "座位容量处于健康区间" }
    ];
  }

  async function syncTables() {
    tell("", "正在拉取餐台数据...");

    try {
      const response = await fetch(apiRoot);
      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        throw new Error(payload.message || "餐台数据加载失败");
      }

      stateBox.tables = payload.items || [];
      tell("success", "餐台状态已同步");
    } catch (error) {
      tell("error", error.message);
    }
  }

  async function flipTable(tableId) {
    try {
      const response = await fetch(apiRoot + "/" + tableId + "/flip", {
        method: "PATCH"
      });
      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        throw new Error(payload.message || "状态切换失败");
      }

      stateBox.tables = payload.items || [];
      tell("success", payload.message || "操作成功");
    } catch (error) {
      tell("error", error.message);
    }
  }

  function createMenuItem(item) {
    const button = spark("button", "menu-item" + (item.active ? " active" : ""));
    button.type = "button";
    button.append(spark("span", "menu-label", item.label));
    button.addEventListener("click", () => {
      if (item.route) {
        navigateTo(item.route);
      }
    });
    return button;
  }

  function createSidebar() {
    const sidebar = spark("aside", "admin-sidebar");

    const brand = spark("div", "brand-block");
    brand.append(
      spark("div", "brand-mark", "RS"),
      spark("h1", "brand-title", "RestaurantSystem"),
      spark("p", "brand-subtitle", "Enterprise Dispatch Console for Table Allocation and Floor Operations.")
    );

    const menu = spark("div", "menu-group");
    menu.append(spark("p", "menu-title", "功能导航"));
    [
      { label: "菜品管理", route: "/module1_DishManagement_WJH/index.html" },
      { label: "餐台分派", route: "/module2_TableAllocation_YZH/index.html", active: true },
      { label: "模块接入 A", route: "/?module=module3" },
      { label: "模块接入 B", route: "/?module=module4" },
      { label: "模块接入 C", route: "/?module=module5" }
    ].forEach((item) => {
      menu.append(createMenuItem(item));
    });

    const foot = spark("div", "sidebar-foot");
    foot.append(
      spark("strong", "", "严子涵完成！"),
      spark("span", "", "餐台分派模块的平面图调度、状态切换与可视化交互均已完成交付。")
    );

    sidebar.append(brand, menu, spark("div"), foot);
    return sidebar;
  }

  function createHeader() {
    const header = spark("header", "admin-header");
    const breadcrumbs = spark("div", "header-breadcrumbs");
    const crumbStack = spark("div", "crumb-stack");
    crumbStack.append(
      spark("span", "crumb-path", "Dashboard / Module 02 / Table Allocation"),
      spark("h2", "crumb-title", "餐台分派")
    );
    breadcrumbs.append(crumbStack);

    const meta = spark("div", "header-meta");
    clockNode = spark("div", "meta-clock", getTimeText());
    const user = spark("div", "user-chip");
    const avatar = spark("div", "user-avatar", "AD");
    const copy = spark("div", "user-copy");
    copy.append(
      spark("strong", "", "欢迎回来，Admin"),
      spark("span", "", "系统管理员 · 场地调度中心")
    );
    user.append(avatar, copy);
    meta.append(clockNode, user);

    header.append(breadcrumbs, meta);
    return header;
  }

  function buildSeatRing(capacity) {
    const ring = spark("div", "seat-ring");
    const dotCount = Math.max(2, Math.min(Number(capacity || 0), 6));
    for (let index = 0; index < dotCount; index += 1) {
      ring.append(spark("i", "seat-dot"));
    }
    return ring;
  }

  function render() {
    stage.innerHTML = "";
    clockNode = null;

    const shell = spark("div", "admin-shell");
    const sidebar = createSidebar();
    const main = spark("div", "admin-main");
    const header = createHeader();
    const content = spark("main", "content-shell");

    const hero = spark("section", "hero-panel");
    const heroCopy = spark("div", "hero-copy");
    heroCopy.append(
      spark("h2", "", "餐台分派中控台"),
      spark(
        "p",
        "",
        "将餐桌资源重构为企业级 Floor Plan 视图，保留现有状态切换接口与本地 JSON 持久化机制。"
      )
    );
    const heroActions = spark("div", "hero-actions");
    const homeButton = spark("button", "ghost-btn", "返回主控中心");
    homeButton.type = "button";
    homeButton.addEventListener("click", () => {
      navigateTo("/");
    });
    const syncButton = spark("button", "primary-btn", "刷新状态");
    syncButton.type = "button";
    syncButton.addEventListener("click", syncTables);
    heroActions.append(homeButton, syncButton);
    hero.append(heroCopy, heroActions);

    const statsGrid = spark("section", "stats-grid");
    digestStats().forEach((item) => {
      const card = spark("article", "panel metric-card");
      const top = spark("div", "metric-top");
      top.append(spark("span", "metric-label", item.label), spark("span", "metric-icon", item.icon));
      const value = spark("div", "metric-value", String(item.value));
      const bottom = spark("div", "metric-bottom");
      bottom.append(spark("span", "metric-trend", item.trend), spark("span", "metric-foot", item.foot));
      card.append(top, value, bottom);
      statsGrid.append(card);
    });

    const overview = spark("section", "overview-grid");

    const sideStack = spark("div", "side-stack");
    const infoCard = spark("div", "panel info-card");
    infoCard.append(
      spark("h4", "", "运行概览"),
      spark("p", "", "左侧聚焦分区状态，右侧是可操作的餐台平面图，开台与回台动作仍通过既有接口完成。")
    );

    const zoneList = spark("div", "zone-list");
    Object.entries(groupByZone(stateBox.tables)).forEach(([zone, list]) => {
      const zoneItem = spark("div", "zone-item");
      zoneItem.append(
        spark("strong", "", zone),
        spark("span", "", list.length + " 个餐台")
      );
      zoneList.append(zoneItem);
    });
    infoCard.append(zoneList);

    const noticeCard = spark("div", "panel notice-card");
    noticeCard.append(
      spark("h4", "", "系统消息"),
      spark("p", "", "餐台状态切换会实时同步回本地数据库，确保课堂演示过程稳定可复现。")
    );
    const notice = spark("div", "notice-box", stateBox.message);
    notice.dataset.tone = stateBox.tone;
    noticeCard.append(notice);
    sideStack.append(infoCard, noticeCard);

    const floorPanel = spark("div", "panel floor-panel");
    const panelHead = spark("div", "panel-head");
    const panelHeadline = spark("div", "panel-headline");
    panelHeadline.append(
      spark("h3", "", "餐台平面图"),
      spark("p", "", "薄荷绿表示空闲，珊瑚红表示占用，琥珀黄为预订预留视觉状态。")
    );

    const legend = spark("div", "legend-row");
    [
      { mode: "idle", text: "空闲" },
      { mode: "busy", text: "占用" },
      { mode: "reserved", text: "预订" }
    ].forEach((item) => {
      const chip = spark("span", "legend-chip");
      const dot = spark("i", "legend-dot");
      dot.dataset.mode = item.mode;
      chip.append(dot, document.createTextNode(item.text));
      legend.append(chip);
    });
    panelHead.append(panelHeadline, legend);
    floorPanel.append(panelHead);

    const floorPlan = spark("div", "floor-plan");
    const grouped = groupByZone(stateBox.tables);

    if (!stateBox.tables.length) {
      floorPlan.append(spark("div", "empty-card", "当前没有可展示的餐台数据"));
    } else {
      Object.entries(grouped).forEach(([zone, list]) => {
        const zonePanel = spark("section", "zone-panel");
        const zoneHead = spark("div", "zone-head");
        zoneHead.append(
          spark("strong", "", zone),
          spark("span", "", "共 " + list.length + " 台")
        );

        const zoneFloor = spark("div", "zone-floor");
        list.forEach((unit) => {
          const meta = resolveStateMeta(unit);
          const node = spark("article", "table-node");
          node.dataset.mode = meta.state;

          const head = spark("div", "table-head");
          const title = spark("h4", "", unit.label);
          const state = spark("span", "state-pill", meta.label);
          state.dataset.mode = meta.state;
          head.append(title, state);

          const tableStage = spark("div", "table-stage");
          const shape = spark(
            "div",
            "table-shape " + (Number(unit.capacity || 0) <= 4 ? "round" : "square"),
            unit.label
          );
          shape.dataset.mode = meta.state;
          shape.append(buildSeatRing(unit.capacity));
          tableStage.append(shape);

          const info = spark("div", "table-meta");
          info.append(
            spark("p", "", "容量 " + unit.capacity + " 人"),
            spark("p", "", "编号 " + unit.id.slice(-4))
          );

          const foot = spark("div", "table-foot");
          const zoneCopy = spark("p", "", unit.zone);
          zoneCopy.style.margin = "0";
          zoneCopy.style.color = "#64748b";
          zoneCopy.style.fontSize = "13px";

          const button = spark("button", "toggle-btn", meta.action);
          button.type = "button";
          button.dataset.mode = meta.state;
          if (meta.state === "reserved") {
            button.disabled = true;
          } else {
            button.addEventListener("click", () => flipTable(unit.id));
          }

          foot.append(zoneCopy, button);
          node.append(head, tableStage, info, foot);
          zoneFloor.append(node);
        });

        zonePanel.append(zoneHead, zoneFloor);
        floorPlan.append(zonePanel);
      });
    }

    floorPanel.append(floorPlan);
    overview.append(sideStack, floorPanel);

    content.append(hero, statsGrid, overview);
    main.append(header, content);
    shell.append(sidebar, main);
    stage.append(shell);
    bindClock();
  }

  render();
  syncTables();
  setInterval(bindClock, 1000);
})();
