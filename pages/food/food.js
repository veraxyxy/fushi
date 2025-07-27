// pages/food/food.js
const foodlibraryMd = `谷物：
  - 米粉
  - 小麦
  - 糯米
  - 面条
  - 馒头
  - 黑米
蔬菜：
  - 叶菜类：
    • 菠菜
    • 油菜
    • 白菜
    • 娃娃菜
    • 圆白菜
    • 生菜
    • 油麦菜
    • 上海青
    • 包菜
    • 地瓜叶
  - 根茎类：
    • 山药
    • 胡萝卜
    • 土豆
    • 萝卜
    • 红薯
    • 芋头
    • 紫薯
  - 花科类：
    • 西兰花
    • 菜花
  - 茄果类：
    • 番茄
    • 茄子
    • 辣椒
  - 荚果类：
    • 豌豆
    • 菜豆
    • 缸豆
    • 毛豆
    • 刀豆
    • 蚕豆
    • 扁豆
    • 四季豆
  - 瓜果类：
    • 南瓜
    • 黄瓜
    • 冬瓜
    • 丝瓜
    • 苦瓜
  - 菌类：
    • 香菇
    • 口蘑
    • 金针菇
蛋白质：
  - 红肉：
    • 牛肉/猪肉
    • 羊肉
  - 白肉：
    • 鸡肉
    • 鸭
    • 鹅
    • 鸽子
  - 肝脏：
    • 猪肝
    • 鹅肝
    • 鸡肝
    • 牛肝
  - 蛋类：
    • 鸡蛋
    • 鸭蛋
    • 鹅蛋
    • 鸽子蛋
    • 鹌鹑蛋
水果：
  - 仁果类：
    • 苹果
    • 梨
    • 山楂
  - 核果类：
    • 桃
    • 李
    • 杏
    • 梅
    • 樱桃
    • 红枣
  - 浆果类：
    • 草莓
    • 蓝莓
    • 葡萄
    • 猕猴桃
    • 芒果
  - 柑橘类：
    • 橘子
    • 柑
    • 橙
    • 柚子
    • 柠檬
  - 瓜果类：
    • 哈密瓜
    • 西瓜
    • 甜瓜
  - 特殊排敏类：
    • 香蕉
    • 牛油果
    • 菠萝
    • 荔枝
    • 龙眼
    • 椰子
海鲜：
  - 鱼类：
    • 三文鱼
    • 鲈鱼
    • 鳕鱼
  - 虾类：
    • 基围虾
    • 龙虾
    • 海虾
  - 藻类：
    • 紫菜
    • 海带
    • 海白菜
    • 裙带菜
  - 蟹类：
    • 梭子蟹
    • 青蟹
    • 毛蟹
    • 红蟹
  - 贝类：
    • 扇贝
    • 青口
    • 蛏子
    • 生蚝
乳制品：
  - 牛奶
  - 酸奶
  - 黄油`;

function parseFoodLibraryMd(md) {
  const lines = md.split('\n');
  const cats = [];
  let currentCat = null;
  let currentSub = null;
  lines.forEach(line => {
    const catMatch = line.match(/^([\u4e00-\u9fa5]+)：/);
    if (catMatch) {
      currentCat = { name: catMatch[1], subs: [] };
      cats.push(currentCat);
      currentSub = null;
      return;
    }
    const subMatch = line.match(/^\s*-\s*([\u4e00-\u9fa5A-Za-z0-9]+)[:：]/);
    if (subMatch && currentCat) {
      currentSub = { name: subMatch[1], foods: [] };
      currentCat.subs.push(currentSub);
      return;
    }
    const foodMatch = line.match(/^\s*[•·]\s*([\u4e00-\u9fa5A-Za-z0-9/]+)$/);
    if (foodMatch && currentSub) {
      foodMatch[1].split('/').forEach(f => {
        if (f.trim()) currentSub.foods.push(f.trim());
      });
      return;
    }
    // 兼容无小类的食物
    const foodNoSubMatch = line.match(/^\s*-\s*([\u4e00-\u9fa5A-Za-z0-9]+)$/);
    if (foodNoSubMatch && currentCat) {
      if (!currentCat.subs.length) currentCat.subs.push({ name: '', foods: [] });
      currentCat.subs[0].foods.push(foodNoSubMatch[1]);
    }
  });
  return cats;
}

Page({
  data: {
    categories: [],
    currentCategory: '',
    groupedFoods: {},
    groupedFoodsKeys: []
  },
  onLoad() {
    const cats = parseFoodLibraryMd(foodlibraryMd);
    const categories = cats.map(c => c.name);
    this.cats = cats;
    this.setData({
      categories,
      currentCategory: categories[0] || ''
    }, this.loadFoodStatus);
  },
  loadFoodStatus() {
    // 读取record页数据
    const triedFoods = wx.getStorageSync('triedFoods') || [];
    const foodReactions = wx.getStorageSync('foodReactions') || {};
    const foodDates = wx.getStorageSync('foodDates') || {};
    // 构建状态map
    const statusMap = {};
    triedFoods.forEach(f => {
      if (foodReactions[f] === '过敏') {
        statusMap[f] = { status: 'allergy', last_tried: foodDates[f] || '' };
      } else {
        statusMap[f] = { status: 'tried', last_tried: foodDates[f] || '' };
      }
    });
    this.groupFoods(statusMap);
  },
  onCategoryTap(e) {
    this.setData({ currentCategory: e.currentTarget.dataset.cat }, this.loadFoodStatus);
  },
  groupFoods(statusMap = {}) {
    const cat = this.cats.find(c => c.name === this.data.currentCategory);
    if (!cat) return;
    const grouped = {};
    cat.subs.forEach(sub => {
      grouped[sub.name] = sub.foods.map(name => {
        const s = statusMap[name] || { status: 'untried', last_tried: '' };
        return {
          name,
          subcategory: sub.name,
          status: s.status,
          last_tried: s.last_tried
        };
      });
    });
    this.setData({ groupedFoods: grouped, groupedFoodsKeys: Object.keys(grouped) });
  },
  onAddFood() {
    wx.showToast({ title: '跳转新增食物表单', icon: 'none' });
  }
}); 