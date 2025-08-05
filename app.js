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
      // 如果没有宝宝信息，跳转到welcome页
      wx.redirectTo({ 
        url: '/pages/welcome/welcome',
        success: () => {
          console.log('跳转到welcome页面成功');
        },
        fail: (err) => {
          console.error('跳转到welcome页面失败:', err);
          // 如果跳转失败，尝试使用navigateTo
          wx.navigateTo({ 
            url: '/pages/welcome/welcome',
            fail: (err2) => {
              console.error('navigateTo也失败:', err2);
            }
          });
        }
      });
    } else {
      // 如果已有宝宝信息，直接跳转到home页
      wx.redirectTo({ 
        url: '/pages/home/home',
        success: () => {
          console.log('跳转到home页面成功');
        },
        fail: (err) => {
          console.error('跳转到home页面失败:', err);
          // 如果跳转失败，尝试使用navigateTo
          wx.navigateTo({ 
            url: '/pages/home/home',
            fail: (err2) => {
              console.error('navigateTo也失败:', err2);
            }
          });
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
