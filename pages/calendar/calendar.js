// 解析食物库.md内容为foods数组
const { parseFoodLibraryMd, foodlibraryMd, getCurrentPlanFoods } = require('../../utils/weekUtil.js');

const categoryColorMap = {
  '蛋白质': '#ffeaea',
  '蔬菜': '#e8fbe2',
  '水果': '#fff3e0',
  '谷物': '#fffbe6',
  '海鲜': '#e6f7ff',
  '乳制品': '#f3e6ff',
  '未知': '#f4f4f4'
};

function getFoodCategory(food) {
  // 简单分类查找
  if (!food) return '未知';
  
  // 检查自定义食物
  const customFoods = wx.getStorageSync('customFoods') || [];
  const customFood = customFoods.find(f => f.name === food);
  if (customFood) {
    return customFood.category;
  }
  
  // 检查预设食物
  if (['米粉','小麦','糯米','面条','馒头','黑米','粥/饭','小米','玉米'].includes(food)) return '谷物';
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
  const { parseFoodLibraryMd, foodlibraryMd } = require('../../utils/weekUtil.js');
  const foodListByCatSub = parseFoodLibraryMd(foodlibraryMd);
  const allFoods = [];
  foodListByCatSub.forEach(category => {
    category.subs.forEach(subcat => {
      subcat.foods.forEach(food => { 
        allFoods.push(food);
      });
    });
  });
  
  // 添加自定义食物
  const customFoods = wx.getStorageSync('customFoods') || [];
  customFoods.forEach(food => {
    allFoods.push(food.name);
  });
  
  return allFoods;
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
  const today = new Date();
  const triedFlag = getTriedFlag();
  const { triedFoods, allergyMap } = getTriedFoodsAndAllergy();
  let planFoods = [];
  
  // 动态生成包含自定义食物的完整计划
  const fullPlan = getFullPlanWithCustomFoods();
  
  if (!triedFlag) {
    for (let i = 0; i < 3; i++) {
      planFoods.push({ food: '米粉', cat: '谷物', subcat: '' });
    }
    const smartPlan = generateSmartPlan(fullPlan, triedFlag, triedFoods, allergyMap, today, calendarYear, calendarMonth);
    planFoods = planFoods.concat(smartPlan);
  } else {
    planFoods = generateSmartPlan(fullPlan, triedFlag, triedFoods, allergyMap, today, calendarYear, calendarMonth);
  }
  return planFoods;
}

module.exports = {
  getCurrentPlanFoods,
  getFullPlanWithCustomFoods,
  // ...如有其它需要导出的函数可补充...
};

function getTriedFlag() {
  // 用户是否在tried页选择了“是”
  return wx.getStorageSync('triedFlag') === true;
}
function getTriedFoodsAndAllergy() {
  const triedFoods = wx.getStorageSync('triedFoods') || [];
  const foodReactions = wx.getStorageSync('foodReactions') || {};
  const allergyDates = wx.getStorageSync('allergyDates') || {};
  const allergyMap = {};
  // 只要过敏且有日期，才加入allergyMap
  triedFoods.forEach(f => {
    if (foodReactions[f] === '过敏' && allergyDates[f]) {
      allergyMap[f] = allergyDates[f];
    }
  });
  // 只要在 triedFoods 里，默认都要排除，除非是过敏且有日期的，允许90天后重新出现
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

function generateSmartPlan(fullPlan, triedFlag, triedFoods, allergyMap, today, calendarYear, calendarMonth) {
  const plan = [];
  let allergyCooldown = {};
  Object.keys(allergyMap).forEach(f => {
    allergyCooldown[f] = addDays(allergyMap[f], 90); // 从14天改为90天（3个月）
  });
  const foodCount = {};
  let planIdx = 0;
  const todayDate = toDateOnly(today);
  
  // 获取计划开始日期
  const planStartStr = wx.getStorageSync('planStart');
  const planStartDate = planStartStr ? new Date(planStartStr.replace(/-/g, '/')) : today;
  
  // 计算一个月后的日期
  const oneMonthLater = new Date(planStartDate);
  oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);
  
  while (planIdx < fullPlan.length) {
    const food = fullPlan[planIdx].food;
    if (!food) {
      plan.push(fullPlan[planIdx]);
      planIdx++;
      continue;
    }
    
    // 计算当前食物在计划中的日期
    const currentFoodDate = new Date(planStartDate);
    currentFoodDate.setDate(planStartDate.getDate() + planIdx);
    
    // 判断是否在第一个月内（基于具体日期）
    const isFirstMonth = !triedFlag && currentFoodDate < oneMonthLater;
    
    // 第一个月内跳过海鲜类食物（对于triedFlag为false的用户）
    if (isFirstMonth && getFoodCategory(food) === '海鲜') {
      planIdx++;
      continue;
    }
    
    // 只要在 triedFoods 里，默认都不出现
    if (triedFoods.includes(food)) {
      // 但如果在 allergyMap 里（过敏且有日期），允许90天后重新出现
      if (allergyCooldown[food]) {
        const cooldownDate = toDateOnly(allergyCooldown[food]);
        if (todayDate >= cooldownDate) {
          // 90天后允许出现，但需要检查是否已经出现过3次
          if (foodCount[food] && foodCount[food] >= 3) {
            planIdx++;
            continue;
          }
          // 允许出现
        } else {
          // 还在冷却期内，跳过
          planIdx++;
          continue;
        }
      } else {
        // 不是 allergyMap 的（即过敏但无日期 or 仅仅是 tried），永远不出现
        planIdx++;
        continue;
      }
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
  return plan;
}

Page({
  data: {
    year: 2023,
    month: 7,
    weekDays: ['一', '二', '三', '四', '五', '六', '日'],
    calendarDays: [],
    showFoodPicker: false,
    selectedFood: '',
    // 添加触摸滑动相关数据
    touchStartX: 0,
    touchStartY: 0,
    touchEndX: 0,
    touchEndY: 0,
    isSwiping: false
  },
  onLoad() {
    const today = new Date();
    this.setData({
      year: today.getFullYear(),
      month: today.getMonth() + 1
    });
    this.generateCalendar(today.getFullYear(), today.getMonth() + 1);
  },
  onShow() {
    // 每次页面显示时都刷新日历
    const { year, month } = this.data;
    this.generateCalendar(year, month);
  },
  
  // 添加触摸事件处理
  onTouchStart(e) {
    this.setData({
      touchStartX: e.touches[0].clientX,
      touchStartY: e.touches[0].clientY,
      isSwiping: false
    });
  },
  
  onTouchEnd(e) {
    if (this.data.isSwiping) return; // 如果已经在滑动中，忽略此次触摸
    
    this.setData({
      touchEndX: e.changedTouches[0].clientX,
      touchEndY: e.changedTouches[0].clientY
    });
    this.handleSwipe();
  },
  
  handleSwipe() {
    const { touchStartX, touchStartY, touchEndX, touchEndY } = this.data;
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    // 判断是否为水平滑动（水平距离大于垂直距离，且水平距离超过60px）
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 60) {
      this.setData({ isSwiping: true });
      
      if (deltaX > 0) {
        // 向右滑动，显示上个月
        this.onPrevMonth();
      } else {
        // 向左滑动，显示下个月
        this.onNextMonth();
      }
      
      // 延迟重置滑动状态，避免快速连续滑动
      setTimeout(() => {
        this.setData({ isSwiping: false });
      }, 300);
    }
  },
  generateCalendar(year, month) {
    const today = new Date();
    

    // 1. 读取排敏计划（与首页/每周食谱共用 weekUtil 缓存逻辑）
    const planFoods = getCurrentPlanFoods(year, month);
    
    // 3. 读取历史记录
    const historyList = wx.getStorageSync('historyList') || [];
    const historyMap = {};
    historyList.forEach(item => {
      if (item.date && item.food) {
        historyMap[item.date] = item;
      }
    });
    console.log('历史记录:', historyList);
    console.log('历史记录Map:', historyMap);
    
    // 4. 渲染日历 - 直接使用history.js的正确逻辑
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const mondayOffset = (firstDay.getDay() + 6) % 7;
    const startDate = new Date(firstDay);
    startDate.setDate(firstDay.getDate() - mondayOffset);
    const days = [];
    
    // 获取排敏计划起始日
    let planStart = wx.getStorageSync('planStart');
    if (!planStart) {
      // 若无，默认用welcome页填写日期或今天
      planStart = wx.getStorageSync('birthday') || (today.getFullYear() + '-' + (today.getMonth()+1) + '-' + today.getDate());
      wx.setStorageSync('planStart', planStart);
    }
    const planStartDate = new Date(planStart.replace(/-/g, '/'));
    
    // 计算需要显示的总天数（使用history.js的逻辑）
    const totalDays = Math.ceil((lastDay.getDate() + mondayOffset) / 7) * 7;
    
    // 生成所有格子
    for (let i = 0; i < totalDays; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      const isCurrentMonth = currentDate.getFullYear() === year && currentDate.getMonth() === month - 1;
      
      if (!isCurrentMonth) {
        // 不属于当月的格子，添加空白占位符（与history.js保持一致）
        days.push({
          day: '',
          isCurrentMonth: false,
          type: 'other-month',
          bgColor: 'transparent',
          isHidden: false
        });
      } else {
        // 当月的格子
        const gridDate = new Date(year, month - 1, currentDate.getDate());
        let type = 'none';
        let food = '';
        let bgColor = '#f4f4f4';
        let isToday = year === today.getFullYear() && month === today.getMonth() + 1 && currentDate.getDate() === today.getDate();
        let subcat = '';
        let cat = '';
        let reaction = '';
        let showDot = false;
        let isPast = false;
        
        // 计算全局排敏日索引（以planStart为起点，跨月连续）
        const globalIdx = Math.floor((gridDate - planStartDate) / (1000*60*60*24));
        
        // 1. 判断是否为今天以前
        const isBeforeToday = gridDate < new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const dateStr = `${month}月${currentDate.getDate()}日`;
        
        if (isBeforeToday) {
          // 先查历史记录
          if (historyMap[dateStr]) {
            food = historyMap[dateStr].food;
            reaction = historyMap[dateStr].reaction;
            type = reaction === '过敏' ? 'allergy' : 'normal';
            showDot = true;
            cat = getFoodCategory(food);
            bgColor = categoryColorMap[cat] || '#f4f4f4';
          } else {
            // 无记录，显示加号
            type = 'before';
            food = '';
            bgColor = '#f4f4f4';
          }
        } else {
          // 今天及以后，显示排敏计划
          if (globalIdx >= 0 && globalIdx < planFoods.length) {
            food = planFoods[globalIdx].food;
            subcat = planFoods[globalIdx].subcat;
            cat = planFoods[globalIdx].cat;
            type = isToday ? 'today' : 'normal';
            bgColor = categoryColorMap[cat] || '#f4f4f4';
          }
        }
        
        days.push({
          day: currentDate.getDate(),
          isCurrentMonth: true,
          isToday,
          type,
          food,
          subcat,
          cat,
          bgColor,
          isPast: isBeforeToday,
          reaction,
          showDot,
          isHidden: false
        });
      }
    }
    

    
    this.setData({ calendarDays: days });
  },
  onPrevMonth() {
    let { year, month } = this.data;
    if (month === 1) {
      year--;
      month = 12;
    } else {
      month--;
    }
    this.setData({ year, month });
    this.generateCalendar(year, month);
  },
  onNextMonth() {
    let { year, month } = this.data;
    if (month === 12) {
      year++;
      month = 1;
    } else {
      month++;
    }
    this.setData({ year, month });
    this.generateCalendar(year, month);
  },
  onToday() {
    const today = new Date();
    this.setData({
      year: today.getFullYear(),
      month: today.getMonth() + 1
    });
    this.generateCalendar(today.getFullYear(), today.getMonth() + 1);
  },
  onCellTap(e) {
    const item = e.currentTarget.dataset.item;
    console.log('点击日期:', item);
    
    // 只允许点击今天及未来日期来切换排敏食物
    if (item.type === 'normal' || item.type === 'today' || item.type === 'plan') {
      this.showFoodPicker(item);
    }
  },
  
  showFoodPicker(item) {
    // 获取未尝试的食物
    const triedFoods = wx.getStorageSync('triedFoods') || [];
    const allFoods = getAllFoods(); // 获取所有食物
    const untriedFoods = allFoods.filter(food => !triedFoods.includes(food));
    
    if (untriedFoods.length === 0) {
      wx.showToast({
        title: '暂无可选择的未尝试食物',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    
    // 按分类组织食物
    const foodByCategory = [];
    const categoryMap = {};
    untriedFoods.forEach(food => {
      const cat = getFoodCategory(food);
      if (!categoryMap[cat]) {
        categoryMap[cat] = [];
        foodByCategory.push({
          cat: cat,
          foods: categoryMap[cat]
        });
      }
      categoryMap[cat].push(food);
    });
    
    this.setData({
      showFoodPicker: true,
      foodPickerData: {
        targetItem: item,
        foodByCategory: foodByCategory,
        untriedFoods
      }
    });
  },
  
  onSelectFood(e) {
    const { food } = e.currentTarget.dataset;
    this.setData({
      selectedFood: food
    });
  },
  
  // 更新排敏计划中的食物
  updatePlanFood(globalIdx, newFood) {
    const planFoods = wx.getStorageSync('planFoods') || [];
    
    // 确保 globalIdx 是有效的
    if (globalIdx < 0) {
      console.error('Invalid globalIdx:', globalIdx);
      return;
    }
    
    // 记录原食物
    const oldFood = planFoods[globalIdx] && planFoods[globalIdx].food ? planFoods[globalIdx].food : '';
    
    // 确保数组长度足够
    const maxLength = Math.max(planFoods.length, globalIdx + 3);
    for (let i = planFoods.length; i < maxLength; i++) {
      planFoods.push({ food: '', cat: '', subcat: '' });
    }
    
    // 先把当前3天换成newFood
    for (let i = 0; i < 3; i++) {
      if (globalIdx + i < planFoods.length) {
        planFoods[globalIdx + i] = {
          food: newFood,
          cat: getFoodCategory(newFood),
          subcat: ''
        };
      }
    }
    
    wx.setStorageSync('planFoods', planFoods);
    
    // 只做周期互换
    this.regeneratePlanWithoutDuplicates(planFoods, newFood, globalIdx, oldFood);
  },

  // 只做周期互换，不全局替换
  regeneratePlanWithoutDuplicates(planFoods, newFood, globalIdx, oldFood) {
    // 1. 当前3天已换成newFood
    // 2. 查找后面第一个newFood连续3天的周期
    let found = false;
    for (let i = globalIdx + 3; i <= planFoods.length - 3; i++) {
      // 检查数组边界和对象存在性
      if (i >= 0 && i < planFoods.length && 
          i + 1 >= 0 && i + 1 < planFoods.length && 
          i + 2 >= 0 && i + 2 < planFoods.length &&
          planFoods[i] && planFoods[i + 1] && planFoods[i + 2]) {
        
        if (
          planFoods[i].food === newFood &&
          planFoods[i + 1].food === newFood &&
          planFoods[i + 2].food === newFood
        ) {
          // 找到后，把这3天换成oldFood
          for (let j = 0; j < 3; j++) {
            planFoods[i + j] = {
              food: oldFood,
              cat: getFoodCategory(oldFood),
              subcat: ''
            };
          }
          found = true;
          break;
        }
      }
    }
    wx.setStorageSync('planFoods', planFoods);
  },
  
  // 为指定位置找到替代食物
  findReplacementForPosition(position, usedFoods) {
    const triedFoods = wx.getStorageSync('triedFoods') || [];
    const allFoods = getAllFoods();
    
    // 获取未使用的未尝试食物
    const availableFoods = allFoods.filter(food => 
      !triedFoods.includes(food) && 
      !usedFoods.has(food)
    );
    
    if (availableFoods.length > 0) {
      return availableFoods[0];
    }
    
    // 如果没有可用食物，返回空字符串
    return '';
  },
  
  onCancelFoodPicker() {
    this.setData({
      showFoodPicker: false,
      selectedFood: ''
    });
  },
  // 移除onPastAdd方法，不再支持添加食物
  onConfirmFoodSelection() {
    const { selectedFood } = this.data;
    const { targetItem } = this.data.foodPickerData;
    
    if (!selectedFood) {
      wx.showToast({
        title: '请先选择食物',
        icon: 'none',
        duration: 1500
      });
      return;
    }
    
    // 获取当前日期信息
    const today = new Date();
    const { year, month } = this.data;
    
    // 计算目标日期
    const targetDate = new Date(year, month - 1, targetItem.day);
    
    // 计算目标日期在排敏计划中的索引
    const planStart = wx.getStorageSync('planStart');
    const planStartDate = planStart ? new Date(planStart.replace(/-/g, '/')) : today;
    planStartDate.setHours(0, 0, 0, 0);
    const globalIdx = Math.floor((targetDate - planStartDate) / (1000 * 60 * 60 * 24));
    
    // 更新本地存储中的排敏计划
    this.updatePlanFood(globalIdx, selectedFood);
    
    // 清除week页的缓存，强制重新生成
    wx.removeStorageSync('customBuyListAll');
    
    // 先关闭弹窗和清除状态
    this.setData({
      showFoodPicker: false,
      selectedFood: ''
    });
    
    // 显示成功提示
    wx.showToast({
      title: '已更换食物',
      icon: 'success',
      duration: 1500
    });
    
    // 异步重新生成日历，避免阻塞UI
    setTimeout(() => {
      this.generateCalendar(year, month);
    }, 100);
  },
  
  // 获取当前周的关键字
  getCurrentWeekKey() {
    const planStart = wx.getStorageSync('planStart');
    const planStartDate = planStart ? new Date(planStart.replace(/-/g, '/')) : new Date();
    planStartDate.setHours(0, 0, 0, 0);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // 计算今天是第几周
    const days = Math.floor((today - planStartDate) / (1000 * 60 * 60 * 24));
    const weekNum = Math.floor(days / 7);
    
    // 以计划开始日+weekNum*7天为本周key
    const weekStart = new Date(planStartDate);
    weekStart.setDate(planStartDate.getDate() + weekNum * 7);
    
    return `${weekStart.getFullYear()}-${weekStart.getMonth() + 1}-${weekStart.getDate()}`;
  }
}); 