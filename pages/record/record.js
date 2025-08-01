Page({
  data: {
    foodList: [],
    foodReactions: {},
    foodDates: {},
  },
  onLoad(query) {
    if (query && query.foods) {
      const foods = JSON.parse(decodeURIComponent(query.foods));
      this.setData({ foodList: foods });
      
      // 读取本地数据
      const existingFoodReactions = wx.getStorageSync('foodReactions') || {};
      const existingFoodDates = wx.getStorageSync('foodDates') || {};
      
      // 初始化食物状态和日期
      const foodReactions = {};
      const foodDates = {};
      
      foods.forEach(food => {
        // 如果本地已有该食物的反应记录，使用本地数据
        if (existingFoodReactions[food]) {
          foodReactions[food] = existingFoodReactions[food];
        }
        // 如果本地已有该食物的日期记录，使用本地数据
        if (existingFoodDates[food]) {
          foodDates[food] = existingFoodDates[food];
        } else {
          // 确保每个食物都有日期字段，即使为空字符串
          foodDates[food] = '';
        }
      });
      
      // 如果有日期参数，自动为所有食物设置该日期（覆盖现有日期）
      if (query && query.date) {
        const date = query.date;
        foods.forEach(food => {
          foodDates[food] = date;
        });
      }
      
      this.setData({ foodReactions, foodDates });
    }
  },
  onSetReaction(e) {
    const food = e.currentTarget.dataset.food;
    const reaction = e.currentTarget.dataset.reaction;
    const currentReaction = this.data.foodReactions[food];
    
    // 如果点击的是当前已选中的状态，则取消选择
    if (currentReaction === reaction) {
      const foodReactions = { ...this.data.foodReactions };
      delete foodReactions[food];
      this.setData({ foodReactions });
    } else {
      // 否则设置为新状态
      const foodReactions = { ...this.data.foodReactions, [food]: reaction };
      this.setData({ foodReactions });
    }
  },
  onDateChange(e) {
    const food = e.currentTarget.dataset.food;
    const date = e.detail.value;
    const foodDates = { ...this.data.foodDates, [food]: date };
    this.setData({ foodDates });
  },
  onSave() {
    // 合并 triedFoods（只添加新的食物）
    let triedFoods = wx.getStorageSync('triedFoods') || [];
    triedFoods = Array.from(new Set(triedFoods.concat(this.data.foodList)));
    wx.setStorageSync('triedFoods', triedFoods);
    
    // 更新 foodReactions（覆盖现有状态）
    let foodReactions = wx.getStorageSync('foodReactions') || {};
    // 只更新当前页面的食物状态，其他食物状态保持不变
    this.data.foodList.forEach(food => {
      if (this.data.foodReactions[food]) {
        foodReactions[food] = this.data.foodReactions[food];
      } else {
        // 如果没有设置状态，则删除该食物的状态记录
        delete foodReactions[food];
      }
    });
    wx.setStorageSync('foodReactions', foodReactions);
    
    // 更新 foodDates（覆盖现有日期）
    let foodDates = wx.getStorageSync('foodDates') || {};
    this.data.foodList.forEach(food => {
      if (this.data.foodDates[food]) {
        foodDates[food] = this.data.foodDates[food];
      }
    });
    wx.setStorageSync('foodDates', foodDates);
    
    // 更新 allergyDates（记录过敏食物的日期）
    let allergyDates = wx.getStorageSync('allergyDates') || {};
    this.data.foodList.forEach(food => {
      const reaction = this.data.foodReactions[food];
      if (reaction === '过敏') {
        // 如果记录为过敏，设置过敏日期
        const date = this.data.foodDates[food] || this.formatDate(new Date());
        allergyDates[food] = date;
      } else if (reaction && reaction !== '过敏') {
        // 如果不是过敏，删除该食物的过敏记录
        delete allergyDates[food];
      }
    });
    wx.setStorageSync('allergyDates', allergyDates);
    
    // 更新 historyList（只添加有状态的食物）
    let historyList = wx.getStorageSync('historyList') || [];
    this.data.foodList.forEach(food => {
      const reaction = this.data.foodReactions[food];
      if (reaction) { // 只记录有状态的食物
        let date = this.data.foodDates[food];
        if (date) {
          // yyyy-mm-dd转m月d日
          const [y, m, d] = date.split('-');
          date = `${parseInt(m)}月${parseInt(d)}日`;
        } else {
          date = this.formatDateCN(new Date());
        }
        // 检查是否已存在该食物的记录，如果存在则更新，否则添加
        const existingIndex = historyList.findIndex(item => item.food === food);
        if (existingIndex >= 0) {
          historyList[existingIndex] = { food, date, reaction };
        } else {
          historyList.push({ food, date, reaction });
        }
      }
    });
    wx.setStorageSync('historyList', historyList);
    
    // 追加本次操作到recordHistory
    let recordHistory = wx.getStorageSync('recordHistory') || [];
    recordHistory.push({
      time: Date.now(),
      foods: this.data.foodList,
      reactions: { ...this.data.foodReactions },
      dates: { ...this.data.foodDates }
    });
    wx.setStorageSync('recordHistory', recordHistory);

    // 新增：清空planFoods，强制calendar页重算
    wx.removeStorageSync('planFoods');



    wx.showToast({ 
      title: '已保存', 
      icon: 'success', 
      duration: 1000
    });
    
    // 延迟跳转，确保toast显示完成
    setTimeout(() => {
      wx.redirectTo({ 
        url: '/pages/home/home',
        success: () => {
          console.log('跳转到home页面成功');
        },
        fail: (err) => {
          console.error('跳转到home页面失败:', err);
          wx.showToast({ 
            title: '跳转失败', 
            icon: 'none', 
            duration: 2000 
          });
        }
      });
    }, 1000);
  },
  onBack() {
    // 检查页面栈，如果有上一页则返回，否则跳转到plan页面
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack();
    } else {
      wx.redirectTo({ url: '/pages/plan/plan' });
    }
  },
  formatDateCN(date) {
    const m = date.getMonth() + 1;
    const d = date.getDate();
    return `${m}月${d}日`;
  },
  formatDate(date) {
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}) 