// app.js
App({
  onLaunch() {
    // 错误处理
    wx.onError((error) => {
      console.error('小程序错误:', error);
    });
    
    // 检查用户信息
    const babyName = wx.getStorageSync('babyName');
    const birthday = wx.getStorageSync('birthday');
    
    if (!babyName || !birthday) {
      wx.redirectTo({
        url: '/pages/welcome/welcome',
        fail: (err) => {
          console.error('跳转到welcome页面失败:', err);
        }
      });
    }
  },
  
  onShow() {
    // 小程序显示时的处理
  },
  
  onHide() {
    // 小程序隐藏时的处理
  },
  
  onError(error) {
    console.error('应用错误:', error);
  },
  
  globalData: {
    // 全局数据
  }
});
