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
  // 将 buyList 转为 foodCatMap
  const foodCatMap = {};
  buyList.forEach(item => {
    foodCatMap[item.cat] = item.items.split('、').filter(food => food && food.trim() !== '');
  });
  
  // 获取宝宝月龄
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
      const allFoods = Object.values(foodCatMap).flat();
      menu.breakfast = calendarFood || allFoods[i % allFoods.length] || '-';
      menu.lunch = '';
      menu.dinner = '';
      menu.snack = '';
      menu.snack2 = '';
    } else if (babyMonth <= 8) {
      // 7-8个月：2顿正餐+1顿加餐，每顿正餐需要"粥"+蛋白质+蔬菜+水果
      // 早餐
      let breakfastArr = [];
      ['谷物','蛋白质','蔬菜','水果'].forEach(cat => {
        const arr = foodCatMap[cat] || [];
        if (arr.length) breakfastArr.push(arr[i % arr.length]);
      });
      // 午餐
      let lunchArr = [];
      ['谷物','蛋白质','蔬菜','水果'].forEach(cat => {
        const arr = foodCatMap[cat] || [];
        if (arr.length) lunchArr.push(arr[(i+1) % arr.length]);
      });
      // 加餐
      const snack = foodCatMap['水果'] && foodCatMap['水果'].length ? 
                   foodCatMap['水果'][(i+2) % foodCatMap['水果'].length] : 
                   (Object.values(foodCatMap).flat().length ? 
                    Object.values(foodCatMap).flat()[(i+3) % Object.values(foodCatMap).flat().length] : '');
      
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
      if (foodCatMap['谷物'] && foodCatMap['谷物'].length) {
        breakfastArr.push(foodCatMap['谷物'][i % foodCatMap['谷物'].length]);
      }
      // 添加蛋白质和蔬菜
      ['蛋白质','蔬菜'].forEach(cat => {
        const arr = foodCatMap[cat] || [];
        if (arr.length) breakfastArr.push(arr[i % arr.length]);
      });
      // 午餐
      let lunchArr = [];
      // 确保包含粥/饭
      if (foodCatMap['谷物'] && foodCatMap['谷物'].length) {
        lunchArr.push(foodCatMap['谷物'][(i+1) % foodCatMap['谷物'].length]);
      }
      // 添加蛋白质和蔬菜
      ['蛋白质','蔬菜'].forEach(cat => {
        const arr = foodCatMap[cat] || [];
        if (arr.length) lunchArr.push(arr[(i+1) % arr.length]);
      });
      // 晚餐
      let dinnerArr = [];
      // 确保包含粥/饭
      if (foodCatMap['谷物'] && foodCatMap['谷物'].length) {
        dinnerArr.push(foodCatMap['谷物'][(i+2) % foodCatMap['谷物'].length]);
      }
      // 添加蛋白质和蔬菜
      ['蛋白质','蔬菜'].forEach(cat => {
        const arr = foodCatMap[cat] || [];
        if (arr.length) dinnerArr.push(arr[(i+2) % arr.length]);
      });
      // 加餐1
      const snack1 = foodCatMap['水果'] && foodCatMap['水果'].length ? 
                     foodCatMap['水果'][(i+3) % foodCatMap['水果'].length] : 
                     (Object.values(foodCatMap).flat().length ? 
                      Object.values(foodCatMap).flat()[(i+4) % Object.values(foodCatMap).flat().length] : '');
      // 加餐2
      const snack2 = foodCatMap['乳制品'] && foodCatMap['乳制品'].length ? 
                     foodCatMap['乳制品'][i % foodCatMap['乳制品'].length] : 
                     (foodCatMap['水果'] && foodCatMap['水果'].length ? 
                      foodCatMap['水果'][(i+4) % foodCatMap['水果'].length] : '');
      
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
      if (foodCatMap['谷物'] && foodCatMap['谷物'].length) {
        breakfastArr.push(foodCatMap['谷物'][i % foodCatMap['谷物'].length]);
      }
      // 添加蛋白质和蔬菜
      ['蛋白质','蔬菜'].forEach(cat => {
        const arr = foodCatMap[cat] || [];
        if (arr.length) breakfastArr.push(arr[i % arr.length]);
      });
      // 午餐
      let lunchArr = [];
      // 确保包含粥/饭
      if (foodCatMap['谷物'] && foodCatMap['谷物'].length) {
        lunchArr.push(foodCatMap['谷物'][(i+1) % foodCatMap['谷物'].length]);
      }
      // 添加蛋白质和蔬菜
      ['蛋白质','蔬菜'].forEach(cat => {
        const arr = foodCatMap[cat] || [];
        if (arr.length) lunchArr.push(arr[(i+1) % arr.length]);
      });
      // 晚餐
      let dinnerArr = [];
      // 确保包含粥/饭
      if (foodCatMap['谷物'] && foodCatMap['谷物'].length) {
        dinnerArr.push(foodCatMap['谷物'][(i+2) % foodCatMap['谷物'].length]);
      }
      // 添加蛋白质和蔬菜
      ['蛋白质','蔬菜'].forEach(cat => {
        const arr = foodCatMap[cat] || [];
        if (arr.length) dinnerArr.push(arr[(i+2) % arr.length]);
      });
      // 加餐1
      const snack1 = foodCatMap['水果'] && foodCatMap['水果'].length ? 
                     foodCatMap['水果'][(i+3) % foodCatMap['水果'].length] : 
                     (Object.values(foodCatMap).flat().length ? 
                      Object.values(foodCatMap).flat()[(i+4) % Object.values(foodCatMap).flat().length] : '');
      // 加餐2
      const snack2 = foodCatMap['乳制品'] && foodCatMap['乳制品'].length ? 
                     foodCatMap['乳制品'][i % foodCatMap['乳制品'].length] : 
                     (foodCatMap['水果'] && foodCatMap['水果'].length ? 
                      foodCatMap['水果'][(i+4) % foodCatMap['水果'].length] : '');
      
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
    buyList: [],
    triedFoods: [],
    showEditModal: false,
    editBuyList: [],
    allSafeFoods: [],
    replaceTarget: null,
    showReplacePicker: false,
    replaceOptions: [],
    btnEditDisabled: false,
    editTip: ''
  },
  onLoad() {
    this.refreshMenus();
  },
  onShow() {
    this.refreshMenus();
  },
  refreshMenus() {
    // 只对本周生效
    const weekKey = getCurrentWeekKey();
    const allCustom = wx.getStorageSync('customBuyListAll') || {};
    const customBuyList = allCustom[weekKey];
    let weekMenu, buyList;
    if (customBuyList) {
      weekMenu = generateWeekMenuFromBuyList(customBuyList);
      buyList = generateBuyList(weekMenu);
    } else {
      const planFoods = wx.getStorageSync('planFoods') || [];
      weekMenu = weekUtil.generateWeekMenu(planFoods);
      buyList = generateBuyList(weekMenu);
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
    this.setData({ weekMenu: filteredWeekMenu, buyList, triedFoods, btnEditDisabled: false });
  },
  onEditBuyList() {
    if (this.data.btnEditDisabled) return;
    this.setData({ btnEditDisabled: true });
    const editBuyList = this.data.buyList.map(item => ({
      cat: item.cat,
      itemsArr: item.items
        .split('、')
        .filter(food => food && food.trim() !== '')
        .map(food => ({ name: food, deleted: false }))
    }));
    
    const triedFoods = getTriedFoods();
    const foodReactions = wx.getStorageSync('foodReactions') || {};
    const safeFoods = triedFoods.filter(f => foodReactions[f] !== '过敏');
    this.setData({
      showEditModal: true,
      editBuyList,
      allSafeFoods: safeFoods,
      editTip: '此处修改仅影响本周购物清单，不会影响排敏日历哦'
    });
    setTimeout(() => {
      this.setData({ btnEditDisabled: false });
    }, 1000); // 防止多次点击
  },
  onDeleteFood(e) {
    const { cat, index } = e.currentTarget.dataset;
    const weekPlanFoods = getCurrentWeekPlanFoods();
    const foodName = this.data.editBuyList.find(item => item.cat === cat).itemsArr[index].name;
    
    if (weekPlanFoods.includes(foodName)) {
      wx.showToast({
        title: '这是本周计划排敏的食物哦',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    
    const editBuyList = this.data.editBuyList.map(item => {
      if (item.cat === cat) {
        const arr = item.itemsArr.slice();
        arr[index].deleted = !arr[index].deleted;
        return { ...item, itemsArr: arr };
      }
      return item;
    });
    this.setData({ editBuyList });
  },
  onReplaceFood(e) {
    const { cat, index } = e.currentTarget.dataset;
    
    const currentItem = this.data.editBuyList.find(item => item.cat === cat);
    
    if (currentItem && currentItem.itemsArr[index].deleted) return; // 已删除的不允许替换
    
    // 排除当前要替换的食物，而不是所有同分类食物
    const currentFoodName = currentItem.itemsArr[index].name;
    
    // 检查是否为本周排敏食物
    const weekPlanFoods = getCurrentWeekPlanFoods();
    if (weekPlanFoods.includes(currentFoodName)) {
      wx.showToast({
        title: '这个是本周排敏食物，不建议替换',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    
    const triedFoods = getTriedFoods();
    
    const foodReactions = wx.getStorageSync('foodReactions') || {};
    const safeFoods = triedFoods.filter(f => foodReactions[f] !== '过敏');
    
    // 按分类过滤食物，只排除当前要替换的食物
    const options = safeFoods.filter(f => {
      const foodCat = weekUtil.getFoodCategory(f);
      return foodCat === cat && f !== currentFoodName;
    });
    
    if (options.length === 0) {
      wx.showToast({
        title: '暂无可替换的同类食物',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    
    this.setData({
      replaceTarget: { cat, index },
      showReplacePicker: true,
      replaceOptions: options
    });
  },
  onSelectReplaceOption(e) {
    const food = e.currentTarget.dataset.food;
    const { cat, index } = this.data.replaceTarget;
    const editBuyList = this.data.editBuyList.map(item => {
      if (item.cat === cat) {
        const arr = item.itemsArr.slice();
        arr[index] = { name: food, deleted: false };
        return { ...item, itemsArr: arr };
      }
      return item;
    });
    this.setData({ editBuyList, showReplacePicker: false, replaceTarget: null });
  },
  onCancelReplace() {
    this.setData({ showReplacePicker: false, replaceTarget: null });
  },
  onSaveEdit() {
    const customBuyList = this.data.editBuyList.map(item => ({
      cat: item.cat,
      items: item.itemsArr.filter(f => !f.deleted).map(f => f.name).join('、')
    })).filter(item => item.items && item.items.trim() !== '');
    
    // 存储到本周key
    const weekKey = getCurrentWeekKey();
    let allCustom = wx.getStorageSync('customBuyListAll') || {};
    allCustom[weekKey] = customBuyList;
    wx.setStorageSync('customBuyListAll', allCustom);
    this.setData({ showEditModal: false });
    this.refreshMenus();
  },
  onCancelEdit() {
    this.setData({ showEditModal: false });
  },
  onDayTab(e) {
    this.setData({ currentDay: e.currentTarget.dataset.index });
  },
  onExport() {
    wx.showToast({ title: '导出图片功能开发中', icon: 'none' });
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