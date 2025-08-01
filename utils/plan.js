// utils/plan.js
const categoryOrder = ["蛋白质", "蔬菜", "水果", "鱼"];
const subCategoryOrder = {
  "蛋白质": ["白肉", "红肉", "肝脏", "蛋"],
  "蔬菜": ["根茎类", "瓜类", "叶菜", "花科类", "茄果类", "豆荚类", "菌类"],
  "水果": ["仁果类", "核果类", "浆果类", "瓜果类", "柑橘类", "分开排敏"],
  "鱼": ["鱼类", "虾类"]
};
const foodsByCategory = {
  "蛋白质": {
    "白肉": ["鸡肉", "鸭", "鹅", "鸽子"],
    "红肉": ["牛肉", "猪肉", "羊肉"],
    "肝脏": ["猪肝", "鹅肝", "鸡肝", "牛肝"],
    "蛋": ["鸡蛋", "鸭蛋", "鹅蛋", "鸽子蛋", "鹌鹑蛋"]
  },
  "蔬菜": {
    "根茎类": ["山药", "胡萝卜", "土豆", "萝卜", "红薯", "芋头", "紫薯"],
    "瓜类": ["南瓜", "黄瓜", "冬瓜", "丝瓜", "苦瓜"],
    "叶菜": ["菠菜", "油菜", "白菜", "娃娃菜", "圆白菜", "生菜", "油麦菜", "上海青", "包菜", "地瓜叶"],
    "花科类": ["西兰花", "菜花"],
    "茄果类": ["番茄", "茄子", "辣椒"],
    "豆荚类": ["豌豆", "菜豆", "缸豆", "毛豆", "刀豆", "蚕豆", "扁豆", "四季豆"],
    "菌类": ["香菇", "口蘑", "金针菇"]
  },
  "水果": {
    "仁果类": ["苹果", "梨", "山楂"],
    "核果类": ["红枣", "桃", "李", "杏", "梅", "樱桃"],
    "浆果类": ["草莓", "蓝莓", "葡萄", "猕猴桃", "芒果"],
    "瓜果类": ["哈密瓜", "西瓜", "甜瓜"],
    "柑橘类": ["橘子", "柑", "橙", "柚子", "柠檬"],
    "分开排敏": ["香蕉", "牛油果", "菠萝", "荔枝", "龙眼", "椰子"]
  },
  "鱼": {
    "鱼类": ["三文鱼", "鲈鱼", "鳕鱼"],
    "虾类": ["基围虾", "龙虾", "海虾"]
  }
};

function generatePlanList({ triedFlag, triedFoods, foodReactions, allergyDates, today, customTodayFood, babyMonth }) {
  // 1. 排除已安全、未到重试日期的过敏
  let exclude = triedFoods.filter(f => foodReactions[f] !== '过敏');
  const now = new Date(today);
  
  Object.keys(foodReactions).forEach(f => {
    if (foodReactions[f] === '过敏' && allergyDates[f]) {
      const allergyDate = new Date(allergyDates[f]);
      const diff = (now - allergyDate) / (1000 * 60 * 60 * 24);
      if (diff < 90) {
        exclude.push(f); // 从14天改为90天（3个月）
      }
    }
  });

  // 2. 生成交替顺序
  let foodQueue = [];
  if (!triedFlag) {
    // 前三天米粉，后续按优先级推荐其它食物
    let recommendFoods = [];
    for (let cat of categoryOrder) {
      for (let sub of subCategoryOrder[cat]) {
        for (let food of (foodsByCategory[cat][sub] || [])) {
          if (!exclude.includes(food)) {
            recommendFoods.push(food);
          }
        }
      }
    }
    foodQueue = ["米粉", "米粉", "米粉"].concat(recommendFoods);
  } else {
    // 直接从蛋白质/蔬菜/水果/鱼交替开始，不再有米粉
    for (let cat of categoryOrder) {
      for (let sub of subCategoryOrder[cat]) {
        for (let food of (foodsByCategory[cat][sub] || [])) {
          if (!exclude.includes(food)) {
            foodQueue.push(food);
          }
        }
      }
    }
  }

  // 3. 生成日期计划，每3天同一食材
  let planList = [];
  let date = new Date(today);
  for (let i = 0; i < foodQueue.length; i++) {
    for (let d = 0; d < 3; d++) {
      let showDate = new Date(date.getTime());
      showDate.setDate(date.getDate() + i * 3 + d);
      planList.push({
        date: `${showDate.getMonth() + 1}月${showDate.getDate()}日`,
        food: foodQueue[i]
      });
    }
  }

  // 4. 换一个逻辑
  if (customTodayFood) {
    // 替换当天-后两天的食物为customTodayFood，并去重
    for (let i = 0; i < 3 && i < planList.length; i++) {
      planList[i].food = customTodayFood;
    }
    // 后面如有重复去重
    let seen = new Set();
    let newPlan = [];
    for (let item of planList) {
      if (!seen.has(item.food)) {
        newPlan.push(item);
        seen.add(item.food);
      }
    }
    planList = newPlan;
  }

  return planList;
}

module.exports = { generatePlanList }; 