Page({
  onSelect(e) {
    const value = e.currentTarget.dataset.value === 'true';
    if (value) {
      wx.navigateTo({ url: '/pages/plan/plan' });
    } else {
      wx.navigateTo({ url: '/pages/home/home' });
    }
  }
}) 