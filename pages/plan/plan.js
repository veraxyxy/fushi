// 工具函数：将数组补足到4的倍数
function padToFour(arr) {
  const res = arr.slice();
  const remain = arr.length % 4;
  if (remain !== 0) {
    for (let i = 0; i < 4 - remain; i++) {
      res.push('__PLACEHOLDER__'); // 使用特殊占位符来保持布局
    }
  }
  return res;
}

Page({
  data: {
    vegeOpen: false,
    selectedFoodsMap: {},
    vegeLeafFoods: padToFour(['菠菜', '油菜', '白菜', '娃娃菜', '圆白菜', '生菜', '油麦菜', '上海青', '包菜', '地瓜叶']),
    vegeRootFoods: padToFour(['山药', '胡萝卜', '土豆', '萝卜', '红薯', '芋头', '紫薯']),
    vegeFlowerFoods: padToFour(['西兰花', '菜花']),
    vegeEggplantFoods: padToFour(['番茄', '茄子', '辣椒']),
    vegePodFoods: padToFour(['豌豆', '菜豆', '缸豆', '毛豆', '刀豆', '蚕豆', '扁豆', '四季豆']),
    vegeMelonFoods: padToFour(['南瓜', '黄瓜', '冬瓜', '丝瓜', '苦瓜']),
    vegeMushroomFoods: padToFour(['香菇', '口蘑', '金针菇']),
    proteinOpen: false,
    proteinRedFoods: padToFour(['牛肉', '猪肉', '羊肉']),
    proteinWhiteFoods: padToFour(['鸡肉', '鸭', '鹅', '鸽子']),
    proteinLiverFoods: padToFour(['猪肝', '鹅肝', '鸡肝', '牛肝']),
    proteinEggFoods: padToFour(['鸡蛋', '鸭蛋', '鹅蛋', '鸽子蛋', '鹌鹑蛋']),
    fruitOpen: false,
    fruitPomeFoods: padToFour(['苹果', '梨', '山楂']),
    fruitStoneFoods: padToFour(['桃', '李', '杏', '梅', '樱桃', '红枣']),
    fruitBerryFoods: padToFour(['草莓', '蓝莓', '葡萄', '猕猴桃', '芒果']),
    fruitCitrusFoods: padToFour(['橘子', '柑', '橙', '柚子', '柠檬']),
    fruitMelonFoods: padToFour(['哈密瓜', '西瓜', '甜瓜']),
    fruitSpecialFoods: padToFour(['香蕉', '牛油果', '菠萝', '荔枝', '龙眼', '椰子']),
    fishOpen: false,
    fishFishFoods: padToFour(['三文鱼', '鲈鱼', '鳕鱼']),
    fishShrimpFoods: padToFour(['基围虾', '龙虾', '海虾']),
    fishAlgaeFoods: padToFour(['紫菜', '海带', '海白菜', '裙带菜']),
    fishCrabFoods: padToFour(['梭子蟹', '青蟹', '毛蟹', '红蟹']),
    fishShellFoods: padToFour(['扇贝', '青口', '蛏子', '生蚝']),
    dairyOpen: false,
    dairyFoods: padToFour(['牛奶', '酸奶', '黄油']),
    grainOpen: false,
    grainFoods: padToFour(['米粉', '粥/饭', '小麦', '糯米']),
  },
  onLoad(query) {
    const triedFoods = wx.getStorageSync('triedFoods') || [];
    const foodReactions = wx.getStorageSync('foodReactions') || {};
    let grainFoods = this.data.grainFoods;
    // 保证 grainFoods 始终有米粉
    if (!grainFoods.includes('米粉')) {
      grainFoods = ['米粉', ...grainFoods.filter(f => f !== '米粉')];
    }
    this.setData({ triedFoods, grainFoods });
    
    // 保存日期参数
    if (query && query.date) {
      this.setData({ selectedDate: query.date });
    }
    
    if (query && query.triedFoods) {
      const triedFoods = JSON.parse(decodeURIComponent(query.triedFoods));
      const foodReactions = wx.getStorageSync('foodReactions') || {};
      // 保证 grainFoods 始终有米粉
      let grainFoods = this.data.grainFoods;
      if (!grainFoods.includes('米粉')) {
        grainFoods = ['米粉', ...grainFoods.filter(f => f !== '米粉')];
      }
      this.setData({ triedFoods, grainFoods });
      // 假设蔬菜数据库如下（可扩展）
      const allFoods = [
        '菠菜','油菜','白菜','娃娃菜','圆白菜','生菜','油麦菜','上海青','包菜','地瓜叶',
        '山药','胡萝卜','土豆','萝卜','红薯','芋头','紫薯','芋头',
        '西兰花','菜花','番茄','茄子','辣椒','豌豆','菜豆','缸豆','毛豆','刀豆','蚕豆','扁豆','四季豆',
        '南瓜','黄瓜','冬瓜','丝瓜','苦瓜','香菇','口蘑','金针菇'
      ];
      const nextFoods = allFoods.filter(f => !triedFoods.includes(f));
      this.setData({ nextFood: nextFoods[0] || '' });
    }
  },
  onToggleVege() {
    this.setData({ vegeOpen: !this.data.vegeOpen });
  },
  onFoodBtnTap(e) {
    const food = e.currentTarget.dataset.food;
    const map = {...this.data.selectedFoodsMap};
    map[food] = !map[food];
    this.setData({ selectedFoodsMap: map });
  },
  onConfirmFood() {
    const selected = Object.keys(this.data.selectedFoodsMap).filter(k => this.data.selectedFoodsMap[k]);
    
    // 检查是否选择了食物
    if (selected.length === 0) {
      wx.showModal({
        title: '提示',
        content: '请至少选择一种食物',
        showCancel: false,
        confirmText: '确定'
      });
      return;
    }
    
    // 保存本次选择到本地planHistory
    const planHistory = wx.getStorageSync('planHistory') || [];
    planHistory.push({
      time: Date.now(),
      foods: selected
    });
    wx.setStorageSync('planHistory', planHistory);
    // 合并到triedFoods并去重
    let triedFoods = wx.getStorageSync('triedFoods') || [];
    triedFoods = Array.from(new Set(triedFoods.concat(selected)));
    wx.setStorageSync('triedFoods', triedFoods);
    wx.setStorageSync('triedFlag', true); // 自动设置已尝试辅食
    
    // 构建跳转URL，只有当selectedDate存在时才传递日期参数
    let url = '/pages/record/record?foods=' + encodeURIComponent(JSON.stringify(selected));
    if (this.data.selectedDate) {
      url += '&date=' + this.data.selectedDate;
    }
    
    wx.navigateTo({ url });
  },
  onToggleProtein() {
    this.setData({ proteinOpen: !this.data.proteinOpen });
  },
  onToggleFruit() {
    this.setData({ fruitOpen: !this.data.fruitOpen });
  },
  onToggleFish() {
    this.setData({ fishOpen: !this.data.fishOpen });
  },
  onToggleDairy() {
    this.setData({ dairyOpen: !this.data.dairyOpen });
  },
  onToggleGrain() {
    this.setData({ grainOpen: !this.data.grainOpen });
  },
}) 