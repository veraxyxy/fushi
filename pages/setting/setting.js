Page({
  data: {
    babyName: '',
    birthday: '',
    gender: 'male',
    planStart: '',
    showHelpModal: false,
    showClearDataModal: false, // 添加清除数据弹窗状态
    clearDataCountdown: 5, // 倒计时秒数
    mealOptions: [
      { value: 'breakfast', label: '早餐', checked: false },
      { value: 'lunch', label: '午餐', checked: false },
      { value: 'dinner', label: '晚餐', checked: false },
      { value: 'snack', label: '加餐', checked: false },
      { value: 'snack2', label: '加餐2', checked: false }
    ]
  },
  
  onLoad() {
    // 读取本地数据
    const babyName = wx.getStorageSync('babyName') || '';
    const birthday = wx.getStorageSync('birthday') || '';
    const gender = wx.getStorageSync('gender') || 'male';
    const planStart = wx.getStorageSync('planStart') || '';
    
    // 计算宝宝月龄
    const months = this.calculateMonths(birthday);
    
    // 根据月龄设置默认餐次
    const defaultMeals = this.getDefaultMealsByAge(months);
    
    // 读取餐次设置，如果没有保存过则使用默认值
    const savedMeals = wx.getStorageSync('selectedMeals');
    const mealsToUse = savedMeals || defaultMeals;
    
    const mealOptions = this.data.mealOptions.map(item => ({
      ...item,
      checked: mealsToUse.includes(item.value)
    }));
    
    this.setData({ babyName, birthday, gender, planStart, mealOptions });
  },
  onNameChange(e) {
    this.setData({ babyName: e.detail.value });
  },
  onBirthdayChange(e) {
    this.setData({ birthday: e.detail.value });
  },
  onGenderChange(e) {
    this.setData({ gender: e.detail.value });
  },
  onGenderTap(e) {
    const { value } = e.currentTarget.dataset;
    this.setData({ gender: value });
  },
  onPlanStartChange(e) {
    this.setData({ planStart: e.detail.value });
  },
  onMealChange(e) {
    const { value } = e.detail;
    const { index } = e.currentTarget.dataset;
    const { mealOptions } = this.data;
    
    // 更新选中状态
    const updatedMealOptions = [...mealOptions];
    updatedMealOptions[index] = {
      ...updatedMealOptions[index],
      checked: !updatedMealOptions[index].checked
    };
    
    this.setData({ mealOptions: updatedMealOptions });
  },
  onMealTap(e) {
    const { index } = e.currentTarget.dataset;
    const { mealOptions } = this.data;
    
    // 更新选中状态
    const updatedMealOptions = [...mealOptions];
    updatedMealOptions[index] = {
      ...updatedMealOptions[index],
      checked: !updatedMealOptions[index].checked
    };
    
    this.setData({ mealOptions: updatedMealOptions });
  },

  onSave() {
    // 保存设置
    wx.setStorageSync('babyName', this.data.babyName);
    wx.setStorageSync('birthday', this.data.birthday);
    wx.setStorageSync('gender', this.data.gender);
    wx.setStorageSync('planStart', this.data.planStart);
    
    // 保存餐次设置
    const selectedMeals = this.data.mealOptions
      .filter(item => item.checked)
      .map(item => item.value);
    if (selectedMeals.length === 0) {
      wx.showToast({ title: '请至少选择一个餐次', icon: 'none' });
      return;
    }
    wx.setStorageSync('selectedMeals', selectedMeals);
    
    wx.showToast({ 
      title: '设置已保存', 
      icon: 'success', 
      duration: 1000 
    });
    
    setTimeout(() => {
      wx.reLaunch({ url: '/pages/home/home' }); // 跳转到home页面
    }, 1000);
  },
  onClearData() {
    this.setData({ showClearDataModal: true });
    this.startClearDataCountdown();
  },
  
  onShowHelp() {
    this.setData({ showHelpModal: true });
  },
  
  onCloseHelp() {
    this.setData({ showHelpModal: false });
  },
  
  onCloseClearDataModal() {
    if (this._clearDataTimer) {
      clearInterval(this._clearDataTimer);
      this._clearDataTimer = null;
    }
    this.setData({ showClearDataModal: false, clearDataCountdown: 5 });
  },
  
  onCancelClearData() {
    if (this._clearDataTimer) {
      clearInterval(this._clearDataTimer);
      this._clearDataTimer = null;
    }
    this.setData({ showClearDataModal: false, clearDataCountdown: 5 });
  },
  
  onOpenDevTest() {
    wx.navigateTo({ url: '/pages/dev-test/dev-test' });
  },

  onFeedbackBug() {
    wx.showModal({
      title: '反馈bug',
      content: '欢迎将bug和截图发至邮箱bbfszs2025@163.com',
      confirmText: '复制邮箱',
      cancelText: '关闭',
      success: (res) => {
        if (res.confirm) {
          // 复制邮箱到剪贴板
          wx.setClipboardData({
            data: 'bbfszs2025@163.com',
            success: () => {
              wx.showToast({
                title: '邮箱已复制',
                icon: 'success',
                duration: 1500
              });
            }
          });
        }
      }
    });
  },
  
  // 计算宝宝月龄
  calculateMonths(birthday) {
    if (!birthday) return 0;
    
    const birthDate = new Date(birthday.replace(/-/g, '/'));
    const today = new Date();
    
    const yearDiff = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    let months = yearDiff * 12 + monthDiff;
    
    // 如果还没到生日月份，减去1个月
    if (today.getDate() < birthDate.getDate()) {
      months--;
    }
    
    return Math.max(0, months);
  },
  
  // 根据月龄设置默认餐次
  getDefaultMealsByAge(months) {
    if (months < 6) {
      // 6个月以下：只吃早餐
      return ['breakfast'];
    } else if (months < 7) {
      // 6个月：只勾选早餐
      return ['breakfast'];
    } else if (months < 9) {
      // 7-8个月：早餐 + 午餐 + 加餐
      return ['breakfast', 'lunch', 'snack'];
    } else if (months < 12) {
      // 9-12个月：早餐 + 午餐 + 加餐
      return ['breakfast', 'lunch', 'snack'];
    } else {
      // 1岁以上：全部勾选
      return ['breakfast', 'lunch', 'dinner', 'snack', 'snack2'];
    }
  },

  startClearDataCountdown() {
    this.setData({ clearDataCountdown: 5 });
    // 清除之前可能存在的定时器
    if (this._clearDataTimer) clearInterval(this._clearDataTimer);
    this._clearDataTimer = setInterval(() => {
      const currentCountdown = this.data.clearDataCountdown;
      if (currentCountdown > 0) {
        this.setData({ clearDataCountdown: currentCountdown - 1 });
      } else {
        clearInterval(this._clearDataTimer);
        this._clearDataTimer = null;
      }
    }, 1000);
  },
  
  onConfirmClearData() {
    // 用户手动确认清除数据
    wx.clearStorageSync();
    wx.showToast({ 
      title: '数据已清除', 
      icon: 'success', 
      duration: 1500 
    });
    setTimeout(() => {
      wx.reLaunch({ url: '/pages/welcome/welcome' });
    }, 1500);
    this.setData({ showClearDataModal: false });
  }
}); 