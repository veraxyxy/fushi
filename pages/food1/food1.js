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
    // 新增食物相关
    showAddModal: false,
    newFoodName: '',
    selectedCategoryIndex: -1,
    selectedSubCategoryIndex: -1,
    categoryOptions: [],
    subCategoryOptions: [],
  },
  onLoad() {
    // 使用setTimeout延迟执行，避免阻塞UI
    setTimeout(() => {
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
    }, 100);
  },
  loadFoodStatus() {
    // 使用setTimeout延迟执行，避免阻塞UI
    setTimeout(() => {
      // 读取record页数据
      const triedFoods = wx.getStorageSync('triedFoods') || [];
      const foodReactions = wx.getStorageSync('foodReactions') || {};
      const foodDates = wx.getStorageSync('foodDates') || {};
      const customFoods = wx.getStorageSync('customFoods') || [];
      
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
      
      // 更新大类分组的状态（包括自定义食物）
      let bigGroup = this.data.originalBigGroup.map(group => ({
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
          last_tried: s.last_tried
        });
      });
      
      // 将自定义食物合并到现有分类中
      Object.keys(customFoodsByCategory).forEach(category => {
        let categoryGroup = bigGroup.find(group => group.cat === category);
        if (!categoryGroup) {
          // 如果分类不存在，创建新分类
          categoryGroup = {
            cat: category,
            subs: []
          };
          bigGroup.push(categoryGroup);
        }
        
        Object.keys(customFoodsByCategory[category]).forEach(subCategory => {
          let subGroup = categoryGroup.subs.find(sub => sub.sub === subCategory);
          if (!subGroup) {
            // 如果子分类不存在，创建新子分类
            subGroup = {
              sub: subCategory,
              foods: []
            };
            categoryGroup.subs.push(subGroup);
          }
          
          // 添加自定义食物到子分类
          subGroup.foods.push(...customFoodsByCategory[category][subCategory]);
        });
      });
      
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
      
      // 已排敏数量 = tried + like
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
  onAddFood() {
    // 初始化分类选项
    const categoryOptions = ['谷物', '蔬菜', '蛋白质', '水果', '海鲜', '乳制品'];
    this.setData({ 
      showAddModal: true,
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
    
    // 根据筛选类型过滤食物
    const filteredBigGroup = originalBigGroup.map(group => ({
      cat: group.cat,
      subs: group.subs.map(sub => ({
        sub: sub.sub,
        foods: sub.foods.filter(item => {
          if (filterType === 'tried') {
            // 已排敏包含 tried 和 like 状态
            return item.status === 'tried' || item.status === 'like';
          }
          return item.status === filterType;
        })
      })).filter(sub => sub.foods.length > 0) // 移除空的子分类
    })).filter(group => group.subs.length > 0); // 移除空的大分类
    
    this.setData({ bigGroup: filteredBigGroup });
  },
  
  // 新增食物相关方法
  onFoodNameInput(e) {
    this.setData({ newFoodName: e.detail.value });
  },
  
  onCategoryChange(e) {
    const index = parseInt(e.detail.value);
    const category = this.data.categoryOptions[index];
    let subCategoryOptions = [];
    
    // 根据选择的分类设置子分类选项
    switch(category) {
      case '谷物':
        subCategoryOptions = ['无子分类'];
        break;
      case '蔬菜':
        subCategoryOptions = ['叶菜类', '根茎类', '花科类', '茄果类', '荚果类', '瓜果类', '菌类'];
        break;
      case '蛋白质':
        subCategoryOptions = ['红肉', '白肉', '肝脏', '蛋类'];
        break;
      case '水果':
        subCategoryOptions = ['仁果类', '核果类', '浆果类', '柑橘类', '瓜果类', '特殊排敏类'];
        break;
      case '海鲜':
        subCategoryOptions = ['鱼类', '虾类', '藻类'];
        break;
      case '乳制品':
        subCategoryOptions = ['无子分类'];
        break;
    }
    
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
      newFoodName: '',
      selectedCategoryIndex: -1,
      selectedSubCategoryIndex: -1,
      subCategoryOptions: []
    });
  },
  
  stopPropagation() {
    // 阻止事件冒泡
  },
  
  onConfirmAdd() {
    const { newFoodName, selectedCategoryIndex, selectedSubCategoryIndex, categoryOptions, subCategoryOptions } = this.data;
    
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
    
    // 检查食物是否已存在
    const existingFoods = this.getAllFoods();
    if (existingFoods.includes(newFoodName.trim())) {
      wx.showToast({ title: '该食物已存在', icon: 'none' });
      return;
    }
    
    // 保存自定义食物到本地存储
    const customFoods = wx.getStorageSync('customFoods') || [];
    const newFood = {
      name: newFoodName.trim(),
      category: category,
      subCategory: subCategory,
      timestamp: Date.now()
    };
    
    customFoods.push(newFood);
    wx.setStorageSync('customFoods', customFoods);
    
    // 清除本地存储的计划，强制重新生成包含自定义食物的计划
    wx.removeStorageSync('planFoods');
    wx.removeStorageSync('lastCustomFoodsCount');
    
    // 重新加载食物状态
    this.loadFoodStatus();
    
    // 关闭弹窗
    this.onCancelAdd();
    
    wx.showToast({ title: '添加成功', icon: 'success' });
  },
  
  getAllFoods() {
    // 获取所有食物名称（包括自定义食物）
    const allFoods = [];
    
    // 从原始食物库获取
    this.data.originalBigGroup.forEach(group => {
      group.subs.forEach(sub => {
        sub.foods.forEach(food => {
          allFoods.push(food.name);
        });
      });
    });
    
    // 从自定义食物获取
    const customFoods = wx.getStorageSync('customFoods') || [];
    customFoods.forEach(food => {
      allFoods.push(food.name);
    });
    
    return allFoods;
  }
}); 