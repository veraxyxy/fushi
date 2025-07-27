// pages/food1/food1.js
const foodlibraryMd = `谷物：
  - 米粉
  - 粥/饭
  - 小麦
  - 糯米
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
    • 哈密瓜`; 

function parseFoodLibraryMd(md) {
  const lines = md.split('\n');
  const cats = [];
  let currentCat = null;
  let currentSub = null;
  lines.forEach(line => {
    // 优化：允许大类名和冒号之间有空格
    const catMatch = line.match(/^\s*([\u4e00-\u9fa5]+)\s*：/);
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
    bigGroup: [], // [{cat: '谷物', subs: [{sub: '叶菜类', foods: [...]}, ...]}, ...]
    filterType: 'all', // 筛选类型：all, tried, untried, allergy, like
    originalBigGroup: [], // 保存原始数据用于筛选
    triedCount: 0,
    untriedCount: 0,
    allergyCount: 0,
    likeCount: 0,
  },
  onLoad() {
    const cats = parseFoodLibraryMd(foodlibraryMd);
    // 构建大类分组
    const bigGroup = cats.map(cat => ({
      cat: cat.name,
      subs: cat.subs.map(sub => ({
        sub: sub.name && sub.name.trim() ? sub.name : '',
        foods: sub.foods.map(name => ({
          name,
          status: 'untried',
          last_tried: ''
        }))
      }))
    }));
    this.cats = cats;
    this.setData({ bigGroup, originalBigGroup: bigGroup }, this.loadFoodStatus);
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
      } else if (foodReactions[f] === '喜欢') {
        statusMap[f] = { status: 'like', last_tried: foodDates[f] || '' };
      } else {
        statusMap[f] = { status: 'tried', last_tried: foodDates[f] || '' };
      }
    });
    // 更新大类分组的状态
    const bigGroup = this.data.originalBigGroup.map(group => ({
      cat: group.cat,
      subs: group.subs.map(sub => ({
        sub: sub.sub,
        foods: sub.foods.map(item => {
          const s = statusMap[item.name] || { status: 'untried', last_tried: '' };
          return {
            name: item.name,
            status: s.status,
            last_tried: s.last_tried
          };
        })
      }))
    }));
    
    // 计算各状态的食物数量
    let triedCount = 0, untriedCount = 0, allergyCount = 0, likeCount = 0;
    bigGroup.forEach(group => {
      group.subs.forEach(sub => {
        sub.foods.forEach(food => {
          if (food.status === 'tried') triedCount++;
          else if (food.status === 'untried') untriedCount++;
          else if (food.status === 'allergy') allergyCount++;
          else if (food.status === 'like') likeCount++;
        });
      });
    });
    
    this.setData({ 
      originalBigGroup: bigGroup, 
      triedCount, 
      untriedCount, 
      allergyCount,
      likeCount
    }, () => {
      this.applyFilter();
    });
  },
  onAddFood() {
    wx.navigateTo({ url: '/pages/plan/plan' });
  },
  onFilterTap(e) {
    const filterType = e.currentTarget.dataset.type;
    this.setData({ filterType }, () => {
      this.applyFilter();
    });
  },
  applyFilter() {
    const { originalBigGroup, filterType } = this.data;
    if (filterType === 'all') {
      this.setData({ bigGroup: originalBigGroup });
      return;
    }
    
    // 根据筛选类型过滤食物
    const filteredBigGroup = originalBigGroup.map(group => ({
      cat: group.cat,
      subs: group.subs.map(sub => ({
        sub: sub.sub,
        foods: sub.foods.filter(item => item.status === filterType)
      })).filter(sub => sub.foods.length > 0) // 移除空的子分类
    })).filter(group => group.subs.length > 0); // 移除空的大分类
    
    this.setData({ bigGroup: filteredBigGroup });
  }
}); 