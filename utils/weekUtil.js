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
    '三文鱼','鲈鱼','鳕鱼','基围虾','龙虾','海虾','紫菜','海带','海白菜','裙带菜','梭子蟹','青蟹','毛蟹','红蟹','扇贝','青口','蛏子','生蚝'
  ].includes(food)) return '海鲜';
  if ([
    '牛奶','酸奶','黄油'
  ].includes(food)) return '乳制品';
  return '未知';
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
  const foodDates = wx.getStorageSync('foodDates') || {};
  const allergyMap = {};
  // 只要过敏且有日期，才加入allergyMap
  triedFoods.forEach(f => {
    if (foodReactions[f] === '过敏' && foodDates[f]) {
      allergyMap[f] = foodDates[f];
    }
  });
  // 只要在 triedFoods 里，默认都要排除，除非是过敏且有日期的，允许14天后重新出现
  return {
    triedFoods, // 这些都要排除
    allergyMap
  };
}
function addDays(dateStr, days) {
  const d = new Date(dateStr.replace(/-/g, '/'));
  d.setDate(d.getDate() + days);
  return d;
}
function toDateOnly(d) {
  // 只保留年月日
  const date = new Date(d);
  date.setHours(0,0,0,0);
  return date;
}
function generateSmartPlan(fullPlan, triedFlag, triedFoods, allergyMap, today) {
  const plan = [];
  let allergyCooldown = {};
  Object.keys(allergyMap).forEach(f => {
    allergyCooldown[f] = addDays(allergyMap[f], 14);
  });
  const foodCount = {};
  let planIdx = 0;
  const todayDate = toDateOnly(today);
  
  // 按致敏等级分组食物
  const lowAllergyFoods = [];
  const normalAllergyFoods = [];
  const highAllergyFoods = [];
  
  while (planIdx < fullPlan.length) {
    const food = fullPlan[planIdx].food;
    if (!food) {
      plan.push(fullPlan[planIdx]);
      planIdx++;
      continue;
    }
    
    // 检查是否应该排除这个食物
    let shouldExclude = false;
    if (triedFoods.includes(food)) {
      if (allergyCooldown[food]) {
        const cooldownDate = toDateOnly(allergyCooldown[food]);
        if (todayDate < cooldownDate) {
          shouldExclude = true;
        }
      } else {
        shouldExclude = true;
      }
    }
    
    if (!shouldExclude) {
      // 按致敏等级分组
      const allergyLevel = getFoodAllergyLevel(food);
      const foodItem = { ...fullPlan[planIdx], allergyLevel };
      
      if (allergyLevel === 'low') {
        lowAllergyFoods.push(foodItem);
      } else if (allergyLevel === 'normal') {
        normalAllergyFoods.push(foodItem);
      } else {
        highAllergyFoods.push(foodItem);
      }
    }
    
    planIdx++;
  }
  
  // 按优先级顺序添加食物：低致敏 -> 正常 -> 高致敏
  const priorityOrder = [...lowAllergyFoods, ...normalAllergyFoods, ...highAllergyFoods];
  
  // 生成最终计划
  priorityOrder.forEach(foodItem => {
    const food = foodItem.food;
    if (!foodCount[food] || foodCount[food] < 3) {
      plan.push(foodItem);
      foodCount[food] = (foodCount[food] || 0) + 1;
    }
  });
  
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
  
  - 虾类：
    • 基围虾
    • 龙虾
    • 海虾
  
  - 藻类：
    • 紫菜
    • 海带
    • 海白菜
    • 裙带菜
  
  - 蟹类：
    • 梭子蟹
    • 青蟹
    • 毛蟹
    • 红蟹
  
  - 贝类：
    • 扇贝
    • 青口
    • 蛏子
    • 生蚝
乳制品：
  - 牛奶
  - 酸奶
  - 黄油`;

const foodListByCatSub = parseFoodLibraryMd(foodlibraryMd);
const fullPlan = generateFullPlanByCatSub(foodListByCatSub);

function getCurrentPlanFoods() {
  // 暂时强制重新生成排敏计划以应用致敏等级逻辑
  // let planFoods = wx.getStorageSync('planFoods') || [];
  
  // 强制重新生成
  let planFoods = [];
  
  if (planFoods.length === 0) {
    // 如果没有本地存储的计划，则生成新的
    const today = new Date();
    const triedFlag = getTriedFlag();
    const { triedFoods, allergyMap } = getTriedFoodsAndAllergy();
    
    if (!triedFlag) {
      for (let i = 0; i < 3; i++) {
        planFoods.push({ food: '米粉', cat: '谷物', subcat: '' });
      }
      const smartPlan = generateSmartPlan(fullPlan, triedFlag, triedFoods, allergyMap, today);
      planFoods = planFoods.concat(smartPlan);
    } else {
      planFoods = generateSmartPlan(fullPlan, triedFlag, triedFoods, allergyMap, today);
    }
    
    // 保存到本地存储
    wx.setStorageSync('planFoods', planFoods);
  }
  
  return planFoods;
}

module.exports = {
  getPlanStart,
  getFoodCategory,
  getFoodAllergyLevel,
  generateWeekMenu,
  getCurrentPlanFoods,
  fullPlan,
  parseFoodLibraryMd,
  foodlibraryMd
}; 