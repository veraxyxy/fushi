// 引入 week 页菜单生成逻辑
const { generateWeekMenu, getCurrentPlanFoods } = require('../../utils/weekUtil.js');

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
    const babyName = wx.getStorageSync('babyName');
    const birthday = wx.getStorageSync('birthday');
    if (!babyName || !birthday) {
      wx.redirectTo({ url: '/pages/welcome/welcome' });
      return;
    }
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
    this.setData({ babyName: babyName || '宝宝', babyMonth, babyDay, gender, avatarUrl });
    // 今日尝试食物直接用calendar
    this.setData({ todayFood: getTodayCalendarFood() });
    // 获取当前过敏食物
    this.setData({ allergyFoods: getAllergyFoods() });
    // 加载今日食谱
    this.loadTodayMenu();
    
    // onLoad完成
  },
  
  loadTodayMenu() {
    // 获取今日食谱（weekMenu[0] 即当天，由排敏计划 planFoods 生成）
    if (generateWeekMenu) {
      const planFoods = getCurrentPlanFoods();
      const weekMenu = generateWeekMenu(planFoods);
      const todayMenu = weekMenu[0] || null;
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
          if (todayMenu[meal] && todayMenu[meal] !== '-') {
            filteredTodayMenu[meal] = todayMenu[meal];
            filteredTodayMenu[meal+'_isNew'] = todayMenu[meal+'_isNew'] || false;
          }
        });
        
        // 如果过滤后没有任何餐次数据，设为null以触发"暂无数据"显示
        const hasAnyMeal = Object.keys(filteredTodayMenu).some(k => !k.endsWith('_isNew'));
        this.setData({ todayMenu: hasAnyMeal ? filteredTodayMenu : null });
      } else {
        this.setData({ todayMenu: null });
      }
    } else {
      this.setData({ todayMenu: null });
    }
  },
  onShow() {
    // 重新加载宝宝信息（设置页可能修改了）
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
    const avatarUrl = gender === 'female' ? '/images/girl.png' : '/images/boy.png';
    this.setData({ babyName, babyMonth, babyDay, gender, avatarUrl });
    
    // 刷新今日食物和过敏信息
    this.setData({ todayFood: getTodayCalendarFood() });
    this.setData({ allergyFoods: getAllergyFoods() });
    
    // 重新加载餐次设置和今日食谱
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
    const foodReactions = wx.getStorageSync('foodReactions') || {};
    if (foodReactions[food] === '过敏') {
      delete foodReactions[food];
      wx.setStorageSync('foodReactions', foodReactions);
    }
    const allergyDates = wx.getStorageSync('allergyDates') || {};
    if (allergyDates[food]) {
      delete allergyDates[food];
      wx.setStorageSync('allergyDates', allergyDates);
    }
    getCurrentPlanFoods();
    this.setData({
      allergyFoods: getAllergyFoods(),
      todayFood: getTodayCalendarFood(),
      showAllergyModal: false,
      selectedAllergyFood: ''
    });
    this.loadTodayMenu();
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
    console.log('设置按钮被点击');
    console.log('准备跳转到设置页面');
    
    // 先尝试使用navigateTo
    wx.navigateTo({ 
      url: '/pages/setting/setting',
      success: function() {
        console.log('成功跳转到设置页面');
      },
      fail: function(err) {
        console.error('跳转设置页面失败:', err);
        
        // 如果是页面栈超限，尝试关闭一些页面
        if (err.errMsg.includes('webview count limit exceed')) {
          console.log('页面栈超限，尝试关闭一些页面');
          
          // 获取当前页面栈
          const pages = getCurrentPages();
          console.log('当前页面栈数量:', pages.length);
          console.log('页面栈详情:', pages.map(p => p.route));
          
          // 如果页面栈超过8个，需要关闭多个页面
          if (pages.length >= 8) {
            // 分析页面栈，找出可以关闭的页面
            const criticalPages = ['pages/welcome/welcome', 'pages/home/home', 'pages/setting/setting'];
            const pagesToKeep = [];
            const pagesToClose = [];
            
            // 保留关键页面和最后一个非关键页面
            pages.forEach((page, index) => {
              const route = page.route;
              if (criticalPages.includes(route)) {
                pagesToKeep.push({ page, index, route });
              } else {
                pagesToClose.push({ page, index, route });
              }
            });
            
            console.log('需要保留的页面:', pagesToKeep.map(p => p.route));
            console.log('可以关闭的页面:', pagesToClose.map(p => p.route));
            
            if (pagesToClose.length > 0) {
              // 计算需要关闭的页面数量
              const needToClose = pages.length - 8; // 需要关闭到8个以下
              console.log('需要关闭页面数量:', needToClose);
              
              // 关闭多个页面
              let closedCount = 0;
              const closeNextPage = () => {
                if (closedCount >= needToClose) {
                  // 关闭完成后尝试跳转
                  console.log('页面关闭完成，尝试跳转');
                  setTimeout(() => {
                    wx.navigateTo({
                      url: '/pages/setting/setting',
                      success: function() {
                        console.log('成功跳转到设置页面');
                      },
                      fail: function(finalErr) {
                        console.error('最终跳转失败:', finalErr);
                        // 如果还是失败，使用redirectTo
                        wx.redirectTo({
                          url: '/pages/setting/setting',
                          fail: function(redirectErr) {
                            console.error('redirectTo也失败:', redirectErr);
                            wx.showToast({
                              title: '页面跳转失败，请返回重试',
                              icon: 'none',
                              duration: 2000
                            });
                          }
                        });
                      }
                    });
                  }, 200);
                  return;
                }
                
                wx.navigateBack({
                  delta: 1,
                  complete: function() {
                    closedCount++;
                    console.log(`已关闭 ${closedCount} 个页面`);
                    // 继续关闭下一个页面
                    setTimeout(closeNextPage, 100);
                  }
                });
              };
              
              // 开始关闭页面
              closeNextPage();
            } else {
              // 如果都是关键页面，使用redirectTo
              wx.redirectTo({
                url: '/pages/setting/setting',
                fail: function(redirectErr) {
                  console.error('redirectTo也失败:', redirectErr);
                  wx.showToast({
                    title: '页面跳转失败，请返回重试',
                    icon: 'none',
                    duration: 2000
                  });
                }
              });
            }
          } else {
            wx.showToast({
              title: '页面跳转失败，请返回重试',
              icon: 'none',
              duration: 2000
            });
          }
        } else {
          wx.showToast({
            title: '跳转失败',
            icon: 'none'
          });
        }
      }
    });
  },
  
  onHistoryTap() {
    wx.navigateTo({ url: '/pages/history/history' });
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