// pages/food1/food1.js
const foodlibraryMd = `谷物：
  - 米粉
  - 粥/饭
  - 小麦
  - 小米
  - 玉米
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
    • 花生
  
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
    • 牛肉
    • 猪肉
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
    • 带鱼
  
  - 虾类：
    • 基围虾
    • 龙虾
    • 海虾
  
  - 藻类：
    • 紫菜
    • 海带
    • 海白菜
    • 裙带菜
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
    const foodNoSubMatch = line.match(/^\s*-\s*([\u4e00-\u9fa5A-Za-z0-9]+)$/);
    if (foodNoSubMatch && currentCat) {
      if (!currentCat.subs.length) currentCat.subs.push({ name: '', foods: [] });
      currentCat.subs[0].foods.push(foodNoSubMatch[1]);
    }
  });
  return cats;
}

// 预设食物名集合（用于判断是否可编辑/删除）
const presetFoodNames = new Set();
(function initPreset() {
  const cats = parseFoodLibraryMd(foodlibraryMd);
  cats.forEach(cat => {
    cat.subs.forEach(sub => {
      sub.foods.forEach(f => presetFoodNames.add(f));
    });
  });
})();

Page({
  data: {
    bigGroup: [],
    filterType: 'all',
    originalBigGroup: [],
    triedCount: 0,
    untriedCount: 0,
    allergyCount: 0,
    likeCount: 0,
    // 新增/编辑食物相关
    showAddModal: false,
    isEditMode: false,
    editFoodOriginalName: '',
    newFoodName: '',
    selectedCategoryIndex: -1,
    selectedSubCategoryIndex: -1,
    categoryOptions: [],
    subCategoryOptions: [],
    // 长按操作菜单
    showActionSheet: false,
    actionFood: null,
    actionIsCustom: false,
  },
  onLoad() {
    this._initFoodData();
  },
  onShow() {
    this.loadFoodStatus();
  },
  _initFoodData() {
    setTimeout(() => {
      const cats = parseFoodLibraryMd(foodlibraryMd);
      const bigGroup = cats.map(cat => ({
        cat: cat.name,
        subs: cat.subs.map(sub => ({
          sub: sub.name && sub.name.trim() ? sub.name : '',
          foods: sub.foods.map(name => ({
            name,
            status: 'untried',
            last_tried: '',
            isCustom: false
          }))
        }))
      }));
      this.cats = cats;
      this.setData({ bigGroup, originalBigGroup: bigGroup }, this.loadFoodStatus);
    }, 100);
  },
  loadFoodStatus() {
    setTimeout(() => {
      const triedFoods = wx.getStorageSync('triedFoods') || [];
      const foodReactions = wx.getStorageSync('foodReactions') || {};
      const foodDates = wx.getStorageSync('foodDates') || {};
      const customFoods = wx.getStorageSync('customFoods') || [];
      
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
      
      // 重新从预设食物构建
      const cats = parseFoodLibraryMd(foodlibraryMd);
      let bigGroup = cats.map(cat => ({
        cat: cat.name,
        subs: cat.subs.map(sub => ({
          sub: sub.name && sub.name.trim() ? sub.name : '',
          foods: sub.foods.map(name => {
            const s = statusMap[name] || { status: 'untried', last_tried: '' };
            return { name, status: s.status, last_tried: s.last_tried, isCustom: false };
          })
        }))
      }));
      
      // 添加自定义食物
      const customFoodsByCategory = {};
      customFoods.forEach(food => {
        if (!customFoodsByCategory[food.category]) {
          customFoodsByCategory[food.category] = {};
        }
        if (!customFoodsByCategory[food.category][food.subCategory]) {
          customFoodsByCategory[food.category][food.subCategory] = [];
        }
        const s = statusMap[food.name] || { status: 'untried', last_tried: '' };
        customFoodsByCategory[food.category][food.subCategory].push({
          name: food.name,
          status: s.status,
          last_tried: s.last_tried,
          isCustom: true
        });
      });
      
      Object.keys(customFoodsByCategory).forEach(category => {
        let categoryGroup = bigGroup.find(group => group.cat === category);
        if (!categoryGroup) {
          categoryGroup = { cat: category, subs: [] };
          bigGroup.push(categoryGroup);
        }
        Object.keys(customFoodsByCategory[category]).forEach(subCategory => {
          let subGroup = categoryGroup.subs.find(sub => sub.sub === subCategory);
          if (!subGroup) {
            subGroup = { sub: subCategory, foods: [] };
            categoryGroup.subs.push(subGroup);
          }
          subGroup.foods.push(...customFoodsByCategory[category][subCategory]);
        });
      });
      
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
      
      const triedAndLikeCount = triedCount + likeCount;
      
      this.setData({ 
        originalBigGroup: bigGroup, 
        triedCount: triedAndLikeCount, 
        untriedCount, 
        allergyCount,
        likeCount
      }, () => {
        this.applyFilter();
      });
    }, 100);
  },
  
  // ====== 长按食物 -> 操作菜单 ======
  onFoodLongPress(e) {
    const { name, isCustom } = e.currentTarget.dataset;
    this.setData({
      showActionSheet: true,
      actionFood: name,
      actionIsCustom: isCustom
    });
  },
  onCloseActionSheet() {
    this.setData({ showActionSheet: false, actionFood: null, actionIsCustom: false });
  },
  onEditFood() {
    const foodName = this.data.actionFood;
    this.setData({ showActionSheet: false });
    
    // 找到该自定义食物的分类信息
    const customFoods = wx.getStorageSync('customFoods') || [];
    const food = customFoods.find(f => f.name === foodName);
    if (!food) {
      wx.showToast({ title: '仅自定义食物可编辑', icon: 'none' });
      return;
    }
    
    const categoryOptions = ['谷物', '蔬菜', '蛋白质', '水果', '海鲜', '乳制品'];
    const catIdx = categoryOptions.indexOf(food.category);
    let subCategoryOptions = this._getSubCategories(food.category);
    const subIdx = subCategoryOptions.indexOf(food.subCategory);
    
    this.setData({
      showAddModal: true,
      isEditMode: true,
      editFoodOriginalName: foodName,
      newFoodName: foodName,
      categoryOptions,
      selectedCategoryIndex: catIdx,
      subCategoryOptions,
      selectedSubCategoryIndex: subIdx >= 0 ? subIdx : -1
    });
  },
  onDeleteFood() {
    const foodName = this.data.actionFood;
    const isCustom = this.data.actionIsCustom;
    this.setData({ showActionSheet: false });
    
    if (!isCustom) {
      wx.showToast({ title: '预设食物不可删除', icon: 'none' });
      return;
    }
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除「${foodName}」吗？`,
      success: (res) => {
        if (res.confirm) {
          // 从customFoods中删除
          let customFoods = wx.getStorageSync('customFoods') || [];
          customFoods = customFoods.filter(f => f.name !== foodName);
          wx.setStorageSync('customFoods', customFoods);
          
          // 从triedFoods中删除
          let triedFoods = wx.getStorageSync('triedFoods') || [];
          triedFoods = triedFoods.filter(f => f !== foodName);
          wx.setStorageSync('triedFoods', triedFoods);
          
          // 从foodReactions中删除
          let foodReactions = wx.getStorageSync('foodReactions') || {};
          delete foodReactions[foodName];
          wx.setStorageSync('foodReactions', foodReactions);
          
          // 从foodDates中删除
          let foodDates = wx.getStorageSync('foodDates') || {};
          delete foodDates[foodName];
          wx.setStorageSync('foodDates', foodDates);
          
          // 清除排敏计划缓存
          wx.removeStorageSync('planFoods');
          wx.removeStorageSync('lastCustomFoodsCount');
          
          this.loadFoodStatus();
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  },
  
  // ====== 新增/编辑食物弹窗 ======
  onAddFood() {
    const categoryOptions = ['谷物', '蔬菜', '蛋白质', '水果', '海鲜', '乳制品'];
    this.setData({ 
      showAddModal: true,
      isEditMode: false,
      editFoodOriginalName: '',
      newFoodName: '',
      categoryOptions,
      selectedCategoryIndex: -1,
      selectedSubCategoryIndex: -1,
      subCategoryOptions: []
    });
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
    const filteredBigGroup = originalBigGroup.map(group => ({
      cat: group.cat,
      subs: group.subs.map(sub => ({
        sub: sub.sub,
        foods: sub.foods.filter(item => {
          if (filterType === 'tried') {
            return item.status === 'tried' || item.status === 'like';
          }
          return item.status === filterType;
        })
      })).filter(sub => sub.foods.length > 0)
    })).filter(group => group.subs.length > 0);
    this.setData({ bigGroup: filteredBigGroup });
  },
  
  onFoodNameInput(e) {
    this.setData({ newFoodName: e.detail.value });
  },
  
  _getSubCategories(category) {
    switch(category) {
      case '谷物': return ['无子分类'];
      case '蔬菜': return ['叶菜类', '根茎类', '花科类', '茄果类', '荚果类', '瓜果类', '菌类'];
      case '蛋白质': return ['红肉', '白肉', '肝脏', '蛋类'];
      case '水果': return ['仁果类', '核果类', '浆果类', '柑橘类', '瓜果类', '特殊排敏类'];
      case '海鲜': return ['鱼类', '虾类', '藻类'];
      case '乳制品': return ['无子分类'];
      default: return [];
    }
  },
  
  onCategoryChange(e) {
    const index = parseInt(e.detail.value);
    const category = this.data.categoryOptions[index];
    const subCategoryOptions = this._getSubCategories(category);
    this.setData({ 
      selectedCategoryIndex: index,
      selectedSubCategoryIndex: -1,
      subCategoryOptions
    });
  },
  
  onSubCategoryChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({ selectedSubCategoryIndex: index });
  },
  
  onCancelAdd() {
    this.setData({ 
      showAddModal: false,
      isEditMode: false,
      editFoodOriginalName: '',
      newFoodName: '',
      selectedCategoryIndex: -1,
      selectedSubCategoryIndex: -1,
      subCategoryOptions: []
    });
  },
  
  stopPropagation() {},
  
  onConfirmAdd() {
    const { newFoodName, selectedCategoryIndex, selectedSubCategoryIndex, categoryOptions, subCategoryOptions, isEditMode, editFoodOriginalName } = this.data;
    
    if (!newFoodName.trim()) {
      wx.showToast({ title: '请输入食物名称', icon: 'none' });
      return;
    }
    if (selectedCategoryIndex === -1) {
      wx.showToast({ title: '请选择食物分类', icon: 'none' });
      return;
    }
    
    const category = categoryOptions[selectedCategoryIndex];
    const subCategory = subCategoryOptions.length > 0 && selectedSubCategoryIndex >= 0 
      ? subCategoryOptions[selectedSubCategoryIndex] 
      : '';
    
    const trimmedName = newFoodName.trim();
    
    // 检查食物是否已存在（编辑模式下允许保持原名）
    const existingFoods = this.getAllFoods();
    if (existingFoods.includes(trimmedName) && !(isEditMode && trimmedName === editFoodOriginalName)) {
      wx.showToast({ title: '该食物已存在', icon: 'none' });
      return;
    }
    
    let customFoods = wx.getStorageSync('customFoods') || [];
    
    if (isEditMode) {
      // 编辑模式：更新已有食物
      const idx = customFoods.findIndex(f => f.name === editFoodOriginalName);
      if (idx >= 0) {
        customFoods[idx] = {
          name: trimmedName,
          category: category,
          subCategory: subCategory,
          timestamp: customFoods[idx].timestamp
        };
        
        // 如果食物名变了，更新关联数据
        if (trimmedName !== editFoodOriginalName) {
          let triedFoods = wx.getStorageSync('triedFoods') || [];
          const triedIdx = triedFoods.indexOf(editFoodOriginalName);
          if (triedIdx >= 0) triedFoods[triedIdx] = trimmedName;
          wx.setStorageSync('triedFoods', triedFoods);
          
          let foodReactions = wx.getStorageSync('foodReactions') || {};
          if (foodReactions[editFoodOriginalName] !== undefined) {
            foodReactions[trimmedName] = foodReactions[editFoodOriginalName];
            delete foodReactions[editFoodOriginalName];
            wx.setStorageSync('foodReactions', foodReactions);
          }
          
          let foodDates = wx.getStorageSync('foodDates') || {};
          if (foodDates[editFoodOriginalName] !== undefined) {
            foodDates[trimmedName] = foodDates[editFoodOriginalName];
            delete foodDates[editFoodOriginalName];
            wx.setStorageSync('foodDates', foodDates);
          }
        }
      }
      wx.setStorageSync('customFoods', customFoods);
      wx.showToast({ title: '修改成功', icon: 'success' });
    } else {
      // 新增模式
      customFoods.push({
        name: trimmedName,
        category: category,
        subCategory: subCategory,
        timestamp: Date.now()
      });
      wx.setStorageSync('customFoods', customFoods);
      wx.showToast({ title: '添加成功', icon: 'success' });
    }
    
    wx.removeStorageSync('planFoods');
    wx.removeStorageSync('lastCustomFoodsCount');
    this.loadFoodStatus();
    this.onCancelAdd();
  },
  
  getAllFoods() {
    const allFoods = [];
    // 预设食物
    presetFoodNames.forEach(name => allFoods.push(name));
    // 自定义食物
    const customFoods = wx.getStorageSync('customFoods') || [];
    customFoods.forEach(food => allFoods.push(food.name));
    return allFoods;
  }
});
