// 简单食物库（可与calendar页共用）
const breakfastFoods = ['南瓜粥', '小米粥', '米粉', '苹果泥', '西兰花泥', '香蕉泥', '梨泥'];
const lunchFoods = ['鸡肉胡萝卜泥', '牛肉土豆泥', '米粉', '鸡蛋羹', '牛肉粥', '南瓜粥', '西兰花泥'];
const snackFoods = ['香蕉', '苹果', '梨', '酸奶'];

const weekUtil = require('../../utils/weekUtil.js');

function getDateStr(offset) {
  // 以计划开始日为基准
  const planStartStr = wx.getStorageSync('planStart');
  const base = planStartStr ? new Date(planStartStr) : new Date();
  base.setHours(0,0,0,0);
  const d = new Date(base); // 每次都新建一个对象
  d.setDate(d.getDate() + offset);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

function getBabyMonth() {
  const birthday = wx.getStorageSync('birthday');
  if (!birthday) return 6;
  const birth = new Date(birthday);
  const now = new Date();
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months--;
  return Math.max(6, months);
}

function getTriedFoods() {
  const triedFoods = wx.getStorageSync('triedFoods') || [];
  const foodReactions = wx.getStorageSync('foodReactions') || {};
  return triedFoods.filter(f => foodReactions[f] !== '过敏');
}

function getCalendarNewFood(offset) {
  // 使用weekUtil的getCurrentPlanFoods获取包含自定义食物的计划
  try {
    const planFoods = weekUtil.getCurrentPlanFoods();
    const today = new Date();
    const idx = offset;
    if (planFoods && planFoods[idx] && planFoods[idx].food) {
      return planFoods[idx].food;
    }
  } catch(e) {}
  return '';
}

function generateBuyList(weekMenu) {
  // 获取用户设置的餐次
  const selectedMeals = wx.getStorageSync('selectedMeals') || ['breakfast', 'lunch', 'dinner', 'snack'];
  
  // 汇总所有餐次食物，去重
  const allFoods = [];
  weekMenu.forEach(day => {
    selectedMeals.forEach(meal => {
      if (day[meal]) {
        // 拆分组合菜
        day[meal].split('+').forEach(f => {
          if (f && f !== '-') allFoods.push(f.trim());
        });
      }
    });
  });
  const uniqueFoods = Array.from(new Set(allFoods.filter(Boolean)));
  // 按类别分组
  const foodCatMap = { '谷物': [], '蛋白质': [], '蔬菜': [], '水果': [], '海鲜': [], '乳制品': [], '其他': [] };
  uniqueFoods.forEach(food => {
    const cat = weekUtil.getFoodCategory(food);
    if (foodCatMap[cat]) foodCatMap[cat].push(food);
    else foodCatMap['其他'].push(food);
  });
  // 生成清单
  const buyList = Object.keys(foodCatMap).map(cat => ({
    cat,
    items: foodCatMap[cat].filter(Boolean).join('、')
  })).filter(item => item.items && item.items.trim() !== '');
  return buyList;
}

function generateWeekMenuFromBuyList(buyList) {
  const foodCatMap = {};
  buyList.forEach(item => {
    foodCatMap[item.cat] = item.items.split('、').filter(food => food && food.trim() !== '');
  });
  const getBabyMonth = function() {
    const birthday = wx.getStorageSync('birthday');
    if (!birthday) return 6;
    const birth = new Date(birthday);
    const now = new Date();
    let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
    if (now.getDate() < birth.getDate()) months--;
    return Math.max(6, months);
  };
  const planStart = weekUtil.getPlanStart();
  const today = new Date();
  today.setHours(0,0,0,0);
  const todayOffset = Math.floor((today - planStart) / (1000*60*60*24));
  const planFoods = weekUtil.getCurrentPlanFoods();
  const week = [];
  const babyMonth = getBabyMonth();
  function getMF(m) {
    if (m <= 6) return ['米糊'];
    if (m <= 8) return ['米糊','粥','米糊','粥','碎碎面','米糊','粥'];
    if (m <= 10) return ['粥','面条','蒸糕','粥','面条','蒸糕','粥'];
    if (m <= 12) return ['松饼','烩饭','面条','蒸糕','烩饭','粥','面条'];
    return ['松饼','烩饭','面条','蒸糕','馄饨','烩饭','面条'];
  }
  function pk(arr, s) { return arr && arr.length ? arr[s % arr.length] : ''; }
  const mp = [].concat(foodCatMap['蛋白质']||[], foodCatMap['海鲜']||[]);
  const vp = foodCatMap['蔬菜']||[];
  const fp = foodCatMap['水果']||[];
  const dp = foodCatMap['乳制品']||[];
  const gp = foodCatMap['谷物']||[];
  const mf = getMF(babyMonth);
  function bm(form, ms, vs, exM, exV) {
    let meat = pk(mp, ms), vege = pk(vp, vs);
    if (meat && exM && exM.includes(meat) && mp.length > 1) {
      for (let t=1;t<mp.length;t++) { const c=pk(mp,ms+t); if(!exM.includes(c)){meat=c;break;} }
    }
    if (vege && exV && exV.includes(vege) && vp.length > 1) {
      for (let t=1;t<vp.length;t++) { const c=pk(vp,vs+t); if(!exV.includes(c)){vege=c;break;} }
    }
    const parts = [meat, vege].filter(Boolean).join('');
    if (parts) return {text: parts+form, meat, vege};
    return {text: form||'-', meat:'', vege:''};
  }
  for (let i = 0; i < 7; i++) {
    const cd = new Date(today); cd.setDate(today.getDate() + i);
    const dn = ['周日','周一','周二','周三','周四','周五','周六'];
    let menu = { day: dn[cd.getDay()], date: `${cd.getMonth()+1}月${cd.getDate()}日` };
    const idx = todayOffset + i;
    let cf = ''; if (planFoods&&planFoods[idx]&&planFoods[idx].food) cf = planFoods[idx].food;
    const form = mf[i % mf.length];
    const form2 = mf[(i+3) % mf.length];
    const form3 = mf[(i+5) % mf.length];
    if (babyMonth <= 6) {
      menu.breakfast = cf || pk(gp,i) || '米糊';
      menu.lunch=''; menu.dinner=''; menu.snack=''; menu.snack2='';
    } else if (babyMonth <= 8) {
      menu.breakfast = '喝奶';
      const lc = bm(form, i, i, [], []);
      menu.lunch = lc.text;
      const dn2 = bm(form2, i+1, i+2, [lc.meat], [lc.vege]);
      menu.dinner = dn2.text;
      if (cf) { if (i%2===0) menu.lunch+='+'+cf; else menu.dinner+='+'+cf; }
      menu.snack = pk(fp, i+2)||'-'; menu.snack2 = '';
    } else {
      const bk = bm(form, i, i, [], []);
      menu.breakfast = bk.text;
      const lc = bm(form2, i+2, i+3, [bk.meat], [bk.vege]);
      menu.lunch = lc.text;
      const dn2 = bm(form3, i+4, i+1, [bk.meat,lc.meat], [bk.vege,lc.vege]);
      menu.dinner = dn2.text;
      if (cf) { const s=i%3; if(s===0) menu.breakfast+='+'+cf; else if(s===1) menu.lunch+='+'+cf; else menu.dinner+='+'+cf; }
      menu.snack = pk(fp, i+3)||'-';
      menu.snack2 = pk(dp, i) || pk(fp, i+5) || '-';
    }
    week.push(menu);
  }
  return week;
}

function getCurrentWeekKey() {
  // 以计划开始日为基准，返回本周的唯一key（如2024-07-01）
  const planStartStr = wx.getStorageSync('planStart');
  const base = planStartStr ? new Date(planStartStr) : new Date();
  base.setHours(0,0,0,0);
  const today = new Date();
  today.setHours(0,0,0,0);
  // 计算今天是第几周
  const days = Math.floor((today - base) / (1000*60*60*24));
  const weekNum = Math.floor(days / 7);
  // 以计划开始日+weekNum*7天为本周key
  const weekStart = new Date(base);
  weekStart.setDate(base.getDate() + weekNum * 7);
  return `${weekStart.getFullYear()}-${weekStart.getMonth()+1}-${weekStart.getDate()}`;
}

function getCurrentWeekPlanFoods() {
  const planFoods = weekUtil.getCurrentPlanFoods();
  const today = new Date();
  const planStart = weekUtil.getPlanStart();
  const todayOffset = Math.floor((today - planStart) / (1000*60*60*24));
  
  const weekPlanFoods = [];
  for (let i = 0; i < 7; i++) {
    const idx = todayOffset + i;
    if (planFoods && planFoods[idx] && planFoods[idx].food) {
      weekPlanFoods.push(planFoods[idx].food);
    }
  }
  return weekPlanFoods;
}

Page({
  data: {
    weekDays: ['周一','周二','周三','周四','周五','周六','周日'],
    currentDay: 0,
    weekMenu: [],
    rawWeekMenu: [], // 未过滤的完整食谱（用于编辑保存）
    buyList: [],
    triedFoods: [],
    // 单餐编辑
    showMealEdit: false,
    mealEditInfo: null,
    showSingleReplace: false,
    singleReplaceInfo: null,
    singleReplaceOptions: [],
  },
  onLoad() {
    this.refreshMenus();
  },
  onShow() {
    this.refreshMenus();
  },
  refreshMenus() {
    const weekKey = getCurrentWeekKey();
    // 优先使用保存的自定义完整食谱
    const allCustomMenu = wx.getStorageSync('customWeekMenuAll') || {};
    const customMenu = allCustomMenu[weekKey];
    let weekMenu, buyList;
    if (customMenu) {
      weekMenu = customMenu;
      buyList = generateBuyList(weekMenu);
    } else {
      const allCustom = wx.getStorageSync('customBuyListAll') || {};
      const customBuyList = allCustom[weekKey];
      if (customBuyList) {
        weekMenu = generateWeekMenuFromBuyList(customBuyList);
        buyList = generateBuyList(weekMenu);
      } else {
        const planFoods = wx.getStorageSync('planFoods') || [];
        weekMenu = weekUtil.generateWeekMenu(planFoods);
        buyList = generateBuyList(weekMenu);
      }
    }
    
    // 根据用户设置的餐次过滤显示
    const selectedMeals = wx.getStorageSync('selectedMeals') || ['breakfast', 'lunch', 'dinner', 'snack'];
    
    const filteredWeekMenu = weekMenu.map(day => {
      const filteredDay = { day: day.day, date: day.date };
      selectedMeals.forEach(meal => {
        if (day[meal]) {
          filteredDay[meal] = day[meal];
        }
      });
      return filteredDay;
    });
    
    const triedFoods = getTriedFoods();
    this.setData({ weekMenu: filteredWeekMenu, rawWeekMenu: weekMenu, buyList, triedFoods });
  },
  // ====== 单餐食材编辑 ======
  stopBubble() {},
  
  // 解析一餐内容中的食材，如 "鸡肉胡萝卜粥+山药" -> [{name:'鸡肉',cat},{name:'胡萝卜',cat},{name:'山药',cat}]
  _parseMealIngredients(mealValue) {
    if (!mealValue || mealValue === '-' || mealValue === '喝奶') return [];
    const safeFoods = getTriedFoods();
    const allFoods = weekUtil.getAllFoods ? weekUtil.getAllFoods() : safeFoods;
    // 先按+拆分
    const parts = mealValue.split('+');
    const result = [];
    parts.forEach(part => {
      const p = part.trim();
      if (!p) return;
      // 尝试从中提取已知食材名
      let found = false;
      // 按长度从长到短匹配，避免"鸡"匹配"鸡肉"
      const sortedFoods = safeFoods.slice().sort((a,b) => b.length - a.length);
      let remaining = p;
      sortedFoods.forEach(food => {
        if (remaining.includes(food)) {
          result.push({ name: food, cat: weekUtil.getFoodCategory(food) });
          remaining = remaining.replace(food, '');
          found = true;
        }
      });
      // 剩余部分（做法名如"粥""面条""蒸糕"）不加入食材列表
    });
    return result;
  },
  
  onMealTap(e) {
    const { day, meal, value } = e.currentTarget.dataset;
    if (!value || value === '-' || value === '喝奶') return;
    
    const mealLabels = { breakfast: '早餐', lunch: '午餐', dinner: '晚餐', snack: '加餐1', snack2: '加餐2' };
    const dayData = this.data.weekMenu[day];
    const ingredients = this._parseMealIngredients(value);
    
    if (ingredients.length === 0) {
      wx.showToast({ title: '该餐没有可修改的食材', icon: 'none' });
      return;
    }
    
    this.setData({
      showMealEdit: true,
      mealEditInfo: {
        dayIndex: day,
        meal: meal,
        dayLabel: dayData.day + ' ' + dayData.date,
        mealLabel: mealLabels[meal] || meal,
        currentValue: value,
        ingredients: ingredients
      }
    });
  },
  
  onCancelMealEdit() {
    this.setData({ showMealEdit: false, mealEditInfo: null });
  },
  
  onReplaceSingleFood(e) {
    const idx = e.currentTarget.dataset.index;
    const info = this.data.mealEditInfo;
    const oldFood = info.ingredients[idx].name;
    const oldCat = info.ingredients[idx].cat;
    
    // 获取同分类的已排敏食材
    const safeFoods = getTriedFoods();
    const options = safeFoods.filter(f => {
      return weekUtil.getFoodCategory(f) === oldCat && f !== oldFood;
    });
    
    this.setData({
      showSingleReplace: true,
      singleReplaceInfo: { 
        ingredientIndex: idx,
        oldFood: oldFood, 
        oldCat: oldCat 
      },
      singleReplaceOptions: options
    });
  },
  
  onCancelSingleReplace() {
    this.setData({ showSingleReplace: false, singleReplaceInfo: null, singleReplaceOptions: [] });
  },
  
  onConfirmSingleReplace(e) {
    const newFood = e.currentTarget.dataset.food;
    const { ingredientIndex, oldFood } = this.data.singleReplaceInfo;
    const info = this.data.mealEditInfo;
    
    // 在当前餐的原始值中替换食材
    let newValue = info.currentValue.replace(oldFood, newFood);
    
    // 更新weekMenu
    const weekMenu = this.data.weekMenu.slice();
    weekMenu[info.dayIndex] = { ...weekMenu[info.dayIndex] };
    weekMenu[info.dayIndex][info.meal] = newValue;
    
    // 更新rawWeekMenu
    const rawWeekMenu = this.data.rawWeekMenu.slice();
    rawWeekMenu[info.dayIndex] = { ...rawWeekMenu[info.dayIndex] };
    rawWeekMenu[info.dayIndex][info.meal] = newValue;
    
    // 保存到本周自定义数据
    this._saveWeekCustom(rawWeekMenu);
    
    // 更新ingredient列表
    const ingredients = info.ingredients.slice();
    ingredients[ingredientIndex] = { name: newFood, cat: weekUtil.getFoodCategory(newFood) };
    
    // 重新生成购物清单
    const buyList = generateBuyList(rawWeekMenu);
    
    this.setData({
      weekMenu,
      rawWeekMenu,
      buyList,
      showSingleReplace: false,
      singleReplaceInfo: null,
      singleReplaceOptions: [],
      mealEditInfo: {
        ...info,
        currentValue: newValue,
        ingredients: ingredients
      }
    });
    
    wx.showToast({ title: '已替换', icon: 'success', duration: 1000 });
  },
  
  _saveWeekCustom(rawWeekMenu) {
    // 从rawWeekMenu反向生成buyList并保存为自定义
    const buyList = generateBuyList(rawWeekMenu);
    const weekKey = getCurrentWeekKey();
    let allCustom = wx.getStorageSync('customBuyListAll') || {};
    allCustom[weekKey] = buyList;
    wx.setStorageSync('customBuyListAll', allCustom);
    // 同时保存完整的weekMenu自定义
    let allCustomMenu = wx.getStorageSync('customWeekMenuAll') || {};
    allCustomMenu[weekKey] = rawWeekMenu;
    wx.setStorageSync('customWeekMenuAll', allCustomMenu);
  },
  onShare() {
    // 生成购物清单文本
    let shoppingListText = '食材购买清单：\n';
    this.data.buyList.forEach(item => {
      shoppingListText += `${item.cat}：${item.items}\n`;
    });
    
    // 复制到剪贴板
    wx.setClipboardData({
      data: shoppingListText,
      success: () => {
        wx.showToast({ 
          title: '已复制购物清单', 
          icon: 'success',
          duration: 2000
        });
      },
      fail: () => {
        wx.showToast({ 
          title: '复制失败', 
          icon: 'none',
          duration: 2000
        });
      }
    });
  }
}); 