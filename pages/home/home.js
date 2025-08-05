// 引入 week 页菜单生成逻辑
const { generateWeekMenu } = require('../../utils/weekUtil.js');

function getTodayCalendarFood() {
  try {
    const { getCurrentPlanFoods } = require('../../utils/weekUtil.js');
    const today = new Date();
    const planFoods = getCurrentPlanFoods(today.getFullYear(), today.getMonth() + 1);
    const planStartStr = wx.getStorageSync('planStart');
    const planStart = planStartStr ? new Date(planStartStr) : today;
    planStart.setHours(0,0,0,0);
    const todayOffset = Math.floor((today - planStart) / (1000 * 60 * 60 * 24));
    
    if (planFoods && planFoods[todayOffset] && planFoods[todayOffset].food) {
      return planFoods[todayOffset].food;
    }
  } catch(e) {
    console.error('获取今日食物失败:', e);
  }
  return '';
}

function getAllergyFoods() {
  const triedFoods = wx.getStorageSync('triedFoods') || [];
  const foodReactions = wx.getStorageSync('foodReactions') || {};
  return triedFoods.filter(f => foodReactions[f] === '过敏');
}

Page({
  data: {
    babyName: '',
    babyMonth: 0,
    babyDay: 0,
    gender: 'male',
    avatarUrl: '',
    meals: [
      { name: '早餐', foods: [ { food: '米粉', isNew: true } ] },
      { name: '午餐', foods: [ { food: '胡萝卜泥', isNew: true } ] },
      { name: '加餐', foods: [ { food: '苹果泥', isNew: false } ] }
    ],
    todayFood: '',
    allergyFoods: [],
    showAllergyModal: false,
    selectedAllergyFood: '',
    todayMenu: null // 今日食谱
  },
  onLoad() {
    const babyName = wx.getStorageSync('babyName') || '宝宝';
    const birthday = wx.getStorageSync('birthday');
    const gender = wx.getStorageSync('gender') || 'male';
    let babyMonth = 0, babyDay = 0;
    if (birthday) {
      const birth = new Date(birthday);
      const now = new Date();
      let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
      let days = now.getDate() - birth.getDate();
      if (days < 0) {
        months--;
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += prevMonth.getDate();
      }
      babyMonth = months;
      babyDay = days;
    }
    // 使用boy.png和girl.png
    const avatarUrl = gender === 'female' ? '/images/girl.png' : '/images/boy.png';
    console.log('手机端调试 - 性别:', gender, '图片路径:', avatarUrl);
    this.setData({ babyName, babyMonth, babyDay, gender, avatarUrl });
    // 今日尝试食物直接用calendar
    this.setData({ todayFood: getTodayCalendarFood() });
    // 获取当前过敏食物
    this.setData({ allergyFoods: getAllergyFoods() });
    // 加载今日食谱
    this.loadTodayMenu();
    
    // onLoad完成
  },
  
  loadTodayMenu() {
    // 获取今日食谱（weekMenu的今天）并高亮新食物
    if (generateWeekMenu) {
      const weekMenu = generateWeekMenu();
      const planStartStr = wx.getStorageSync('planStart');
      const planStart = planStartStr ? new Date(planStartStr) : new Date();
      planStart.setHours(0,0,0,0);
      const today = new Date();
      today.setHours(0,0,0,0);
      const todayOffset = Math.floor((today - planStart) / (1000*60*60*24));
      const todayMenu = weekMenu[todayOffset] || null;
      const todayFood = this.data.todayFood || getTodayCalendarFood();
      
      // 获取用户设置的餐次
      const selectedMeals = wx.getStorageSync('selectedMeals') || ['breakfast', 'lunch', 'dinner', 'snack'];
      
      // 标记新食物高亮
      if (todayMenu) {
        ['breakfast','lunch','dinner','snack','snack2'].forEach(meal => {
          if (todayMenu[meal]) {
            // 可能是组合菜（如"米粉+鸡蛋"），高亮包含新食物的部分
            if (todayMenu[meal].split('+').includes(todayFood)) {
              todayMenu[meal+'_isNew'] = true;
            } else {
              todayMenu[meal+'_isNew'] = false;
            }
          }
        });
        
        // 只保留用户选择的餐次
        const filteredTodayMenu = {};
        selectedMeals.forEach(meal => {
          if (todayMenu[meal]) {
            filteredTodayMenu[meal] = todayMenu[meal];
            filteredTodayMenu[meal+'_isNew'] = todayMenu[meal+'_isNew'] || false;
          }
        });
        
        this.setData({ todayMenu: filteredTodayMenu });
      }
    }
  },
  onShow() {
    // 检查性别是否变化，更新头像
    const currentGender = wx.getStorageSync('gender') || 'male';
    if (this.data.gender !== currentGender) {
      const avatarUrl = currentGender === 'female' ? '/images/girl.png' : '/images/boy.png';
      this.setData({ 
        gender: currentGender,
        avatarUrl: avatarUrl 
      });
      console.log('性别已更新:', currentGender, '头像:', avatarUrl);
    }
    
    // 重新加载餐次设置
    this.loadTodayMenu();
  },
  onAllergyFoodTap(e) {
    const food = e.currentTarget.dataset.food;
    this.setData({ showAllergyModal: true, selectedAllergyFood: food });
  },
  onCancelAllergyModal() {
    this.setData({ showAllergyModal: false, selectedAllergyFood: '' });
  },
  onConfirmAllergyModal() {
    const food = this.data.selectedAllergyFood;
    // 取消过敏状态
    const foodReactions = wx.getStorageSync('foodReactions') || {};
    if (foodReactions[food] === '过敏') {
      delete foodReactions[food];
      wx.setStorageSync('foodReactions', foodReactions);
    }
    // 刷新过敏食物列表
    this.setData({ allergyFoods: getAllergyFoods(), showAllergyModal: false, selectedAllergyFood: '' });
  },
  onRecord() {
    wx.navigateTo({ url: '/pages/plan/plan' });
  },
  onGenerate() {
    wx.navigateTo({ url: '/pages/today/today' });
  },
  onCalendar() {
    wx.navigateTo({ url: '/pages/calendar/calendar' });
  },
  onSettingTap() {
    wx.navigateTo({ url: '/pages/setting/setting' });
  },
  onImageError(e) {
    console.error('手机端图片加载失败:', e.detail);
    console.log('当前avatarUrl:', this.data.avatarUrl);
    
    // 暂时不处理错误，看看原始图片是否能加载
  },
  onImageLoad(e) {
    console.log('手机端图片加载成功:', e.detail);
  }
}); 