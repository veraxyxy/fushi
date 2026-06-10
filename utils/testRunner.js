/**
 * 小程序内自动化测试用例（依赖 wx 本地存储）
 */
const {
  generateWeekMenu,
  getCurrentPlanFoods,
  getPlanStart,
  getFoodCategory
} = require('./weekUtil.js');

function todayYMD() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function todayCN() {
  const d = new Date();
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

function getBabyMonth() {
  const birthday = wx.getStorageSync('birthday');
  if (!birthday) return 0;
  const birth = new Date(birthday.replace(/-/g, '/'));
  const now = new Date();
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months--;
  return months;
}

function caseResult(id, name, pass, message) {
  return { id, name, pass, message: message || '' };
}

const TEST_CASES = [
  {
    id: 'TC-001',
    name: '宝宝基础信息已写入',
    skipFor: ['empty'],
    run() {
      const babyName = wx.getStorageSync('babyName');
      const birthday = wx.getStorageSync('birthday');
      const pass = !!(babyName && birthday);
      return caseResult('TC-001', '宝宝基础信息已写入', pass,
        pass ? `昵称=${babyName}` : '缺少 babyName 或 birthday');
    }
  },
  {
    id: 'TC-002',
    name: '排敏计划 planFoods 已生成',
    skipFor: ['empty'],
    run() {
      const plan = getCurrentPlanFoods();
      const pass = Array.isArray(plan) && plan.length > 0;
      return caseResult('TC-002', '排敏计划 planFoods 已生成', pass,
        `length=${plan ? plan.length : 0}`);
    }
  },
  {
    id: 'TC-003',
    name: '每周食谱返回 7 天',
    skipFor: ['empty'],
    run() {
      const plan = getCurrentPlanFoods();
      const week = generateWeekMenu(plan);
      const pass = Array.isArray(week) && week.length === 7;
      return caseResult('TC-003', '每周食谱返回 7 天', pass,
        `days=${week ? week.length : 0}`);
    }
  },
  {
    id: 'TC-004',
    name: '首页今日食谱 weekMenu[0] 为今天',
    skipFor: ['empty'],
    run() {
      const plan = getCurrentPlanFoods();
      const week = generateWeekMenu(plan);
      const todayMenu = week[0];
      const expected = todayCN();
      const pass = todayMenu && todayMenu.date === expected;
      return caseResult('TC-004', '首页今日食谱 weekMenu[0] 为今天', pass,
        `期望=${expected}，实际=${todayMenu ? todayMenu.date : 'null'}`);
    }
  },
  {
    id: 'TC-005',
    name: '今日食谱至少有一餐内容',
    skipFor: ['empty'],
    run() {
      const selectedMeals = wx.getStorageSync('selectedMeals') || ['breakfast', 'lunch', 'dinner', 'snack'];
      const plan = getCurrentPlanFoods();
      const week = generateWeekMenu(plan);
      const todayMenu = week[0] || {};
      const hasMeal = selectedMeals.some(meal => todayMenu[meal] && todayMenu[meal] !== '-');
      return caseResult('TC-005', '今日食谱至少有一餐内容', hasMeal,
        hasMeal ? '有餐次数据' : '所选餐次均为空');
    }
  },
  {
    id: 'TC-006',
    name: '今日排敏食物与 planFoods 索引一致',
    skipFor: ['empty'],
    run() {
      const plan = getCurrentPlanFoods();
      const planStart = getPlanStart();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      planStart.setHours(0, 0, 0, 0);
      const offset = Math.floor((today - planStart) / (1000 * 60 * 60 * 24));
      const expected = plan[offset] && plan[offset].food ? plan[offset].food : '';
      const week = generateWeekMenu(plan);
      const todayMenu = week[0] || {};
      const mealText = ['breakfast', 'lunch', 'dinner', 'snack', 'snack2']
        .map(k => todayMenu[k] || '')
        .join('+');
      const pass = !expected || mealText.includes(expected);
      return caseResult('TC-006', '今日排敏食物与 planFoods 索引一致', pass,
        `排敏食物=${expected || '无'}，食谱含=${pass}`);
    }
  },
  {
    id: 'TC-007',
    name: '6 个月宝宝仅生成早餐餐次逻辑',
    skipFor: ['empty', 'allergy', 'veteran', 'active'],
    run() {
      const months = getBabyMonth();
      const plan = getCurrentPlanFoods();
      const week = generateWeekMenu(plan);
      const todayMenu = week[0] || {};
      const pass = months <= 6
        ? !!(todayMenu.breakfast) && !todayMenu.lunch && !todayMenu.dinner
        : true;
      return caseResult('TC-007', '6 个月宝宝仅生成早餐餐次逻辑', pass,
        `月龄=${months}，早餐=${todayMenu.breakfast || '-'}，午餐=${todayMenu.lunch || '-'}`);
    }
  },
  {
    id: 'TC-008',
    name: '过敏角色首页应识别鸡蛋过敏',
    skipFor: ['empty', 'newbie', 'active', 'veteran', 'edge6m'],
    run() {
      const reactions = wx.getStorageSync('foodReactions') || {};
      const tried = wx.getStorageSync('triedFoods') || [];
      const allergyFoods = tried.filter(f => reactions[f] === '过敏');
      const pass = allergyFoods.includes('鸡蛋');
      return caseResult('TC-008', '过敏角色首页应识别鸡蛋过敏', pass,
        `过敏列表=${allergyFoods.join('、') || '无'}`);
    }
  },
  {
    id: 'TC-009',
    name: '取消过敏所需 allergyDates 结构正确',
    skipFor: ['empty', 'newbie', 'active', 'veteran', 'edge6m'],
    run() {
      const dates = wx.getStorageSync('allergyDates') || {};
      const pass = !!dates['鸡蛋'];
      return caseResult('TC-009', '取消过敏所需 allergyDates 结构正确', pass,
        `鸡蛋过敏日期=${dates['鸡蛋'] || '无'}`);
    }
  },
  {
    id: 'TC-010',
    name: '老用户自定义食物已合并进计划',
    skipFor: ['empty', 'newbie', 'active', 'allergy', 'edge6m'],
    run() {
      const custom = wx.getStorageSync('customFoods') || [];
      const pass = custom.length > 0 && custom[0].name === '紫薯泥';
      return caseResult('TC-010', '老用户自定义食物已合并进计划', pass,
        `自定义食物数=${custom.length}`);
    }
  },
  {
    id: 'TC-011',
    name: '日历周一起始偏移计算正确',
    skipFor: ['empty'],
    run() {
      const year = new Date().getFullYear();
      const month = new Date().getMonth() + 1;
      const firstDay = new Date(year, month - 1, 1);
      const mondayOffset = (firstDay.getDay() + 6) % 7;
      const startDate = new Date(firstDay);
      startDate.setDate(firstDay.getDate() - mondayOffset);
      const pass = startDate.getDay() === 1 || mondayOffset === 0 && firstDay.getDay() === 1;
      const isMonday = startDate.getDay() === 1;
      return caseResult('TC-011', '日历周一起始偏移计算正确', isMonday,
        `本月1号星期${firstDay.getDay()}，网格起点=${startDate.toDateString()}`);
    }
  },
  {
    id: 'TC-012',
    name: '空白用户无宝宝信息',
    skipFor: ['newbie', 'active', 'allergy', 'veteran', 'edge6m'],
    run() {
      const babyName = wx.getStorageSync('babyName');
      const birthday = wx.getStorageSync('birthday');
      const pass = !babyName && !birthday;
      return caseResult('TC-012', '空白用户无宝宝信息', pass,
        pass ? '存储已清空' : '仍有残留数据');
    }
  },
  {
    id: 'TC-013',
    name: '食物分类 getFoodCategory 可用',
    skipFor: ['empty'],
    run() {
      const cat = getFoodCategory('胡萝卜');
      const pass = cat === '蔬菜';
      return caseResult('TC-013', '食物分类 getFoodCategory 可用', pass,
        `胡萝卜=${cat}`);
    }
  },
  {
    id: 'TC-014',
    name: '干饭记录 historyList 格式正确',
    skipFor: ['empty', 'newbie', 'veteran'],
    run() {
      const list = wx.getStorageSync('historyList') || [];
      const pass = list.every(item =>
        item.food && item.date && item.reaction !== undefined
      );
      return caseResult('TC-014', '干饭记录 historyList 格式正确', pass,
        `记录数=${list.length}`);
    }
  },
  {
    id: 'TC-015',
    name: 'triedFoods 与 foodReactions 键一致',
    skipFor: ['empty', 'newbie'],
    run() {
      const tried = wx.getStorageSync('triedFoods') || [];
      const reactions = wx.getStorageSync('foodReactions') || {};
      const orphanKeys = Object.keys(reactions).filter(k => !tried.includes(k));
      return caseResult('TC-015', 'triedFoods 与 foodReactions 键一致', orphanKeys.length === 0,
        orphanKeys.length ? `多余反应键: ${orphanKeys.join('、')}` : `tried=${tried.length}`);
    }
  },
  {
    id: 'TC-016',
    name: '过敏食物必有 allergyDates',
    skipFor: ['empty', 'newbie', 'active', 'veteran', 'edge6m'],
    run() {
      const tried = wx.getStorageSync('triedFoods') || [];
      const reactions = wx.getStorageSync('foodReactions') || {};
      const dates = wx.getStorageSync('allergyDates') || {};
      const allergyFoods = tried.filter(f => reactions[f] === '过敏');
      const missing = allergyFoods.filter(f => !dates[f]);
      return caseResult('TC-016', '过敏食物必有 allergyDates', missing.length === 0,
        missing.length ? `缺少日期: ${missing.join('、')}` : `过敏食物=${allergyFoods.join('、')}`);
    }
  },
  {
    id: 'TC-017',
    name: '所选餐次 selectedMeals 非空',
    skipFor: ['empty'],
    run() {
      const meals = wx.getStorageSync('selectedMeals') || [];
      const pass = Array.isArray(meals) && meals.length > 0;
      return caseResult('TC-017', '所选餐次 selectedMeals 非空', pass,
        `餐次=${meals.join('、') || '无'}`);
    }
  },
  {
    id: 'TC-018',
    name: '首页餐次过滤逻辑正确',
    skipFor: ['empty'],
    run() {
      const selectedMeals = wx.getStorageSync('selectedMeals') || ['breakfast', 'lunch', 'dinner', 'snack'];
      const plan = getCurrentPlanFoods();
      const week = generateWeekMenu(plan);
      const todayMenu = week[0] || {};
      const filteredTodayMenu = {};
      selectedMeals.forEach(meal => {
        if (todayMenu[meal] && todayMenu[meal] !== '-') {
          filteredTodayMenu[meal] = todayMenu[meal];
        }
      });
      const filteredKeys = Object.keys(filteredTodayMenu);
      const invalidKeys = filteredKeys.filter(k => !selectedMeals.includes(k));
      const pass = invalidKeys.length === 0 && filteredKeys.length > 0;
      return caseResult('TC-018', '首页餐次过滤逻辑正确', pass,
        pass ? `展示餐次=${filteredKeys.join('、')}` : '过滤后无有效餐次或含未选餐次');
    }
  }
];

function runTestCases(personaId) {
  const results = [];
  TEST_CASES.forEach(tc => {
    if (tc.skipFor && tc.skipFor.includes(personaId)) {
      results.push({
        id: tc.id,
        name: tc.name,
        pass: null,
        message: '跳过（不适用于当前角色）',
        skipped: true
      });
      return;
    }
    try {
      const result = tc.run();
      results.push({ ...result, skipped: false });
    } catch (e) {
      results.push({
        id: tc.id,
        name: tc.name,
        pass: false,
        message: e.message || String(e),
        skipped: false
      });
    }
  });
  const executed = results.filter(r => !r.skipped);
  const passed = executed.filter(r => r.pass).length;
  return {
    personaId,
    total: executed.length,
    passed,
    failed: executed.length - passed,
    skipped: results.filter(r => r.skipped).length,
    results,
    allPassed: executed.length > 0 && passed === executed.length
  };
}

function getManualTestCases() {
  return [
    {
      module: '端到端验收脚本（推荐顺序）',
      cases: [
        {
          id: 'E2E-01',
          persona: 'empty → 手动走完',
          steps: '空白角色 → 重启 → welcome 填信息 → tried 选「否」→ 首页确认有食谱',
          expect: '新用户完整引导无报错，planStart 已写入'
        },
        {
          id: 'E2E-02',
          persona: 'active',
          steps: '加载进阶·小宝 → 底栏「记录」→ plan 选「菠菜」「油菜」→ 右下角确认 → record 标「喜欢」、选今天、备注「第一次吃」→ 保存',
          expect: '跳转干饭记录页；日历对应日有菠菜/油菜；triedFoods 含新食物；首页食谱仍正常'
        },
        {
          id: 'E2E-03',
          persona: 'active',
          steps: '接 E2E-02 → 首页点「查看干饭记录」→ 点击刚记录的菠菜 → 改反应为「过敏」→ 确认',
          expect: 'history 更新；首页出现过敏卡片；排敏日历中未来同名食物可被替换'
        },
        {
          id: 'E2E-04',
          persona: 'allergy',
          steps: '加载过敏·朵朵 → 首页取消鸡蛋过敏 → 排敏日历 → 每周食谱 → 首页',
          expect: '三页数据一致：今日排敏食物、食谱、日历计划无矛盾'
        },
        {
          id: 'E2E-05',
          persona: 'veteran',
          steps: '加载老用户·果果 → 食物库确认有「紫薯泥」→ 排敏日历翻页 → 每周食谱点一餐替换食材 → 复制购物清单',
          expect: '自定义食物可见；食谱编辑后清单同步；剪贴板有内容'
        }
      ]
    },
    {
      module: '启动与引导',
      cases: [
        { id: 'M-001', persona: 'empty', steps: '加载空白角色 → 重启小程序', expect: '跳转 welcome 页，不出现首页闪屏' },
        { id: 'M-002', persona: 'empty', steps: 'welcome 填写昵称生日 → 下一步', expect: '进入 tried 页，planStart 写入今天' },
        { id: 'M-003', persona: 'empty', steps: 'tried 选「否」', expect: '进入首页，显示 6 月辅食逻辑' },
        { id: 'M-004', persona: 'empty', steps: 'welcome 完成后 tried 选「是」', expect: '进入 plan 页，可选择已吃过食物' }
      ]
    },
    {
      module: '首页',
      cases: [
        { id: 'M-010', steps: '加载进阶·小宝 → 打开首页', expect: '今日食谱有内容，非「暂无数据」' },
        { id: 'M-011', steps: '加载过敏·朵朵 → 打开首页', expect: '显示「当前过敏食物：鸡蛋」' },
        { id: 'M-012', steps: '点击鸡蛋 → 确认取消过敏', expect: '过敏卡片消失，今日食谱刷新' },
        { id: 'M-013', steps: '点击「查看干饭记录」', expect: '进入 history 页，不被底栏遮挡' }
      ]
    },
    {
      module: '底部导航',
      cases: [
        { id: 'M-020', steps: '连续切换 首页/日历/食谱/食物库', expect: '均 redirectTo 成功，高亮正确' },
        { id: 'M-021', steps: '点击「记录」按钮', expect: '进入 plan 页，有加载反馈' },
        { id: 'M-022', steps: '快速连点记录按钮', expect: '防重复点击生效，不叠多个 plan 页' }
      ]
    },
    {
      module: '排敏日历',
      cases: [
        { id: 'M-030', steps: '加载进阶·小宝 → 打开排敏日历', expect: '今天及以后显示计划食物，过去日期可查历史' },
        { id: 'M-031', steps: '切换到月初为周日的月份', expect: '日历格从周一对齐，日期不错位' },
        { id: 'M-032', steps: '点击未来日期食物', expect: '可替换为其他未尝试食物' }
      ]
    },
    {
      module: '记录 → 保存 → 干饭记录（E2E）',
      cases: [
        {
          id: 'M-040',
          persona: 'active',
          steps: '底栏「记录」→ 展开蔬菜类 → 选「菠菜」「油菜」→ 右下角确认',
          expect: '进入 record 页，列表仅含已选的 2 种食物'
        },
        {
          id: 'M-041',
          persona: 'active',
          steps: 'record 不选反应、不选日期 → 直接保存',
          expect: '仍写入 history（默认「已尝试」、日期为今天）；跳转干饭记录页'
        },
        {
          id: 'M-042',
          persona: 'active',
          steps: 'record 对「菠菜」点「喜欢」→ 日期选今天 → 备注填「很爱吃」→ 保存',
          expect: 'toast「已保存」；history 今日格有菠菜、反应为喜欢、备注可见'
        },
        {
          id: 'M-043',
          persona: 'active',
          steps: 'plan 不选任何食物 → 点右下角确认',
          expect: '弹窗「请至少选择一种食物」，停留在 plan 页'
        },
        {
          id: 'M-044',
          persona: 'active',
          steps: 'record 对已标「喜欢」的食物再点一次「喜欢」',
          expect: '取消选中，反应清空（toggle 逻辑）'
        },
        {
          id: 'M-045',
          persona: 'active',
          steps: 'record 点「备注」→ 输入内容 → 确认 → 保存',
          expect: 'history 中该食物显示备注；再次编辑可看到原备注'
        },
        {
          id: 'M-046',
          persona: 'active',
          steps: 'record 选食物日期为昨天 → 保存',
          expect: 'history 日历昨天格子有记录，而非今天'
        },
        {
          id: 'M-047',
          persona: 'active',
          steps: 'record 对「油菜」标「过敏」、日期今天 → 保存 → 回首页',
          expect: '首页过敏区出现油菜；排敏日历未来计划中油菜三连被替换为其他食物'
        },
        {
          id: 'M-048',
          persona: 'active',
          steps: '从 plan 进入 record → 点「返回」',
          expect: '回到 plan 页（页面栈 >1 时 navigateBack）'
        },
        {
          id: 'M-049',
          persona: 'active',
          steps: '同一天再次记录「菠菜」、改反应为「过敏」→ 保存',
          expect: 'history 同天同食物仅一条，反应更新为过敏，不重复新增'
        }
      ]
    },
    {
      module: '干饭记录页（history）',
      cases: [
        {
          id: 'M-070',
          persona: 'active',
          steps: '首页 → 查看干饭记录 → 点击某日食物标签',
          expect: '弹出编辑框：食物名、日期、反应、备注与列表一致'
        },
        {
          id: 'M-071',
          persona: 'active',
          steps: '编辑弹窗把反应从「喜欢」改为「已尝试」→ 确认',
          expect: '日历该日展示更新；关闭弹窗后列表一致'
        },
        {
          id: 'M-072',
          persona: 'active',
          steps: '编辑弹窗点「删除」→ 确认',
          expect: '该条从 historyList 移除；日历格子对应食物消失'
        },
        {
          id: 'M-073',
          persona: 'active',
          steps: '干饭记录页切换上/下月',
          expect: '月份标题变化；有记录的日期仍显示食物块，无错位'
        },
        {
          id: 'M-074',
          persona: 'active',
          steps: '某日记录超过展示上限 → 点「更多」',
          expect: '展开全部食物；点「收起」恢复折叠'
        }
      ]
    },
    {
      module: '每周食谱',
      cases: [
        {
          id: 'M-060',
          persona: 'active',
          steps: '底栏进入「每周食谱」',
          expect: '显示连续 7 天卡片；第一天日期为今天；餐次与设置一致'
        },
        {
          id: 'M-061',
          persona: 'active',
          steps: '点击某餐可编辑的食材名（非「喝奶」「-」）',
          expect: '弹出食材列表，仅含同分类、已排敏且非当前的食材'
        },
        {
          id: 'M-062',
          persona: 'active',
          steps: '在编辑弹窗选替代食材 → 确认',
          expect: '该餐文案更新；购物清单对应类别同步变化'
        },
        {
          id: 'M-063',
          persona: 'active',
          steps: '点「复制购物清单」',
          expect: 'toast「已复制购物清单」；粘贴板含「食材购买清单」及各分类'
        },
        {
          id: 'M-064',
          persona: 'edge6m',
          steps: '加载边界·小月 → 每周食谱',
          expect: '每天仅早餐有内容（6 月逻辑），无午餐/晚餐行'
        }
      ]
    },
    {
      module: '排敏日历联动',
      cases: [
        {
          id: 'M-080',
          persona: 'active',
          steps: '排敏日历点击今天或未来的计划食物',
          expect: '弹出替换列表，不含 triedFoods 中已有食物'
        },
        {
          id: 'M-081',
          persona: 'active',
          steps: '替换今天计划食物为「西兰花」→ 确认 → 回首页',
          expect: '若今日食谱含原排敏食物，应体现新食物或组合变化'
        },
        {
          id: 'M-082',
          persona: 'active',
          steps: '查看今天以前的空白日期',
          expect: '显示「+」或可补记入口（无 history 时）'
        },
        {
          id: 'M-083',
          persona: 'newbie',
          steps: '新手·豆豆 → 排敏日历看未来 7 天',
          expect: '首段含米粉相关安排；海鲜在首月内不出现（triedFlag=false）'
        }
      ]
    },
    {
      module: '食物库',
      cases: [
        {
          id: 'M-090',
          persona: 'veteran',
          steps: '食物库 → 确认列表含「紫薯泥」（自定义）',
          expect: '显示在蔬菜类下，名称与分类正确'
        },
        {
          id: 'M-091',
          persona: 'active',
          steps: '食物库 → 添加自定义食物「山药泥」/ 蔬菜 / 根茎类 → 保存',
          expect: '列表出现新食物；重新打开排敏日历后计划可能因 customFoods 变化而刷新'
        },
        {
          id: 'M-092',
          persona: 'active',
          steps: '删除刚添加的自定义食物',
          expect: '列表移除；customFoods 数量减少'
        }
      ]
    },
    {
      module: '跨页数据一致性',
      cases: [
        {
          id: 'M-100',
          persona: 'active',
          steps: '记下首页「今日食谱」中含的排敏新食物 → 对比排敏日历今天格子',
          expect: '日历今天计划食物名出现在食谱某一餐中（可能为 X+食物 形式）'
        },
        {
          id: 'M-101',
          persona: 'active',
          steps: '记录一种从未尝试的食物（如「鳕鱼」）→ 保存 → 再看排敏日历未来',
          expect: 'triedFoods 含鳕鱼；未来计划中鳕鱼三连不再出现或已被跳过'
        },
        {
          id: 'M-102',
          persona: 'veteran',
          steps: '设置中减少餐次（仅留早餐）→ 保存 → 首页与每周食谱',
          expect: '两页仅显示早餐，其他餐次隐藏'
        },
        {
          id: 'M-103',
          persona: 'allergy',
          steps: '对比首页过敏列表、record 页历史、排敏计划',
          expect: '鸡蛋在过敏列表中；planFoods 中鸡蛋周期已处理（冷却/替换）'
        }
      ]
    },
    {
      module: '异常与边界',
      cases: [
        {
          id: 'M-110',
          persona: 'active',
          steps: '设置页不填昵称点保存',
          expect: '允许保存空昵称或保持原值（记录当前行为，不应崩溃）'
        },
        {
          id: 'M-111',
          persona: '任意',
          steps: '清除数据 → 等待 5 秒倒计时结束 → 确认',
          expect: '本地存储清空；跳转 welcome'
        },
        {
          id: 'M-112',
          persona: 'active',
          steps: '连续快速切换底栏 4 个 Tab 各 5 次',
          expect: '无白屏、无跳转失败 toast、当前 Tab 高亮正确'
        },
        {
          id: 'M-113',
          persona: 'edge6m',
          steps: '边界·小月 → 首页今日食谱',
          expect: '有早餐内容；6 月不显示午餐晚餐'
        }
      ]
    },
    {
      module: '设置',
      cases: [
        { id: 'M-050', persona: 'active', steps: '取消全部餐次 → 保存', expect: '提示「请至少选择一个餐次」' },
        { id: 'M-051', persona: 'veteran', steps: '修改 planStart 为 30 天前 → 保存', expect: '首页今日排敏食物随计划起点变化' },
        { id: 'M-052', persona: 'active', steps: '修改生日使月龄跨档（如 6 月→8 月）→ 保存', expect: '重新进首页后食谱餐次结构变化（如出现午餐）' },
        { id: 'M-053', persona: 'active', steps: '修改宝宝昵称/性别 → 保存', expect: '回首页头像与昵称更新（男/女宝头像）' }
      ]
    }
  ];
}

module.exports = {
  TEST_CASES,
  runTestCases,
  getManualTestCases
};
