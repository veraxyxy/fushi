/**
 * 测试角色定义 — 用于 QA / 开发调试
 * 日期均相对「今天」计算，保证用例长期有效
 */

function formatYMD(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function daysAgo(n) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return formatYMD(d);
}

function monthsAgo(n) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setMonth(d.getMonth() - n);
  return formatYMD(d);
}

function chineseDateFromYMD(ymd) {
  const [, m, day] = ymd.split('-');
  return `${parseInt(m, 10)}月${parseInt(day, 10)}日`;
}

const PERSONAS = {
  empty: {
    id: 'empty',
    name: '空白用户',
    desc: '无任何本地数据，验证 welcome 引导流程',
    build() {
      return null;
    }
  },
  newbie: {
    id: 'newbie',
    name: '新手·豆豆',
    desc: '6 个月，刚开排敏，未标记已尝试辅食',
    build() {
      const planStart = daysAgo(7);
      return {
        babyName: '豆豆',
        birthday: monthsAgo(6),
        gender: 'male',
        planStart,
        triedFlag: false,
        triedFoods: [],
        foodReactions: {},
        foodDates: {},
        foodNotes: {},
        allergyDates: {},
        historyList: [],
        selectedMeals: ['breakfast'],
        customFoods: []
      };
    }
  },
  active: {
    id: 'active',
    name: '进阶·小宝',
    desc: '8 个月，已尝试多种食物，排敏进行约 45 天',
    build() {
      const planStart = daysAgo(45);
      const triedFoods = ['米粉', '胡萝卜', '南瓜', '苹果', '鸡肉', '菠菜', '土豆'];
      const foodReactions = {
        米粉: '已尝试',
        胡萝卜: '喜欢',
        南瓜: '已尝试',
        苹果: '喜欢',
        鸡肉: '已尝试',
        菠菜: '已尝试',
        土豆: '喜欢'
      };
      const todayCN = chineseDateFromYMD(daysAgo(0));
      const yesterdayCN = chineseDateFromYMD(daysAgo(1));
      return {
        babyName: '小宝',
        birthday: monthsAgo(8),
        gender: 'male',
        planStart,
        triedFlag: true,
        triedFoods,
        foodReactions,
        foodDates: {
          米粉: daysAgo(40),
          胡萝卜: daysAgo(35),
          南瓜: daysAgo(20)
        },
        foodNotes: { 胡萝卜: '很爱吃' },
        allergyDates: {},
        historyList: [
          { food: '胡萝卜', date: yesterdayCN, reaction: '喜欢', note: '很爱吃' },
          { food: '南瓜', date: todayCN, reaction: '已尝试', note: '' }
        ],
        selectedMeals: ['breakfast', 'lunch', 'snack'],
        customFoods: []
      };
    }
  },
  allergy: {
    id: 'allergy',
    name: '过敏·朵朵',
    desc: '9 个月，鸡蛋过敏，验证过敏展示与计划刷新',
    build() {
      const planStart = daysAgo(60);
      const eggAllergyDate = daysAgo(30);
      const triedFoods = ['米粉', '胡萝卜', '鸡蛋', '苹果', '鸡肉'];
      return {
        babyName: '朵朵',
        birthday: monthsAgo(9),
        gender: 'female',
        planStart,
        triedFlag: true,
        triedFoods,
        foodReactions: {
          米粉: '已尝试',
          胡萝卜: '已尝试',
          鸡蛋: '过敏',
          苹果: '喜欢',
          鸡肉: '已尝试'
        },
        foodDates: {
          鸡蛋: eggAllergyDate
        },
        foodNotes: { 鸡蛋: '起红疹' },
        allergyDates: { 鸡蛋: eggAllergyDate },
        historyList: [
          {
            food: '鸡蛋',
            date: chineseDateFromYMD(eggAllergyDate),
            reaction: '过敏',
            note: '起红疹'
          }
        ],
        selectedMeals: ['breakfast', 'lunch', 'snack'],
        customFoods: []
      };
    }
  },
  veteran: {
    id: 'veteran',
    name: '老用户·果果',
    desc: '13 个月，排敏 120 天，餐次全开，含自定义食物',
    build() {
      const planStart = daysAgo(120);
      const triedFoods = [
        '米粉', '胡萝卜', '南瓜', '苹果', '鸡肉', '菠菜', '土豆',
        '牛肉', '西兰花', '香蕉', '三文鱼', '酸奶'
      ];
      const foodReactions = {};
      triedFoods.forEach(f => { foodReactions[f] = '已尝试'; });
      return {
        babyName: '果果',
        birthday: monthsAgo(13),
        gender: 'female',
        planStart,
        triedFlag: true,
        triedFoods,
        foodReactions,
        foodDates: {},
        foodNotes: {},
        allergyDates: {},
        historyList: [],
        selectedMeals: ['breakfast', 'lunch', 'dinner', 'snack', 'snack2'],
        customFoods: [
          { name: '紫薯泥', category: '蔬菜', subCategory: '根茎类' }
        ]
      };
    }
  },
  edge6m: {
    id: 'edge6m',
    name: '边界·小月',
    desc: '刚好 6 个月，仅早餐餐次',
    build() {
      return {
        babyName: '小月',
        birthday: monthsAgo(6),
        gender: 'male',
        planStart: daysAgo(3),
        triedFlag: true,
        triedFoods: ['米粉'],
        foodReactions: { 米粉: '已尝试' },
        foodDates: { 米粉: daysAgo(2) },
        foodNotes: {},
        allergyDates: {},
        historyList: [
          {
            food: '米粉',
            date: chineseDateFromYMD(daysAgo(2)),
            reaction: '已尝试',
            note: ''
          }
        ],
        selectedMeals: ['breakfast'],
        customFoods: []
      };
    }
  }
};

function getTestPersonaList() {
  return Object.values(PERSONAS).map(p => ({
    id: p.id,
    name: p.name,
    desc: p.desc
  }));
}

function getTestPersona(id) {
  return PERSONAS[id] || null;
}

/**
 * 写入角色数据到本地存储，并触发排敏计划生成
 */
function applyTestPersona(id) {
  const persona = PERSONAS[id];
  if (!persona) {
    throw new Error(`未知测试角色: ${id}`);
  }

  wx.clearStorageSync();

  if (id === 'empty') {
    return { id: persona.id, name: persona.name };
  }

  const storage = persona.build();
  Object.keys(storage).forEach(key => {
    wx.setStorageSync(key, storage[key]);
  });

  const { getCurrentPlanFoods } = require('./weekUtil.js');
  getCurrentPlanFoods();

  return { id: persona.id, name: persona.name };
}

module.exports = {
  PERSONAS,
  getTestPersonaList,
  getTestPersona,
  applyTestPersona,
  daysAgo,
  monthsAgo,
  formatYMD,
  chineseDateFromYMD
};
