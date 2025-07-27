import { generatePlanList } from '../../utils/plan';

Page({
  data: {
    planList: [],
    todayFood: '',
    todayDate: '',
    customTodayFood: '',
    babyMonth: 0,
    babyDay: 0
  },
  onLoad() {
    const triedFlag = wx.getStorageSync('triedFlag') || false;
    const triedFoods = wx.getStorageSync('triedFoods') || [];
    const foodReactions = wx.getStorageSync('foodReactions') || {};
    const allergyDates = wx.getStorageSync('allergyDates') || {};
    const customTodayFood = wx.getStorageSync('customTodayFood') || '';
    const today = this.formatDate(new Date());
    // 计算宝宝月龄
    const birthday = wx.getStorageSync('birthday') || '';
    const {month: babyMonth, day: babyDay} = this.getMonthDay(birthday);
    // 生成排敏计划
    const planList = generatePlanList({
      triedFlag, triedFoods, foodReactions, allergyDates, today, customTodayFood, babyMonth
    });
    // 今日食物
    let todayFood = planList.length > 0 ? planList[0].food : '';
    if (customTodayFood) todayFood = customTodayFood;
    this.setData({ planList, todayFood, todayDate: this.formatDateCN(new Date()), customTodayFood, babyMonth, babyDay });
  },
  onBack() {
    wx.redirectTo({ url: '/pages/taste/taste' });
  },
  formatDate(date) {
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  },
  formatDateCN(date) {
    const m = date.getMonth() + 1;
    const d = date.getDate();
    return `${m}月${d}日`;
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