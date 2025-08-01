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
    vegePodFoods: ['豌豆', '菜豆', '缸豆', '毛豆', '刀豆', '蚕豆', '扁豆', '四季豆', '花生'],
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
    fishFishFoods: ['三文鱼', '鲈鱼', '鳕鱼', '带鱼'],
    fishShrimpFoods: ['基围虾', '龙虾', '海虾'],
    fishAlgaeFoods: ['紫菜', '海带', '海白菜', '裙带菜'],

    dairyFoods: ['牛奶', '奶酪', '酸奶', '黄油'],
    grainFoods: ['大米', '小米', '小麦', '糯米', '紫米', '面条', '面包', '馒头', '黑米']
  },
  onLoad() {
    this.buildFoodArrays();
  },
  onShow() {
    this.buildFoodArrays();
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
  },
  
  buildFoodArrays() {
    // 获取自定义食物
    const customFoods = wx.getStorageSync('customFoods') || [];
    
    // 按分类组织自定义食物
    const customFoodsByCategory = {};
    customFoods.forEach(food => {
      if (!customFoodsByCategory[food.category]) {
        customFoodsByCategory[food.category] = {};
      }
      if (!customFoodsByCategory[food.category][food.subCategory]) {
        customFoodsByCategory[food.category][food.subCategory] = [];
      }
      customFoodsByCategory[food.category][food.subCategory].push(food.name);
    });
    
    // 构建食物数组，包含自定义食物
    const foodArrays = {
      // 谷物
      grainFoods: ['大米', '小米', '小麦', '糯米', '紫米', '面条', '面包', '馒头', '黑米'],
      
      // 蔬菜
      vegeLeafFoods: ['菠菜', '油菜', '白菜', '娃娃菜', '圆白菜', '生菜', '油麦菜', '上海青', '包菜', '地瓜叶'],
      vegeRootFoods: ['山药', '胡萝卜', '土豆', '萝卜', '红薯', '芋头', '紫薯', '芋头'],
      vegeFlowerFoods: ['西兰花', '菜花'],
      vegeEggplantFoods: ['番茄', '茄子', '辣椒'],
      vegePodFoods: ['豌豆', '菜豆', '缸豆', '毛豆', '刀豆', '蚕豆', '扁豆', '四季豆', '花生'],
      vegeMelonFoods: ['南瓜', '黄瓜', '冬瓜', '丝瓜', '苦瓜'],
      vegeMushroomFoods: ['香菇', '口蘑', '金针菇'],
      
      // 蛋白质
      proteinRedFoods: ['牛肉', '猪肉', '羊肉'],
      proteinWhiteFoods: ['鸡肉', '鸭', '鹅', '鸽子'],
      proteinLiverFoods: ['猪肝', '鹅肝', '鸡肝', '牛肝'],
      proteinEggFoods: ['鸡蛋', '鸭蛋', '鹅蛋', '鸽子蛋', '鹌鹑蛋'],
      
      // 水果
      fruitPomeFoods: ['苹果', '梨', '山楂'],
      fruitStoneFoods: ['红枣', '桃', '李', '杏', '梅', '樱桃'],
      fruitBerryFoods: ['草莓', '蓝莓', '葡萄', '猕猴桃', '蓝莓', '芒果'],
      fruitCitrusFoods: ['橘子', '柑', '橙', '柚子', '柠檬'],
      fruitMelonFoods: ['哈密瓜', '西瓜', '甜瓜'],
      fruitSpecialFoods: ['香蕉', '牛油果', '菠萝', '荔枝', '龙眼', '椰子'],
      
      // 海鲜
      fishFishFoods: ['三文鱼', '鲈鱼', '鳕鱼', '带鱼'],
      fishShrimpFoods: ['基围虾', '龙虾', '海虾'],
      fishAlgaeFoods: ['紫菜', '海带', '海白菜', '裙带菜'],
      
      // 乳制品
      dairyFoods: ['牛奶', '奶酪', '酸奶', '黄油']
    };
    
    // 添加自定义食物到对应分类
    Object.keys(customFoodsByCategory).forEach(category => {
      Object.keys(customFoodsByCategory[category]).forEach(subCategory => {
        const foods = customFoodsByCategory[category][subCategory];
        
        // 根据分类和子分类添加到对应数组
        switch(category) {
          case '谷物':
            foodArrays.grainFoods.push(...foods);
            break;
          case '蔬菜':
            switch(subCategory) {
              case '叶菜类':
                foodArrays.vegeLeafFoods.push(...foods);
                break;
              case '根茎类':
                foodArrays.vegeRootFoods.push(...foods);
                break;
              case '花科类':
                foodArrays.vegeFlowerFoods.push(...foods);
                break;
              case '茄果类':
                foodArrays.vegeEggplantFoods.push(...foods);
                break;
              case '荚果类':
                foodArrays.vegePodFoods.push(...foods);
                break;
              case '瓜果类':
                foodArrays.vegeMelonFoods.push(...foods);
                break;
              case '菌类':
                foodArrays.vegeMushroomFoods.push(...foods);
                break;
            }
            break;
          case '蛋白质':
            switch(subCategory) {
              case '红肉':
                foodArrays.proteinRedFoods.push(...foods);
                break;
              case '白肉':
                foodArrays.proteinWhiteFoods.push(...foods);
                break;
              case '肝脏':
                foodArrays.proteinLiverFoods.push(...foods);
                break;
              case '蛋类':
                foodArrays.proteinEggFoods.push(...foods);
                break;
            }
            break;
          case '水果':
            switch(subCategory) {
              case '仁果类':
                foodArrays.fruitPomeFoods.push(...foods);
                break;
              case '核果类':
                foodArrays.fruitStoneFoods.push(...foods);
                break;
              case '浆果类':
                foodArrays.fruitBerryFoods.push(...foods);
                break;
              case '柑橘类':
                foodArrays.fruitCitrusFoods.push(...foods);
                break;
              case '瓜果类':
                foodArrays.fruitMelonFoods.push(...foods);
                break;
              case '特殊排敏类':
                foodArrays.fruitSpecialFoods.push(...foods);
                break;
            }
            break;
          case '海鲜':
            switch(subCategory) {
              case '鱼类':
                foodArrays.fishFishFoods.push(...foods);
                break;
              case '虾类':
                foodArrays.fishShrimpFoods.push(...foods);
                break;
              case '藻类':
                foodArrays.fishAlgaeFoods.push(...foods);
                break;
            }
            break;
          case '乳制品':
            foodArrays.dairyFoods.push(...foods);
            break;
        }
      });
    });
    
    // 更新data
    this.setData(foodArrays);
  }
}) 