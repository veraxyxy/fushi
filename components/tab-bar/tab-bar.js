Component({
  data: {
    tabBarPages: [
      '/pages/home/home',
      '/pages/calendar/calendar',
      '/pages/week/week',
      '/pages/food1/food1'
    ]
  },
  methods: {
    onTab(e) {
      const url = e.currentTarget.dataset.url;
      if (url) {
        wx.redirectTo({
          url,
          fail(err) {
            wx.showToast({ title: '跳转失败：' + (err && err.errMsg ? err.errMsg : '未知错误'), icon: 'none' });
          }
        });
      }
    },
    onPlus() {
      wx.navigateTo({ url: '/pages/plan/plan' });
    }
  }
}); 