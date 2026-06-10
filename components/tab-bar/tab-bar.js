Component({
  data: {
    tabBarPages: [
      '/pages/home/home',
      '/pages/calendar/calendar',
      '/pages/week/week',
      '/pages/food1/food1'
    ],
    currentPage: '',
    isNavigating: false // 新增状态，用于防止重复点击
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
      console.log('TabBar组件已加载，当前页面:', this.data.currentPage);
      
      // 测试触摸事件是否正常
      this.testTouchEvents();
    }
  },
  methods: {
    // 测试触摸事件是否正常
    testTouchEvents() {
      console.log('测试触摸事件...');
      // 检查触摸事件支持
      if (typeof wx.onTouchStart === 'function') {
        console.log('触摸事件支持正常');
      } else {
        console.log('触摸事件支持异常');
      }
    },
    
    onTab(e) {
      console.log('Tab点击事件触发:', e);
      const url = e.currentTarget.dataset.url;
      if (url) {
        console.log('准备跳转到:', url);
        wx.redirectTo({
          url,
          success: () => {
            console.log('跳转成功:', url);
          },
          fail(err) {
            console.error('跳转失败:', err);
            wx.showToast({ title: '跳转失败：' + (err && err.errMsg ? err.errMsg : '未知错误'), icon: 'none' });
          }
        });
      } else {
        console.error('未找到跳转URL');
      }
    },
    
    onPlus(e) {
      console.log('记录按钮点击事件触发:', e);
      console.log('事件详情:', {
        type: e.type,
        target: e.target,
        currentTarget: e.currentTarget,
        detail: e.detail,
        touches: e.touches,
        changedTouches: e.changedTouches,
        timeStamp: e.timeStamp
      });
      
      // 防止重复点击
      if (this.data.isNavigating) {
        console.log('正在跳转中，忽略重复点击');
        return;
      }
      
      this.setData({ isNavigating: true });
      
      // 显示加载提示
      wx.showLoading({ title: '跳转中...' });
      
      // 检查页面栈状态
      const pages = getCurrentPages();
      console.log('当前页面栈数量:', pages.length);
      console.log('页面栈详情:', pages.map(p => p.route));
      
      // 添加延迟，确保触摸反馈可见
      setTimeout(() => {
        // 如果页面栈接近限制，使用redirectTo
        if (pages.length >= 9) {
          console.log('页面栈接近限制，使用redirectTo');
          wx.redirectTo({ 
            url: '/pages/plan/plan',
            success: () => {
              console.log('跳转到plan页面成功(redirectTo)');
              wx.hideLoading();
            },
            fail: (err) => {
              console.error('redirectTo跳转失败:', err);
              wx.hideLoading();
              wx.showToast({ 
                title: '跳转失败：' + (err && err.errMsg ? err.errMsg : '未知错误'), 
                icon: 'none',
                duration: 2000
              });
            },
            complete: () => {
              // 延迟重置状态，防止快速重复点击
              setTimeout(() => {
                this.setData({ isNavigating: false });
              }, 500);
            }
          });
        } else {
          // 页面栈未满，使用navigateTo
          console.log('页面栈未满，使用navigateTo');
          wx.navigateTo({ 
            url: '/pages/plan/plan',
            success: () => {
              console.log('跳转到plan页面成功(navigateTo)');
              wx.hideLoading();
            },
            fail: (err) => {
              console.error('navigateTo跳转失败:', err);
              wx.hideLoading();
              
              // 如果navigateTo失败，尝试使用redirectTo
              if (err.errMsg && err.errMsg.includes('webview count limit exceed')) {
                console.log('页面栈超限，尝试使用redirectTo');
                wx.redirectTo({
                  url: '/pages/plan/plan',
                  success: () => {
                    console.log('redirectTo跳转成功');
                  },
                  fail: (err2) => {
                    console.error('redirectTo也失败:', err2);
                    wx.showToast({ 
                      title: '跳转失败：页面栈超限', 
                      icon: 'none',
                      duration: 2000
                    });
                  }
                });
              } else {
                wx.showToast({ 
                  title: '跳转失败：' + (err && err.errMsg ? err.errMsg : '未知错误'), 
                  icon: 'none',
                  duration: 2000
                });
              }
            },
            complete: () => {
              // 延迟重置状态，防止快速重复点击
              setTimeout(() => {
                this.setData({ isNavigating: false });
              }, 500);
            }
          });
        }
      }, 100);
    }
  }
}); 