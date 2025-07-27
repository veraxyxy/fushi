Page({
  data: {
    babyName: '',
    birthday: '',
    gender: 'male',
    planStart: ''
  },
  onLoad() {
    // 读取本地数据
    const babyName = wx.getStorageSync('babyName') || '';
    const birthday = wx.getStorageSync('birthday') || '';
    const gender = wx.getStorageSync('gender') || 'male';
    const planStart = wx.getStorageSync('planStart') || '';
    
    this.setData({ babyName, birthday, gender, planStart });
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
  onPlanStartChange(e) {
    this.setData({ planStart: e.detail.value });
  },
  onSave() {
    // 保存设置
    wx.setStorageSync('babyName', this.data.babyName);
    wx.setStorageSync('birthday', this.data.birthday);
    wx.setStorageSync('gender', this.data.gender);
    wx.setStorageSync('planStart', this.data.planStart);
    
    wx.showToast({ 
      title: '设置已保存', 
      icon: 'success', 
      duration: 1500 
    });
    
    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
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
  }
}); 