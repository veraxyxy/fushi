const weekUtil = require('../../utils/weekUtil.js');

Page({
  data: {
    foodList: [],
    foodReactions: {},
    foodDates: {},
    foodNotes: {},
    showNoteModal: false,
    currentNoteFood: '',
    currentNoteText: '',
  },
  onLoad(query) {
    if (query && query.foods) {
      // 从plan页面传入的食物列表
      const foods = JSON.parse(decodeURIComponent(query.foods));
      this.setData({ foodList: foods });
      
      // 读取本地数据
      const existingFoodReactions = wx.getStorageSync('foodReactions') || {};
      const existingFoodDates = wx.getStorageSync('foodDates') || {};
      const existingFoodNotes = wx.getStorageSync('foodNotes') || {};
      
      // 初始化食物状态和日期
      const foodReactions = {};
      const foodDates = {};
      const foodNotes = {};
      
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
        // 如果本地已有该食物的备注记录，使用本地数据
        if (existingFoodNotes[food]) {
          foodNotes[food] = existingFoodNotes[food];
        }
      });
      
      // 如果有日期参数，自动为所有食物设置该日期（覆盖现有日期）
      if (query && query.date) {
        const date = query.date;
        foods.forEach(food => {
          foodDates[food] = date;
        });
      }
      
      this.setData({ foodReactions, foodDates, foodNotes });
    } else {
      // 直接从tab-bar进入，显示所有已尝试的食物
      const triedFoods = wx.getStorageSync('triedFoods') || [];
      if (triedFoods.length > 0) {
        this.setData({ foodList: triedFoods });
        
        // 读取本地数据
        const existingFoodReactions = wx.getStorageSync('foodReactions') || {};
        const existingFoodDates = wx.getStorageSync('foodDates') || {};
        const existingFoodNotes = wx.getStorageSync('foodNotes') || {};
        
        // 初始化食物状态和日期
        const foodReactions = {};
        const foodDates = {};
        const foodNotes = {};
        
        triedFoods.forEach(food => {
          if (existingFoodReactions[food]) {
            foodReactions[food] = existingFoodReactions[food];
          }
          if (existingFoodDates[food]) {
            foodDates[food] = existingFoodDates[food];
          } else {
            foodDates[food] = '';
          }
          if (existingFoodNotes[food]) {
            foodNotes[food] = existingFoodNotes[food];
          }
        });
        
        this.setData({ foodReactions, foodDates, foodNotes });
      } else {
        // 如果没有已尝试的食物，显示提示
        wx.showToast({
          title: '暂无已尝试的食物',
          icon: 'none',
          duration: 2000
        });
      }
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

  // 显示备注弹窗
  onShowNoteModal(e) {
    const food = e.currentTarget.dataset.food;
    const currentNote = this.data.foodNotes[food] || '';
    this.setData({
      showNoteModal: true,
      currentNoteFood: food,
      currentNoteText: currentNote
    });
  },

  // 备注输入变化
  onNoteInput(e) {
    this.setData({
      currentNoteText: e.detail.value
    });
  },

  // 取消备注
  onCancelNote() {
    this.setData({
      showNoteModal: false,
      currentNoteFood: '',
      currentNoteText: ''
    });
  },

  // 确认备注
  onConfirmNote() {
    const { currentNoteFood, currentNoteText } = this.data;
    const foodNotes = { ...this.data.foodNotes };
    
    if (currentNoteText.trim()) {
      foodNotes[currentNoteFood] = currentNoteText.trim();
    } else {
      delete foodNotes[currentNoteFood];
    }
    
    this.setData({
      foodNotes,
      showNoteModal: false,
      currentNoteFood: '',
      currentNoteText: ''
    });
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
    
    // 更新 foodNotes（覆盖现有备注）
    let foodNotes = wx.getStorageSync('foodNotes') || {};
    this.data.foodList.forEach(food => {
      if (this.data.foodNotes[food]) {
        foodNotes[food] = this.data.foodNotes[food];
      } else {
        // 如果没有备注，删除该食物的备注记录
        delete foodNotes[food];
      }
    });
    wx.setStorageSync('foodNotes', foodNotes);
    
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
    console.log('保存前的historyList:', historyList);
    console.log('当前食物列表:', this.data.foodList);
    console.log('当前反应:', this.data.foodReactions);
    console.log('当前日期:', this.data.foodDates);
    
    this.data.foodList.forEach(food => {
      const reaction = this.data.foodReactions[food] || '已尝试'; // 如果没有设置反应，默认为"已尝试"
      console.log(`处理食物: ${food}, 反应: ${reaction}`);
      
      // 只要有日期就记录，不管有没有设置反应
      let date = this.data.foodDates[food];
      if (date) {
        // yyyy-mm-dd转m月d日
        const [y, m, d] = date.split('-');
        date = `${parseInt(m)}月${parseInt(d)}日`;
      } else {
        date = this.formatDateCN(new Date());
      }
      console.log(`食物: ${food}, 日期: ${date}, 反应: ${reaction}`);
      // 检查是否已存在该食物在相同日期的记录，如果存在则更新，否则添加
      const existingIndex = historyList.findIndex(item => item.food === food && item.date === date);
      const note = this.data.foodNotes[food] || '';
      if (existingIndex >= 0) {
        historyList[existingIndex] = { food, date, reaction, note };
        console.log(`更新记录: ${food} - ${date} - ${reaction} - ${note}`);
      } else {
        historyList.push({ food, date, reaction, note });
        console.log(`添加记录: ${food} - ${date} - ${reaction} - ${note}`);
      }
    });
    console.log('保存后的historyList:', historyList);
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

    // 检查是否有今天添加的食物影响了未来的排敏计划
    const today = new Date();
    const todayStr = this.formatDateCN(today);
    const planFoods = wx.getStorageSync('planFoods') || [];
    const planStart = wx.getStorageSync('planStart');
    
    if (planStart && planFoods.length > 0) {
      const planStartDate = new Date(planStart.replace(/-/g, '/'));
      planStartDate.setHours(0, 0, 0, 0);
      
      // 检查今天添加的食物是否在未来的排敏计划中
      this.data.foodList.forEach(food => {
        const reaction = this.data.foodReactions[food];
        const date = this.data.foodDates[food];
        
        // 只处理今天添加的食物
        let foodDate = date;
        if (foodDate) {
          const [y, m, d] = foodDate.split('-');
          foodDate = `${parseInt(m)}月${parseInt(d)}日`;
        } else {
          foodDate = todayStr;
        }
        
        // 如果食物是今天添加的，且反应不是"过敏"，则不影响未来的排敏计划
        if (foodDate === todayStr && reaction && reaction !== '过敏') {
          console.log(`今天添加的食物 ${food} 不影响未来排敏计划`);
          return;
        }
        
        // 如果食物是今天添加的，且反应是"过敏"，则需要更新排敏计划
        if (foodDate === todayStr && reaction === '过敏') {
          console.log(`今天添加的过敏食物 ${food} 需要更新排敏计划`);
          // 找到该食物在排敏计划中的位置并替换
          for (let i = 0; i < planFoods.length - 2; i++) {
            if (planFoods[i] && planFoods[i + 1] && planFoods[i + 2] &&
                planFoods[i].food === food && 
                planFoods[i + 1].food === food && 
                planFoods[i + 2].food === food) {
              
              // 找到替代食物
              const triedFoods = wx.getStorageSync('triedFoods') || [];
              const allFoods = weekUtil.getAllFoods();
              const availableFoods = allFoods.filter(f => 
                !triedFoods.includes(f) && f !== food
              );
              
              if (availableFoods.length > 0) {
                const replacementFood = availableFoods[0];
                for (let j = 0; j < 3; j++) {
                  planFoods[i + j] = {
                    food: replacementFood,
                    cat: weekUtil.getFoodCategory(replacementFood),
                    subcat: ''
                  };
                }
                console.log(`将 ${food} 替换为 ${replacementFood}`);
              }
              break;
            }
          }
        }
      });
      
      wx.setStorageSync('planFoods', planFoods);
    }



    wx.showToast({ 
      title: '已保存', 
      icon: 'success', 
      duration: 1000
    });
    
    // 延迟跳转，确保toast显示完成
    setTimeout(() => {
      wx.redirectTo({ 
        url: '/pages/history/history',
        success: () => {
          console.log('跳转到history页面成功');
        },
        fail: (err) => {
          console.error('跳转到history页面失败:', err);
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