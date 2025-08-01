Page({
  data: {
    babyName: '',
    birthday: '',
    gender: 'male',
    planStart: '',
    showHelpModal: false,
    mealOptions: [
      { value: 'breakfast', label: '早餐', checked: true },
      { value: 'lunch', label: '午餐', checked: true },
      { value: 'dinner', label: '晚餐', checked: true },
      { value: 'snack', label: '加餐', checked: true },
      { value: 'snack2', label: '加餐2', checked: false }
    ]
  },
  onLoad() {
    // 读取本地数据
    const babyName = wx.getStorageSync('babyName') || '';
    const birthday = wx.getStorageSync('birthday') || '';
    const gender = wx.getStorageSync('gender') || 'male';
    const planStart = wx.getStorageSync('planStart') || '';
    
    // 读取餐次设置
    const savedMeals = wx.getStorageSync('selectedMeals') || ['breakfast', 'lunch', 'dinner', 'snack'];
    const mealOptions = this.data.mealOptions.map(item => ({
      ...item,
      checked: savedMeals.includes(item.value)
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
    wx.setStorageSync('selectedMeals', selectedMeals);
    
    wx.showToast({ 
      title: '设置已保存', 
      icon: 'success', 
      duration: 1000 
    });
    
    setTimeout(() => {
      wx.navigateBack();
    }, 1000);
  },
  onClearData() {
    wx.showModal({
      title: '确认清除',
      content: '这将清除所有数据，包括已尝试的食物记录。此操作不可恢复。',
      confirmText: '确认清除',
      confirmColor: '#d32f2f',
      success: (res) => {
        if (res.confirm) {
          // 清除所有数据
          wx.clearStorageSync();
          wx.showToast({ 
            title: '数据已清除', 
            icon: 'success', 
            duration: 1500 
          });
          setTimeout(() => {
            wx.reLaunch({ url: '/pages/welcome/welcome' });
          }, 1500);
        }
      }
    });
  },
  
  onShowHelp() {
    this.setData({ showHelpModal: true });
  },
  
  onCloseHelp() {
    this.setData({ showHelpModal: false });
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
  }
}); 