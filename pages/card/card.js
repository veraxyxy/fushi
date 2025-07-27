Page({
  data: {
    vegeOpen: false,
    proteinOpen: false,
    fruitOpen: false,
    fishOpen: false,
    dairyOpen: false,
    grainOpen: false,
    selectedFood: '',
    vegeLeafFoods: ['菠菜', '油菜', '白菜', '娃娃菜', '圆白菜', '生菜', '油麦菜', '上海青', '包菜', '地瓜叶'],
    vegeRootFoods: ['山药', '胡萝卜', '土豆', '萝卜', '红薯', '芋头', '紫薯', '芋头'],
    vegeFlowerFoods: ['西兰花', '菜花'],
    vegeEggplantFoods: ['番茄', '茄子', '辣椒'],
    vegePodFoods: ['豌豆', '菜豆', '缸豆', '毛豆', '刀豆', '蚕豆', '扁豆', '四季豆'],
    vegeMelonFoods: ['南瓜', '黄瓜', '冬瓜', '丝瓜', '苦瓜'],
    vegeMushroomFoods: ['香菇', '口蘑', '金针菇'],
    proteinRedFoods: ['牛肉', '猪肉', '羊肉'],
    proteinWhiteFoods: ['鸡肉', '鸭', '鹅', '鸽子'],
    proteinLiverFoods: ['猪肝', '鹅肝', '鸡肝', '牛肝'],
    proteinEggFoods: ['鸡蛋', '鸭蛋', '鹅蛋', '鸽子蛋', '鹌鹑蛋'],
    fruitPomeFoods: ['苹果', '梨', '山楂'],
    fruitStoneFoods: ['红枣', '桃', '李', '杏', '梅', '樱桃'],
    fruitBerryFoods: ['草莓', '蓝莓', '葡萄', '猕猴桃', '蓝莓', '芒果'],
    fruitCitrusFoods: ['橘子', '柑', '橙', '柚子', '柠檬'],
    fruitMelonFoods: ['哈密瓜', '西瓜', '甜瓜'],
    fruitSpecialFoods: ['香蕉', '牛油果', '菠萝', '荔枝', '龙眼', '椰子'],
    fishFishFoods: ['三文鱼', '鲈鱼', '鳕鱼'],
    fishShrimpFoods: ['基围虾', '龙虾', '海虾'],
    fishAlgaeFoods: ['紫菜', '还带', '海白菜', '裙带菜'],
    fishCrabFoods: ['梭子蟹', '青蟹', '毛蟹', '红蟹'],
    fishShellFoods: ['扇贝', '青口', '蛏子', '生蚝'],
    dairyFoods: ['牛奶', '奶酪', '酸奶', '黄油'],
    grainFoods: ['大米', '小米', '小麦', '糯米', '紫米', '面条', '面包', '馒头', '黑米']
  },
  onToggleVege() { this.setData({ vegeOpen: !this.data.vegeOpen }); },
  onToggleProtein() { this.setData({ proteinOpen: !this.data.proteinOpen }); },
  onToggleFruit() { this.setData({ fruitOpen: !this.data.fruitOpen }); },
  onToggleFish() { this.setData({ fishOpen: !this.data.fishOpen }); },
  onToggleDairy() { this.setData({ dairyOpen: !this.data.dairyOpen }); },
  onToggleGrain() { this.setData({ grainOpen: !this.data.grainOpen }); },
  onSelectFood(e) { this.setData({ selectedFood: e.currentTarget.dataset.food }); },
  onOk() {
    if (!this.data.selectedFood) {
      wx.showToast({ title: '请选择食物', icon: 'none' });
      return;
    }
    wx.setStorageSync('todayFood', this.data.selectedFood);
    // 返回taste页并刷新todayFood
    const pages = getCurrentPages();
    if (pages.length > 1) {
      const prevPage = pages[pages.length - 2];
      if (prevPage && prevPage.route === 'pages/taste/taste') {
        prevPage.onShow && prevPage.onShow();
      }
    }
    wx.navigateBack();
  }
}) 