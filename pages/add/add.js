Page({
  data: {
    food: ''
  },
  onLoad() {
    const food = wx.getStorageSync('todayFood') || '';
    this.setData({ food });
  },
  onNext() {
    wx.navigateTo({ url: '/pages/record/record' });
  }
}) 