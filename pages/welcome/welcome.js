Page({
  data: {
    nickname: '',
    birthday: '',
    gender: 'male'
  },
  
  onLoad() {
    // 检查是否已经填写过宝宝信息
    const babyName = wx.getStorageSync('babyName');
    const birthday = wx.getStorageSync('birthday');
    
    if (babyName && birthday) {
      // 如果已经填写过宝宝信息，直接跳转到home页
      wx.redirectTo({ url: '/pages/home/home' });
      return;
    }
    
    // 如果已经填写过部分信息，加载到表单中
    if (babyName) {
      this.setData({ nickname: babyName });
    }
    if (birthday) {
      this.setData({ birthday: birthday });
    }
    const gender = wx.getStorageSync('gender');
    if (gender) {
      this.setData({ gender: gender });
    }
  },
  onInputNickname(e) {
    this.setData({ nickname: e.detail.value });
  },
  onBirthdayChange(e) {
    this.setData({ birthday: e.detail.value });
  },
  onGenderChange(e) {
    this.setData({ gender: e.detail.value });
  },
  onNext() {
    if (!this.data.nickname || !this.data.birthday) {
      wx.showToast({ title: '请填写昵称和生日', icon: 'none' });
      return;
    }
    wx.setStorageSync('babyName', this.data.nickname);
    wx.setStorageSync('birthday', this.data.birthday);
    wx.setStorageSync('gender', this.data.gender);
    // 首次填写时保存planStart
    if (!wx.getStorageSync('planStart')) {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      wx.setStorageSync('planStart', `${yyyy}-${mm}-${dd}`);
    }

    wx.redirectTo({ url: '/pages/tried/tried' });
  },
}) 