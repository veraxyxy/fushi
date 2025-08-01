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
    vegePodFoods: padToFour(['豌豆', '菜豆', '缸豆', '毛豆', '刀豆', '蚕豆', '扁豆', '四季豆', '花生']),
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
    fishFishFoods: padToFour(['三文鱼', '鲈鱼', '鳕鱼', '带鱼']),
    fishShrimpFoods: padToFour(['基围虾', '龙虾', '海虾']),
    fishAlgaeFoods: padToFour(['紫菜', '海带', '海白菜', '裙带菜']),

    dairyOpen: false,
    dairyFoods: padToFour(['牛奶', '酸奶', '黄油']),
    grainOpen: false,
    grainFoods: padToFour(['米粉', '粥/饭', '小麦', '小米', '玉米']),
  },
  onLoad(query) {
    const triedFoods = wx.getStorageSync('triedFoods') || [];
    const foodReactions = wx.getStorageSync('foodReactions') || {};
    
    // 动态构建食物数组，包含自定义食物
    this.buildFoodArrays();
    
    // 保存日期参数
    if (query && query.date) {
      this.setData({ selectedDate: query.date });
    }
    
    if (query && query.triedFoods) {
      const triedFoods = JSON.parse(decodeURIComponent(query.triedFoods));
      const foodReactions = wx.getStorageSync('foodReactions') || {};
      this.setData({ triedFoods });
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
      grainFoods: ['米粉', '粥/饭', '小麦', '小米', '玉米'],
      
      // 蔬菜
      vegeLeafFoods: ['菠菜', '油菜', '白菜', '娃娃菜', '圆白菜', '生菜', '油麦菜', '上海青', '包菜', '地瓜叶'],
      vegeRootFoods: ['山药', '胡萝卜', '土豆', '萝卜', '红薯', '芋头', '紫薯'],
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
      fruitStoneFoods: ['桃', '李', '杏', '梅', '樱桃', '红枣'],
      fruitBerryFoods: ['草莓', '蓝莓', '葡萄', '猕猴桃', '芒果'],
      fruitCitrusFoods: ['橘子', '柑', '橙', '柚子', '柠檬'],
      fruitMelonFoods: ['哈密瓜', '西瓜', '甜瓜'],
      fruitSpecialFoods: ['香蕉', '牛油果', '菠萝', '荔枝', '龙眼', '椰子'],
      
      // 海鲜
      fishFishFoods: ['三文鱼', '鲈鱼', '鳕鱼', '带鱼'],
      fishShrimpFoods: ['基围虾', '龙虾', '海虾'],
      fishAlgaeFoods: ['紫菜', '海带', '海白菜', '裙带菜'],
      
      // 乳制品
      dairyFoods: ['牛奶', '酸奶', '黄油']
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
    
    // 应用padToFour函数并更新data
    const updatedData = {};
    Object.keys(foodArrays).forEach(key => {
      updatedData[key] = padToFour(foodArrays[key]);
    });
    
    this.setData(updatedData);
  }
}); 