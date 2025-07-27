Page({
  data: {
    todayMenu: [], // 今日菜谱
    mainFood: '', // 今日尝鲜食物
    otherFoods: [], // 其他推荐
    babyMonth: 0,
    babyDay: 0
  },
  onLoad() {
    // 这里后续实现：获取taste页今日建议食物、list页当前日期食物、推荐其他食物
  },
  onChangeFood(e) {
    // 跳转到card1页面更换食物
  },
  onSave() {
    // 保存今日菜谱
  },
  onWeek() {
    wx.navigateTo({ url: '/pages/week/week' });
  },
  onBack() {
    wx.redirectTo({ url: '/pages/taste/taste' });
  }
}) 