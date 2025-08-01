Component({
  data: {
    tabBarPages: [
      '/pages/home/home',
      '/pages/calendar/calendar',
      '/pages/week/week',
      '/pages/food1/food1'
    ],
    currentPage: ''
  },
  lifetimes: {
    attached() {
      // 获取当前页面路径
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      if (currentPage) {
        this.setData({
          currentPage: '/' + currentPage.route
        });
      }
    }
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