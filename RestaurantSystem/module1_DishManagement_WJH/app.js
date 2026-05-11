(() => {
  const portal = document.getElementById("dish-workspace");
  const apiRoot = "/api/dish-lab/items";
  let clockNode = null;

  const scene = {
    dishes: [],
    editingId: null,
    drawerOpen: false,
    isComposing: false,
    filterText: "",
    filterState: "全部",
    notice: { tone: "", text: "" },
    form: {
      name: "",
      category: "",
      price: "",
      stock: "",
      status: "上架",
      description: ""
    }
  };

  const fieldMeta = [
    { key: "name", label: "菜品名称", type: "text", placeholder: "例如：香煎鸡排饭" },
    { key: "category", label: "菜品分类", type: "text", placeholder: "例如：主食 / 饮品 / 小吃" },
    { key: "price", label: "单价", type: "number", placeholder: "输入价格", step: "0.01" },
    { key: "stock", label: "库存", type: "number", placeholder: "输入库存", step: "1" }
  ];

  function launch(tag, className, text) {
    const node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (typeof text === "string") {
      node.textContent = text;
    }
    return node;
  }

  function patchNotice(tone, text) {
    scene.notice = { tone, text };
    paint();
  }

  function openComposer() {
    scene.drawerOpen = true;
    paint();
  }

  function closeComposer() {
    scene.drawerOpen = false;
    resetForm();
    paint();
  }

  function resetForm() {
    scene.editingId = null;
    scene.form = {
      name: "",
      category: "",
      price: "",
      stock: "",
      status: "上架",
      description: ""
    };
  }

  function seedForm(record) {
    scene.editingId = record.id;
    scene.drawerOpen = true;
    scene.form = {
      name: record.name,
      category: record.category,
      price: String(record.price),
      stock: String(record.stock),
      status: record.status,
      description: record.description || ""
    };
    paint();
  }

  function resolveSummary() {
    const onlineCount = scene.dishes.filter((item) => item.status === "上架").length;
    const stockTotal = scene.dishes.reduce((sum, item) => sum + Number(item.stock || 0), 0);
    const lowStockCount = scene.dishes.filter((item) => Number(item.stock || 0) <= 10).length;

    return [
      { label: "菜品总数", value: scene.dishes.length, icon: "◫", trend: "↗ 12.4%", foot: "较昨日保持稳定增长" },
      { label: "上架数量", value: onlineCount, icon: "◎", trend: "↗ 8.1%", foot: "当前在线供应状态良好" },
      { label: "库存总量", value: stockTotal, icon: "▣", trend: "↗ 5.6%", foot: "仓储同步延迟低于阈值" },
      { label: "低库存预警", value: lowStockCount, icon: "▲", trend: "↘ 2.3%", foot: "建议优先补货处理" }
    ];
  }

  function resolveVisibleList() {
    return scene.dishes.filter((item) => {
      const matchedText =
        !scene.filterText ||
        item.name.includes(scene.filterText) ||
        item.category.includes(scene.filterText);
      const matchedState =
        scene.filterState === "全部" || item.status === scene.filterState;
      return matchedText && matchedState;
    });
  }

  async function pullDishes() {
    patchNotice("", "正在同步菜品数据...");

    try {
      const response = await fetch(apiRoot);
      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        throw new Error(payload.message || "菜品列表加载失败");
      }

      scene.dishes = payload.items || [];
      patchNotice("success", "数据同步完成");
    } catch (error) {
      patchNotice("error", error.message);
    }
  }

  async function shipForm(event) {
    event.preventDefault();

    try {
      const method = scene.editingId ? "PUT" : "POST";
      const target = scene.editingId ? apiRoot + "/" + scene.editingId : apiRoot;

      const response = await fetch(target, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...scene.form,
          price: Number(scene.form.price),
          stock: Number(scene.form.stock)
        })
      });

      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        throw new Error(payload.message || "提交失败");
      }

      scene.dishes = payload.items || [];
      resetForm();
      scene.drawerOpen = false;
      patchNotice("success", payload.message || "操作成功");
    } catch (error) {
      patchNotice("error", error.message);
    }
  }

  async function eraseDish(dishId) {
    const confirmed = window.confirm("确认删除该菜品吗？");
    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(apiRoot + "/" + dishId, {
        method: "DELETE"
      });
      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        throw new Error(payload.message || "删除失败");
      }

      scene.dishes = payload.items || [];
      if (scene.editingId === dishId) {
        resetForm();
      }
      patchNotice("success", payload.message || "删除成功");
    } catch (error) {
      patchNotice("error", error.message);
    }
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
    if (!clockNode) {
      return;
    }
    clockNode.textContent = getTimeText();
  }

  function createMenuItem(item) {
    const link = launch("button", "menu-item" + (item.active ? " active" : ""));
    link.type = "button";
    link.append(launch("span", "menu-label", item.label));
    link.addEventListener("click", () => {
      if (item.route) {
        navigateTo(item.route);
      }
    });
    return link;
  }

  function createSidebar() {
    const sidebar = launch("aside", "admin-sidebar");

    const brandBlock = launch("div", "brand-block");
    brandBlock.append(
      launch("div", "brand-mark", "RS"),
      launch("h1", "brand-title", "RestaurantSystem"),
      launch("p", "brand-subtitle", "Enterprise Console for Local JSON Driven Restaurant Operations.")
    );

    const menuGroup = launch("div", "menu-group");
    menuGroup.append(launch("p", "menu-title", "功能导航"));
    [
      { label: "菜品管理", route: "/module1_DishManagement_WJH/index.html", active: true },
      { label: "餐台分派", route: "/module2_TableAllocation_YZH/index.html" },
      { label: "模块接入 A", route: "/?module=module3" },
      { label: "模块接入 B", route: "/?module=module4" },
      { label: "模块接入 C", route: "/?module=module5" }
    ].forEach((item) => {
      menuGroup.append(createMenuItem(item));
    });

    const sidebarFoot = launch("div", "sidebar-foot");
    sidebarFoot.append(
      launch("strong", "", "王俊豪完成！"),
      launch("span", "", "菜品管理模块前后端闭环、数据表格与抽屉表单均已完成交付。")
    );

    sidebar.append(brandBlock, menuGroup, launch("div"), sidebarFoot);
    return sidebar;
  }

  function createHeader() {
    const header = launch("header", "admin-header");
    const breadcrumbs = launch("div", "header-breadcrumbs");
    const crumbStack = launch("div", "crumb-stack");
    crumbStack.append(
      launch("span", "crumb-path", "Dashboard / Module 01 / Dish Management"),
      launch("h2", "crumb-title", "菜品管理")
    );
    breadcrumbs.append(crumbStack);

    const meta = launch("div", "header-meta");
    clockNode = launch("div", "meta-clock", getTimeText());

    const user = launch("div", "user-chip");
    const avatar = launch("div", "user-avatar", "AD");
    const copy = launch("div", "user-copy");
    copy.append(
      launch("strong", "", "欢迎回来，Admin"),
      launch("span", "", "系统管理员 · 餐饮主数据中心")
    );
    user.append(avatar, copy);
    meta.append(clockNode, user);

    header.append(breadcrumbs, meta);
    return header;
  }

  function createDrawer() {
    const mask = launch("div", "drawer-mask");
    mask.addEventListener("click", (event) => {
      if (event.target === mask) {
        closeComposer();
      }
    });

    const panel = launch("section", "drawer-panel");

    const head = launch("div", "drawer-head");
    const headline = launch("div", "drawer-headline");
    headline.append(
      launch("h3", "", scene.editingId ? "编辑菜品数据" : "新增菜品数据"),
      launch(
        "p",
        "",
        scene.editingId
          ? "保存后将直接覆盖当前记录，并同步写入本地 JSON。"
          : "表单提交后将创建一条新的菜品记录。"
      )
    );
    const closeButton = launch("button", "icon-ghost", "×");
    closeButton.type = "button";
    closeButton.addEventListener("click", closeComposer);
    head.append(headline, closeButton);

    const form = launch("form", "drawer-form");
    form.addEventListener("submit", shipForm);

    const grid = launch("div", "drawer-grid");
    fieldMeta.forEach((field) => {
      const shell = launch("label", "drawer-field");
      shell.append(launch("span", "", field.label));
      const control = launch("input");
      control.type = field.type;
      control.placeholder = field.placeholder;
      if (field.step) {
        control.step = field.step;
      }
      control.value = scene.form[field.key];
      control.addEventListener("input", (event) => {
        scene.form[field.key] = event.target.value;
      });
      shell.append(control);
      grid.append(shell);
    });
    form.append(grid);

    const statusField = launch("label", "drawer-field");
    statusField.append(launch("span", "", "上架状态"));
    const statusSelect = launch("select");
    ["上架", "下架"].forEach((label) => {
      const option = launch("option", "", label);
      option.value = label;
      option.selected = scene.form.status === label;
      statusSelect.append(option);
    });
    statusSelect.addEventListener("change", (event) => {
      scene.form.status = event.target.value;
    });
    statusField.append(statusSelect);

    const descField = launch("label", "drawer-field");
    descField.append(launch("span", "", "描述信息"));
    const descArea = launch("textarea");
    descArea.placeholder = "输入简短卖点描述";
    descArea.value = scene.form.description;
    descArea.addEventListener("input", (event) => {
      scene.form.description = event.target.value;
    });
    descField.append(descArea);

    const notice = launch("div", "notice-inline", scene.notice.text);
    notice.dataset.tone = scene.notice.tone;

    const actions = launch("div", "drawer-actions");
    const cancelButton = launch("button", "ghost-btn", "取消");
    cancelButton.type = "button";
    cancelButton.addEventListener("click", closeComposer);
    const clearButton = launch("button", "ghost-btn", "重置");
    clearButton.type = "button";
    clearButton.addEventListener("click", () => {
      resetForm();
      scene.drawerOpen = true;
      paint();
    });
    const submitButton = launch(
      "button",
      "primary-btn",
      scene.editingId ? "保存修改" : "创建菜品"
    );
    submitButton.type = "submit";
    actions.append(cancelButton, clearButton, submitButton);

    form.append(statusField, descField, notice, actions);
    panel.append(head, form);
    mask.append(panel);
    return mask;
  }

  function paint() {
    portal.innerHTML = "";
    clockNode = null;

    const shell = launch("div", "admin-shell");
    const sidebar = createSidebar();

    const main = launch("div", "admin-main");
    const header = createHeader();
    const content = launch("main", "content-shell");

    const hero = launch("section", "hero-panel");
    const heroCopy = launch("div", "hero-copy");
    heroCopy.append(
      launch("h2", "", "菜品管理中心"),
      launch(
        "p",
        "",
        "以企业级中后台视图承载菜品主数据、上下架状态与库存信息，保留原有 JSON 本地持久化与 RESTful 交互链路。"
      )
    );
    const heroActions = launch("div", "hero-actions");
    const backButton = launch("button", "ghost-btn", "返回主控中心");
    backButton.type = "button";
    backButton.addEventListener("click", () => navigateTo("/"));
    const refreshButton = launch("button", "ghost-btn", "刷新数据");
    refreshButton.type = "button";
    refreshButton.addEventListener("click", pullDishes);
    const createButton = launch("button", "primary-btn", "新增菜品");
    createButton.type = "button";
    createButton.addEventListener("click", () => {
      resetForm();
      openComposer();
    });
    heroActions.append(backButton, refreshButton, createButton);
    hero.append(heroCopy, heroActions);

    const statsGrid = launch("section", "stats-grid");
    resolveSummary().forEach((item) => {
      const card = launch("article", "panel metric-card");
      const top = launch("div", "metric-top");
      top.append(
        launch("span", "metric-label", item.label),
        launch("span", "metric-icon", item.icon)
      );
      const value = launch("div", "metric-value", String(item.value));
      const bottom = launch("div", "metric-bottom");
      bottom.append(
        launch("span", "metric-trend", item.trend),
        launch("span", "metric-foot", item.foot)
      );
      card.append(top, value, bottom);
      statsGrid.append(card);
    });

    const toolbar = launch("section", "panel toolbar-panel");
    const toolbarRow = launch("div", "toolbar-row");
    const toolbarTitle = launch("div", "toolbar-title");
    toolbarTitle.append(
      launch("h3", "", "菜品数据表"),
      launch("p", "", "采用标准化 Data Table 展示，支持筛选、检索与行级操作。")
    );
    const toolbarActions = launch("div", "hero-actions");
    const smallCreate = launch("button", "primary-btn", "新增记录");
    smallCreate.type = "button";
    smallCreate.addEventListener("click", () => {
      resetForm();
      openComposer();
    });
    toolbarActions.append(smallCreate);
    toolbarRow.append(toolbarTitle, toolbarActions);

    const controlRow = launch("div", "toolbar-controls");
    const searchBox = launch("input", "control-input");
    searchBox.placeholder = "按名称或分类检索";
    searchBox.value = scene.filterText;
    searchBox.addEventListener("compositionstart", () => {
      scene.isComposing = true;
    });
    searchBox.addEventListener("compositionend", (event) => {
      scene.isComposing = false;
      scene.filterText = event.target.value.trim();
      paint();
    });
    searchBox.addEventListener("input", (event) => {
      if (scene.isComposing) {
        return;
      }
      scene.filterText = event.target.value.trim();
      paint();
    });

    const stateSelect = launch("select", "control-select");
    ["全部", "上架", "下架"].forEach((label) => {
      const option = launch("option", "", label);
      option.value = label;
      option.selected = scene.filterState === label;
      stateSelect.append(option);
    });
    stateSelect.addEventListener("change", (event) => {
      scene.filterState = event.target.value;
      paint();
    });
    controlRow.append(searchBox, stateSelect);

    const noticeBar = launch("div", "notice-inline", scene.notice.text);
    noticeBar.dataset.tone = scene.notice.tone;
    toolbar.append(toolbarRow, controlRow, noticeBar);

    const tablePanel = launch("section", "panel table-panel");
    const tableScroll = launch("div", "table-scroll");
    const visibleList = resolveVisibleList();

    if (!visibleList.length) {
      const empty = launch("div", "empty-state");
      empty.append(
        launch("strong", "", "当前条件下暂无菜品记录"),
        launch("span", "", "你可以调整筛选条件，或使用右上角按钮创建新的菜品条目。")
      );
      tablePanel.append(empty);
    } else {
      const table = launch("table", "data-table");
      const thead = launch("thead");
      const headRow = launch("tr");
      ["菜品信息", "分类", "单价", "库存", "状态", "描述", "操作"].forEach((title) => {
        headRow.append(launch("th", "", title));
      });
      thead.append(headRow);

      const tbody = launch("tbody");
      visibleList.forEach((record) => {
        const row = launch("tr");

        const infoCell = launch("td");
        const infoMain = launch("div", "cell-main");
        infoMain.append(
          launch("strong", "", record.name),
          launch("span", "", "ID · " + record.id)
        );
        infoCell.append(infoMain);

        const categoryCell = launch("td");
        categoryCell.append(launch("span", "category-badge", record.category));

        const priceCell = launch("td", "", "￥" + Number(record.price).toFixed(2));
        const stockCell = launch("td", "", String(record.stock));

        const statusCell = launch("td");
        const state = launch("span", "status-badge", record.status);
        state.dataset.live = record.status;
        statusCell.append(state);

        const descCell = launch("td");
        descCell.append(
          launch("span", "cell-subtle", record.description || "暂无描述信息")
        );

        const actionsCell = launch("td");
        const actionWrap = launch("div", "table-actions");
        const editButton = launch("button", "table-text-btn", "编辑");
        editButton.type = "button";
        editButton.addEventListener("click", () => seedForm(record));
        const deleteButton = launch("button", "table-danger-btn", "删除");
        deleteButton.type = "button";
        deleteButton.addEventListener("click", () => eraseDish(record.id));
        actionWrap.append(editButton, deleteButton);
        actionsCell.append(actionWrap);

        row.append(infoCell, categoryCell, priceCell, stockCell, statusCell, descCell, actionsCell);
        tbody.append(row);
      });

      table.append(thead, tbody);
      tableScroll.append(table);
      tablePanel.append(tableScroll);
    }

    content.append(hero, statsGrid, toolbar, tablePanel);
    main.append(header, content);
    shell.append(sidebar, main);
    portal.append(shell);

    if (scene.drawerOpen) {
      portal.append(createDrawer());
    }

    bindClock();
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && scene.drawerOpen) {
      closeComposer();
    }
  });

  paint();
  pullDishes();
  setInterval(bindClock, 1000);
})();
