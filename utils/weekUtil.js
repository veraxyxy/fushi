// weekUtil.js

function getPlanStart() {
  const planStartStr = wx.getStorageSync('planStart');
  if (!planStartStr) return new Date();
  const d = new Date(planStartStr);
  d.setHours(0,0,0,0);
  return d;
}

// 致敏等级判断
function getFoodAllergyLevel(food) {
  const highAllergyFoods = [
    '山药', '牛油果', '番茄', '羊肉', '豌豆', '鸡蛋', '蛋白', '红枣', 
    '茄子', '蘑菇', '酸奶', '蚕豆', '花生', '橘子', '青口', '芋头', 
    '基围虾', '龙虾', '海虾', '苦瓜', '芒果'
  ];
  
  const lowAllergyFoods = [
    '油菜', '包菜', '南瓜', '胡萝卜', '白菜', '土豆', '红薯', '苹果', 
    '雪梨', '蓝莓', '橙子', '大米', '三文鱼', '鹅肝', '葡萄', '鳕鱼', 
    '紫薯', '李子', '馒头'
  ];
  
  if (highAllergyFoods.includes(food)) return 'high';
  if (lowAllergyFoods.includes(food)) return 'low';
  return 'normal';
}

function getFoodCategory(food) {
  if (!food) return '未知';
  
  // 检查自定义食物
  const customFoods = wx.getStorageSync('customFoods') || [];
  const customFood = customFoods.find(f => f.name === food);
  if (customFood) {
    return customFood.category;
  }
  
  // 检查预设食物
  if (['米粉','小麦','糯米','面条','馒头','黑米','米饭','粥/饭','小米','玉米'].includes(food)) return '谷物';
  if ([
    '菠菜','油菜','白菜','娃娃菜','圆白菜','生菜','油麦菜','上海青','包菜','地瓜叶','山药','胡萝卜','土豆','萝卜','红薯','芋头','紫薯','西兰花','菜花','番茄','茄子','辣椒','豌豆','菜豆','缸豆','毛豆','刀豆','蚕豆','扁豆','四季豆','南瓜','黄瓜','冬瓜','丝瓜','苦瓜','香菇','口蘑','金针菇','花生'
  ].includes(food)) return '蔬菜';
  if ([
    '牛肉','猪肉','羊肉','鸡肉','鸭','鹅','鸽子','猪肝','鹅肝','鸡肝','牛肝','鸡蛋','鸭蛋','鹅蛋','鸽子蛋','鹌鹑蛋'
  ].includes(food)) return '蛋白质';
  if ([
    '苹果','梨','山楂','红枣','桃','李','杏','梅','樱桃','草莓','蓝莓','葡萄','猕猴桃','芒果','哈密瓜','西瓜','甜瓜','橘子','柑','橙','柚子','柠檬','香蕉','牛油果','菠萝','荔枝','龙眼','椰子'
  ].includes(food)) return '水果';
  if ([
    '三文鱼','鲈鱼','鳕鱼','带鱼','基围虾','龙虾','海虾','紫菜','海带','海白菜','裙带菜'
  ].includes(food)) return '海鲜';
  if ([
    '牛奶','酸奶','黄油'
  ].includes(food)) return '乳制品';
  return '未知';
}

function getAllFoods() {
  // 获取所有食物名称（包括自定义食物）
  const allFoods = [];
  
  // 从预设食物库获取
  const foodListByCatSub = parseFoodLibraryMd(foodlibraryMd);
  foodListByCatSub.forEach(category => {
    category.subs.forEach(subcat => {
      subcat.foods.forEach(food => {
        allFoods.push(food);
      });
    });
  });
  
  // 从自定义食物获取
  const customFoods = wx.getStorageSync('customFoods') || [];
  customFoods.forEach(food => {
    allFoods.push(food.name);
  });
  
  return allFoods;
}

function generateWeekMenu(planFoodsArg) {
  // week 页原有 generateWeekMenu 逻辑，依赖 getPlanStart、getFoodCategory
  const getCurrentPlanFoods = module.exports.getCurrentPlanFoods;
  const getBabyMonth = function() {
    const birthday = wx.getStorageSync('birthday');
    if (!birthday) return 6;
    const birth = new Date(birthday);
    const now = new Date();
    let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
    if (now.getDate() < birth.getDate()) months--;
    return Math.max(6, months);
  };
  const triedFoods = wx.getStorageSync('triedFoods') || [];
  const foodReactions = wx.getStorageSync('foodReactions') || {};
  const safeFoods = triedFoods.filter(f => foodReactions[f] !== '过敏');
  const foodCatMap = { '谷物': [], '蛋白质': [], '蔬菜': [], '水果': [], '海鲜': [], '乳制品': [], '其他': [] };
  safeFoods.forEach(food => {
    const cat = module.exports.getFoodCategory(food);
    if (foodCatMap[cat]) foodCatMap[cat].push(food);
    else foodCatMap['其他'].push(food);
  });
  const planStart = module.exports.getPlanStart();
  const today = new Date();
  today.setHours(0,0,0,0);
  const todayOffset = Math.floor((today - planStart) / (1000*60*60*24));
  // 优先用传入的planFoodsArg，否则用getCurrentPlanFoods
  const planFoods = planFoodsArg && planFoodsArg.length ? planFoodsArg : getCurrentPlanFoods();
  const week = [];
  const babyMonth = getBabyMonth();
  
  for (let i = 0; i < 7; i++) {
    // 正确计算日期
    const currentDate = new Date(today);
    currentDate.setDate(today.getDate() + i);
    const month = currentDate.getMonth() + 1;
    const date = currentDate.getDate();
    
    // 正确计算星期
    const dayNames = ['周日','周一','周二','周三','周四','周五','周六'];
    const dayIndex = currentDate.getDay();
    const dayName = dayNames[dayIndex];
    
    let menu = { day: dayName, date: `${month}月${date}日` };
    const idx = todayOffset + i;
    
    // calendar 新食物
    let calendarFood = '';
    if (planFoods && planFoods[idx] && planFoods[idx].food) {
      calendarFood = planFoods[idx].food;
    }
    
    if (babyMonth <= 6) {
      // 6个月：每天1顿辅食，添加1种食物
      menu.breakfast = calendarFood || safeFoods[i % safeFoods.length] || '-';
      menu.lunch = '';
      menu.dinner = '';
      menu.snack = '';
      menu.snack2 = '';
    } else if (babyMonth <= 8) {
      // 7-8个月：2顿正餐+1顿加餐，每顿正餐需要"粥"+蛋白质+蔬菜+水果
      // 早餐
      let breakfastArr = [];
      ['谷物','蛋白质','蔬菜','水果'].forEach(cat => {
        const arr = foodCatMap[cat];
        if (arr.length) breakfastArr.push(arr[i % arr.length]);
      });
      // 午餐
      let lunchArr = [];
      ['谷物','蛋白质','蔬菜','水果'].forEach(cat => {
        const arr = foodCatMap[cat];
        if (arr.length) lunchArr.push(arr[(i+1) % arr.length]);
      });
      // 加餐
      const snack = foodCatMap['水果'].length ? foodCatMap['水果'][(i+2) % foodCatMap['水果'].length] : 
                   (safeFoods.length ? safeFoods[(i+3) % safeFoods.length] : '');
      
      menu.breakfast = calendarFood || breakfastArr.filter(Boolean).join('+') || '-';
      menu.lunch = lunchArr.filter(Boolean).join('+') || '-';
      menu.dinner = '';
      menu.snack = snack || '-';
      menu.snack2 = '';
    } else if (babyMonth <= 12) {
      // 9-12个月：3顿正餐+2顿加餐，每顿正餐需要"粥/饭"+蛋白质+蔬菜
      // 早餐
      let breakfastArr = [];
      // 确保包含粥/饭
      if (foodCatMap['谷物'].length) {
        breakfastArr.push(foodCatMap['谷物'][i % foodCatMap['谷物'].length]);
      }
      // 添加蛋白质和蔬菜
      ['蛋白质','蔬菜'].forEach(cat => {
        const arr = foodCatMap[cat];
        if (arr.length) breakfastArr.push(arr[i % arr.length]);
      });
      // 午餐
      let lunchArr = [];
      // 确保包含粥/饭
      if (foodCatMap['谷物'].length) {
        lunchArr.push(foodCatMap['谷物'][(i+1) % foodCatMap['谷物'].length]);
      }
      // 添加蛋白质和蔬菜
      ['蛋白质','蔬菜'].forEach(cat => {
        const arr = foodCatMap[cat];
        if (arr.length) lunchArr.push(arr[(i+1) % arr.length]);
      });
      // 晚餐
      let dinnerArr = [];
      // 确保包含粥/饭
      if (foodCatMap['谷物'].length) {
        dinnerArr.push(foodCatMap['谷物'][(i+2) % foodCatMap['谷物'].length]);
      }
      // 添加蛋白质和蔬菜
      ['蛋白质','蔬菜'].forEach(cat => {
        const arr = foodCatMap[cat];
        if (arr.length) dinnerArr.push(arr[(i+2) % arr.length]);
      });
      // 加餐1
      const snack1 = foodCatMap['水果'].length ? foodCatMap['水果'][(i+3) % foodCatMap['水果'].length] : 
                    (safeFoods.length ? safeFoods[(i+4) % safeFoods.length] : '');
      // 加餐2
      const snack2 = foodCatMap['乳制品'].length ? foodCatMap['乳制品'][i % foodCatMap['乳制品'].length] : 
                    (foodCatMap['水果'].length ? foodCatMap['水果'][(i+4) % foodCatMap['水果'].length] : '');
      
      menu.breakfast = calendarFood || breakfastArr.filter(Boolean).join('+') || '-';
      menu.lunch = lunchArr.filter(Boolean).join('+') || '-';
      menu.dinner = dinnerArr.filter(Boolean).join('+') || '-';
      menu.snack = snack1 || '-';
      menu.snack2 = snack2 || '-';
    } else {
      // 1-2岁：3顿正餐+2顿加餐，每顿正餐需要"粥/饭"+蛋白质+蔬菜
      // 早餐
      let breakfastArr = [];
      // 确保包含粥/饭
      if (foodCatMap['谷物'].length) {
        breakfastArr.push(foodCatMap['谷物'][i % foodCatMap['谷物'].length]);
      }
      // 添加蛋白质和蔬菜
      ['蛋白质','蔬菜'].forEach(cat => {
        const arr = foodCatMap[cat];
        if (arr.length) breakfastArr.push(arr[i % arr.length]);
      });
      // 午餐
      let lunchArr = [];
      // 确保包含粥/饭
      if (foodCatMap['谷物'].length) {
        lunchArr.push(foodCatMap['谷物'][(i+1) % foodCatMap['谷物'].length]);
      }
      // 添加蛋白质和蔬菜
      ['蛋白质','蔬菜'].forEach(cat => {
        const arr = foodCatMap[cat];
        if (arr.length) lunchArr.push(arr[(i+1) % arr.length]);
      });
      // 晚餐
      let dinnerArr = [];
      // 确保包含粥/饭
      if (foodCatMap['谷物'].length) {
        dinnerArr.push(foodCatMap['谷物'][(i+2) % foodCatMap['谷物'].length]);
      }
      // 添加蛋白质和蔬菜
      ['蛋白质','蔬菜'].forEach(cat => {
        const arr = foodCatMap[cat];
        if (arr.length) dinnerArr.push(arr[(i+2) % arr.length]);
      });
      // 加餐1
      const snack1 = foodCatMap['水果'].length ? foodCatMap['水果'][(i+3) % foodCatMap['水果'].length] : 
                    (safeFoods.length ? safeFoods[(i+4) % safeFoods.length] : '');
      // 加餐2
      const snack2 = foodCatMap['乳制品'].length ? foodCatMap['乳制品'][i % foodCatMap['乳制品'].length] : 
                    (foodCatMap['水果'].length ? foodCatMap['水果'][(i+4) % foodCatMap['水果'].length] : '');
      
      menu.breakfast = calendarFood || breakfastArr.filter(Boolean).join('+') || '-';
      menu.lunch = lunchArr.filter(Boolean).join('+') || '-';
      menu.dinner = dinnerArr.filter(Boolean).join('+') || '-';
      menu.snack = snack1 || '-';
      menu.snack2 = snack2 || '-';
    }
    
    week.push(menu);
  }
  return week;
}

// === 以下为迁移自 calendar.js 的函数 ===

function getTriedFlag() {
  // 用户是否在tried页选择了“是”
  return wx.getStorageSync('triedFlag') === true;
}
function getTriedFoodsAndAllergy() {
  const triedFoods = wx.getStorageSync('triedFoods') || [];
  const foodReactions = wx.getStorageSync('foodReactions') || {};
  const allergyDates = wx.getStorageSync('allergyDates') || {};
  const allergyMap = {};
  triedFoods.forEach(f => {
    if (foodReactions[f] === '过敏' && allergyDates[f]) {
      allergyMap[f] = allergyDates[f];
    }
  });
  // 调试输出
  // console.log('allergyMap:', allergyMap);
  return {
    triedFoods, // 这些都要排除
    allergyMap
  };
}
function addDays(dateInput, days) {
  let d;
  if (typeof dateInput === 'string') {
    d = new Date(dateInput.replace(/-/g, '/'));
  } else if (dateInput instanceof Date) {
    d = new Date(dateInput.getTime());
  } else {
    throw new Error('addDays: invalid dateInput');
  }
  d.setDate(d.getDate() + days);
  return d;
}
function toDateOnly(d) {
  // 只保留年月日
  const date = new Date(d);
  date.setHours(0,0,0,0);
  return date;
}
function generateSmartPlan(fullPlan, triedFlag, triedFoods, allergyMap, today, calendarYear, calendarMonth) {
  const plan = [];
  let allergyCooldown = {};
  Object.keys(allergyMap).forEach(f => {
    allergyCooldown[f] = addDays(allergyMap[f], 90); // 从14天改为90天（3个月）
  });
  const foodCount = {};
  let planIdx = 0;
  const planStartDate = getPlanStart();

  // 记录需要补尝试的过敏食物
  let allergyRetryQueue = []; // {food, retryDate}
  let allergyRetrySet = new Set(); // 防止重复

  // 计算一个月后的日期
  const oneMonthLater = new Date(planStartDate);
  oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);

  // 调试输出fullPlan
  // console.log('fullPlan:', fullPlan.map(f => f.food));

  // 1. 先生成所有正常食物的排敏计划（不含冷却期内的过敏食物）
  while (planIdx < fullPlan.length) {
    const food = fullPlan[planIdx].food;
    if (!food) {
      plan.push(fullPlan[planIdx]);
      planIdx++;
      continue;
    }
    // 计算当前排敏计划的日期
    const planDate = addDays(planStartDate, planIdx);
    
    // 判断是否在第一个月内（基于具体日期）
    const isFirstMonth = !triedFlag && planDate < oneMonthLater;
    
    // 第一个月内跳过海鲜类食物（对于triedFlag为false的用户）
    if (isFirstMonth && getFoodCategory(food) === '海鲜') {
      planIdx++;
      continue;
    }
    
    // 过敏冷却期内，跳过
    if (allergyCooldown[food]) {
      const cooldownDate = toDateOnly(allergyCooldown[food]);
      if (planDate < cooldownDate) {
        planIdx++;
        continue;
      } else {
        // 只加入一次
        if (!allergyRetrySet.has(food)) {
          allergyRetryQueue.push({ food, retryDate: cooldownDate });
          allergyRetrySet.add(food);
        }
        planIdx++;
        continue;
      }
    }
    // 其他 tried 食物跳过
    if (triedFoods.includes(food)) {
      planIdx++;
      continue;
    }
    // 每个食物只出现3天
    if (foodCount[food] && foodCount[food] >= 3) {
      planIdx++;
      continue;
    }
    plan.push(fullPlan[planIdx]);
    foodCount[food] = (foodCount[food] || 0) + 1;
    planIdx++;
  }

  // 调试输出allergyRetryQueue
  // console.log('allergyRetryQueue:', allergyRetryQueue);

  // 2. 插入所有需要补尝试的过敏食物，每个3天，插入到冷却期结束日后的第一个可插入点，并顺延后续食物
  allergyRetryQueue.forEach(({ food, retryDate }) => {
    // 计算过敏食物重试的日期
    const retryPlanDate = new Date(retryDate);
    
    // 判断是否在第一个月内（基于具体日期）
    const isFirstMonth = !triedFlag && retryPlanDate < oneMonthLater;
    
    // 第一个月内跳过海鲜类食物（对于triedFlag为false的用户）
    if (isFirstMonth && getFoodCategory(food) === '海鲜') {
      return;
    }
    
    let minInsertIdx = Math.max(0, Math.ceil((retryDate - planStartDate) / (1000*60*60*24)));
    let insertIdx = minInsertIdx;
    let maxStep = 2000; // 防止死循环
    // 找到下一个周期边界（即某食物3天周期结束后）
    while (insertIdx < plan.length && maxStep-- > 0) {
      const currFood = plan[insertIdx] && plan[insertIdx].food;
      const nextFood = plan[insertIdx + 1] && plan[insertIdx + 1].food;
      if (!currFood || currFood !== nextFood) {
        insertIdx++;
        break;
      }
      insertIdx++;
    }
    if (maxStep <= 0) {
      console.error('插入点查找超出最大步数，可能死循环！', food, retryDate, insertIdx);
    }
    // 调试输出插入点
    // console.log('插入食物:', food, 'retryDate:', retryDate, 'insertIdx:', insertIdx, 'plan.length:', plan.length);
    plan.splice(insertIdx, 0,
      { food, cat: getFoodCategory(food), subcat: '' },
      { food, cat: getFoodCategory(food), subcat: '' },
      { food, cat: getFoodCategory(food), subcat: '' }
    );
    // 调试输出插入后plan片段
    // console.log('插入后plan片段:', plan.slice(insertIdx-2, insertIdx+5).map(f=>f.food));
  });

  // 补全空位（如果有）
  for (let i = 0; i < plan.length; i++) {
    if (!plan[i]) plan[i] = { food: '', cat: '', subcat: '' };
  }

  return plan;
}

// === fullPlan 生成相关函数和数据 ===

function parseFoodLibraryMd(md) {
  // 解析新版foodlibrary.md，返回大类顺序数组，每类下为小类数组，每小类为食物名数组
  const lines = md.split('\n');
  const cats = [];
  let currentCat = null;
  let currentSub = null;
  lines.forEach(line => {
    const catMatch = line.match(/^([0-9.]*)([\u4e00-\u9fa5]+)：/);
    if (catMatch) {
      currentCat = { name: catMatch[2], subs: [] };
      cats.push(currentCat);
      currentSub = null;
      return;
    }
    const subMatch = line.match(/^\s*-\s*([\u4e00-\u9fa5A-Za-z0-9]+)[:：]/);
    if (subMatch && currentCat) {
      currentSub = { name: subMatch[1], foods: [] };
      currentCat.subs.push(currentSub);
      return;
    }
    const foodMatch = line.match(/^\s*[•·]\s*([\u4e00-\u9fa5A-Za-z0-9/]+)$/);
    if (foodMatch && currentSub) {
      foodMatch[1].split('/').forEach(f => {
        if (f.trim()) currentSub.foods.push(f.trim());
      });
      return;
    }
    // 兼容无小类的食物
    const foodNoSubMatch = line.match(/^\s*-\s*([\u4e00-\u9fa5A-Za-z0-9]+)$/);
    if (foodNoSubMatch && currentCat) {
      if (!currentCat.subs.length) currentCat.subs.push({ name: '', foods: [] });
      currentCat.subs[0].foods.push(foodNoSubMatch[1]);
    }
  });
  // 保留蔬菜、蛋白质、水果、海鲜、谷物五大类
  return cats.filter(c => ['蔬菜','蛋白质','水果','海鲜','谷物'].includes(c.name));
}

function generateFullPlanByCatSub(foodListByCatSub) {
  // 先循环大类，再循环小类，每3天换一个小类，所有小类排完再换大类，直到所有食物排完
  const plan = [];
  // 每大类下每小类的当前索引
  const idxArr = foodListByCatSub.map(catArr => catArr.subs.map(() => 0));
  let remain = foodListByCatSub.reduce((sum, catArr) => sum + catArr.subs.reduce((s, sub) => s + sub.foods.length, 0), 0);
  let catIdx = 0;
  let subIdxArr = foodListByCatSub.map(() => 0); // 当前大类下的小类索引
  while (remain > 0) {
    // 找到下一个有剩余食物的大类
    let foundCat = false;
    for (let tryCat = 0; tryCat < foodListByCatSub.length; tryCat++) {
      const realCatIdx = (catIdx + tryCat) % foodListByCatSub.length;
      const catArr = foodListByCatSub[realCatIdx].subs;
      // 找到下一个有剩余食物的小类
      let foundSub = false;
      for (let trySub = 0; trySub < catArr.length; trySub++) {
        const realSubIdx = (subIdxArr[realCatIdx] + trySub) % catArr.length;
        if (idxArr[realCatIdx][realSubIdx] < catArr[realSubIdx].foods.length) {
          // 该小类还有剩余
          for (let d = 0; d < 3; d++) {
            if (idxArr[realCatIdx][realSubIdx] < catArr[realSubIdx].foods.length) {
              plan.push({
                food: catArr[realSubIdx].foods[idxArr[realCatIdx][realSubIdx]],
                cat: foodListByCatSub[realCatIdx].name,
                subcat: catArr[realSubIdx].name
              });
            } else {
              plan.push({ food: '', cat: foodListByCatSub[realCatIdx].name, subcat: catArr[realSubIdx].name });
            }
          }
          idxArr[realCatIdx][realSubIdx]++;
          subIdxArr[realCatIdx] = (realSubIdx + 1) % catArr.length;
          remain = foodListByCatSub.reduce((sum, catArr, i) => sum + catArr.subs.reduce((s, sub, j) => s + (sub.foods.length - idxArr[i][j]), 0), 0);
          foundSub = true;
          break;
        }
      }
      if (foundSub) {
        catIdx = (realCatIdx + 1) % foodListByCatSub.length;
        foundCat = true;
        break;
      }
    }
    if (!foundCat) break;
  }
  return plan;
}

const foodlibraryMd = `谷物：
  - 米粉
  - 粥/饭
  - 小麦
  - 小米
  - 玉米
蔬菜：
  - 叶菜类：
    • 菠菜
    • 油菜
    • 白菜
    • 娃娃菜
    • 圆白菜
    • 生菜
    • 油麦菜
    • 上海青
    • 包菜
    • 地瓜叶
  
  - 根茎类：
    • 山药
    • 胡萝卜
    • 土豆
    • 萝卜
    • 红薯
    • 芋头
    • 紫薯
  
  - 花科类：
    • 西兰花
    • 菜花
  
  - 茄果类：
    • 番茄
    • 茄子
    • 辣椒
  
  - 荚果类：
    • 豌豆
    • 菜豆
    • 缸豆
    • 毛豆
    • 刀豆
    • 蚕豆
    • 扁豆
    • 四季豆
    • 花生
  
  - 瓜果类：
    • 南瓜
    • 黄瓜
    • 冬瓜
    • 丝瓜
    • 苦瓜
  
  - 菌类：
    • 香菇
    • 口蘑
    • 金针菇
蛋白质：
  - 红肉：
    • 牛肉
    • 猪肉
    • 羊肉
  
  - 白肉：
    • 鸡肉
    • 鸭
    • 鹅
    • 鸽子
  
  - 肝脏：
    • 猪肝
    • 鹅肝
    • 鸡肝
    • 牛肝
  
  - 蛋类：
    • 鸡蛋
    • 鸭蛋
    • 鹅蛋
    • 鸽子蛋
    • 鹌鹑蛋
水果：
  - 仁果类：
    • 苹果
    • 梨
    • 山楂
  
  - 核果类：
    • 桃
    • 李
    • 杏
    • 梅
    • 樱桃
    • 红枣
  
  - 浆果类：
    • 草莓
    • 蓝莓
    • 葡萄
    • 猕猴桃
    • 芒果
  
  - 柑橘类：
    • 橘子
    • 柑
    • 橙
    • 柚子
    • 柠檬
  
  - 瓜果类：
    • 哈密瓜
    • 西瓜
    • 甜瓜
  
  - 特殊排敏类：
    • 香蕉
    • 牛油果
    • 菠萝
    • 荔枝
    • 龙眼
    • 椰子
海鲜：
  - 鱼类：
    • 三文鱼
    • 鲈鱼
    • 鳕鱼
    • 带鱼
  
  - 虾类：
    • 基围虾
    • 龙虾
    • 海虾
  
  - 藻类：
    • 紫菜
    • 海带
    • 海白菜
    • 裙带菜
乳制品：
  - 牛奶
  - 酸奶
  - 黄油`;

function getFullPlanWithCustomFoods() {
  // 获取预设食物库
  const foodListByCatSub = parseFoodLibraryMd(foodlibraryMd);
  
  // 获取自定义食物
  const customFoods = wx.getStorageSync('customFoods') || [];
  
  // 将自定义食物添加到对应的分类中
  customFoods.forEach(food => {
    const category = foodListByCatSub.find(cat => cat.name === food.category);
    if (category) {
      const subCategory = category.subs.find(sub => sub.name === food.subCategory);
      if (subCategory) {
        subCategory.foods.push(food.name);
      } else {
        // 如果子分类不存在，创建新的子分类
        category.subs.push({
          name: food.subCategory,
          foods: [food.name]
        });
      }
    } else {
      // 如果分类不存在，创建新的分类
      foodListByCatSub.push({
        name: food.category,
        subs: [{
          name: food.subCategory,
          foods: [food.name]
        }]
      });
    }
  });
  
  return generateFullPlanByCatSub(foodListByCatSub);
}

function getCurrentPlanFoods(calendarYear, calendarMonth) {
  // 检查是否需要重新生成排敏计划
  let planFoods = wx.getStorageSync('planFoods') || [];
  const customFoods = wx.getStorageSync('customFoods') || [];
  const lastCustomFoodsCount = wx.getStorageSync('lastCustomFoodsCount') || 0;
  const lastAllergyHash = wx.getStorageSync('lastAllergyHash') || '';
  
  // 计算当前过敏状态的哈希值
  const foodReactions = wx.getStorageSync('foodReactions') || {};
  const allergyDates = wx.getStorageSync('allergyDates') || {};
  const currentAllergyHash = JSON.stringify({ foodReactions, allergyDates });
  
  // 获取triedFlag
  const triedFlag = getTriedFlag();
  
  // 计算时间变化，如果超过一个月需要重新生成计划（对于triedFlag为false的用户）
  const timeChanged = !triedFlag && (() => {
    const planStartStr = wx.getStorageSync('planStart');
    if (!planStartStr) return false;
    
    const planStartDate = new Date(planStartStr);
    const todayDate = new Date();
    const oneMonthLater = new Date(planStartDate);
    oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);
    
    return todayDate >= oneMonthLater;
  })();
  
  // 如果自定义食物数量发生变化，过敏状态发生变化，时间变化，或者没有计划，则重新生成
  if (!Array.isArray(planFoods) || planFoods.length === 0 || customFoods.length !== lastCustomFoodsCount || currentAllergyHash !== lastAllergyHash || timeChanged) {
    // 生成新的排敏计划，包含自定义食物
    const today = new Date();
    const { triedFoods, allergyMap } = getTriedFoodsAndAllergy();
    
    // 动态生成包含自定义食物的完整计划
    const fullPlan = getFullPlanWithCustomFoods();
    
    if (!triedFlag) {
      planFoods = [];
      for (let i = 0; i < 3; i++) {
        planFoods.push({ food: '米粉', cat: '谷物', subcat: '' });
      }
      // 将米粉添加到已尝试食物中，避免重复
      const updatedTriedFoods = [...triedFoods, '米粉'];
      const smartPlan = generateSmartPlan(fullPlan, triedFlag, updatedTriedFoods, allergyMap, today, calendarYear, calendarMonth);
      planFoods = planFoods.concat(smartPlan);
    } else {
      planFoods = generateSmartPlan(fullPlan, triedFlag, triedFoods, allergyMap, today, calendarYear, calendarMonth);
    }
    // 保存到本地存储
    wx.setStorageSync('planFoods', planFoods);
    wx.setStorageSync('lastCustomFoodsCount', customFoods.length);
    wx.setStorageSync('lastAllergyHash', currentAllergyHash);
  }
  return planFoods;
}

module.exports = {
  getPlanStart,
  getFoodCategory,
  getFoodAllergyLevel,
  getAllFoods,
  generateWeekMenu,
  getCurrentPlanFoods,
  getFullPlanWithCustomFoods,
  parseFoodLibraryMd,
  foodlibraryMd
}; 