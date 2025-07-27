import { generatePlanList } from '../../utils/plan';

Page({
  data: {
    todayFood: '',
    canChange: true
  },
  onLoad() {
    const triedFlag = wx.getStorageSync('triedFlag') || false;
    const triedFoods = wx.getStorageSync('triedFoods') || [];
    const foodReactions = wx.getStorageSync('foodReactions') || {};
    const allergyDates = wx.getStorageSync('allergyDates') || {};
    const customTodayFood = wx.getStorageSync('customTodayFood') || '';
    const today = this.formatDate(new Date());
    const birthday = wx.getStorageSync('birthday') || '';
    const {month: babyMonth, day: babyDay} = this.getMonthDay(birthday);
    const planList = generatePlanList({
      triedFlag, triedFoods, foodReactions, allergyDates, today, customTodayFood, babyMonth
    });
    let todayFood = planList.length > 0 ? planList[0].food : '';
    if (customTodayFood) todayFood = customTodayFood;
    // 未尝试辅食前三天不能换
    let canChange = true;
    if (!triedFlag && planList.length > 0 && planList[0].food === '米粉') canChange = false;
    this.setData({ todayFood, canChange });
  },
  onChange() {
    // 跳转到换食物页，选中后存customTodayFood，返回刷新
    wx.navigateTo({ url: '/pages/card1/card1' });
  },
  onAccept() {
    // 清除customTodayFood，今日建议食物归为默认
    wx.removeStorageSync('customTodayFood');
    this.onLoad();
  },
  onList() {
    wx.navigateTo({ url: '/pages/list/list' });
  },
  formatDate(date) {
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  },
  getMonthDay(birthday) {
    if (!birthday) return {month: 0, day: 0};
    const birth = new Date(birthday);
    const now = new Date();
    let m = now.getFullYear() * 12 + now.getMonth() - (birth.getFullYear() * 12 + birth.getMonth());
    let d = now.getDate() - birth.getDate();
    if (d < 0) { m -= 1; d += 30; }
    return {month: m, day: d};
  }
}); 