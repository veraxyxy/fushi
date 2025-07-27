// app.js
App({
  onLaunch() {
    const babyName = wx.getStorageSync('babyName');
    const birthday = wx.getStorageSync('birthday');
    if (!babyName || !birthday) {
      wx.redirectTo({ url: '/pages/welcome/welcome' });
    }
  }
});
