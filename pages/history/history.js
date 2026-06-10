Page({
  data: {
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth() + 1,
    weekDays: ['一', '二', '三', '四', '五', '六', '日'],
    calendarDays: [],
    historyList: [],
    showEditModal: false,
    selectedFood: '',
    selectedDate: '',
    selectedReaction: 0,
    selectedReactionText: '已尝试',
    selectedNote: '',
    reactionOptions: ['已尝试', '喜欢', '过敏'],
    editingIndex: -1
  },

  onLoad() {
    this.loadHistoryList();
    this.generateCalendar();
  },

  onShow() {
    this.loadHistoryList();
    this.generateCalendar();
  },

  // 加载历史记录
  loadHistoryList() {
    const historyList = wx.getStorageSync('historyList') || [];
    this.setData({ historyList });
  },

  // 生成日历数据
  generateCalendar() {
    const { currentYear, currentMonth, historyList } = this.data;
    const firstDay = new Date(currentYear, currentMonth - 1, 1);
    const lastDay = new Date(currentYear, currentMonth, 0);
    const mondayOffset = (firstDay.getDay() + 6) % 7;
    const startDate = new Date(firstDay);
    startDate.setDate(firstDay.getDate() - mondayOffset);
    
    const calendarDays = [];
    const today = new Date();
    
    // 辅助函数
    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    
    const formatChineseDate = (date) => {
      const month = date.getMonth() + 1;
      const day = date.getDate();
      return `${month}月${day}日`;
    };
    
    const getDayType = (date, year, month, today) => {
      if (date.getFullYear() === year && date.getMonth() === month - 1) {
        if (date.toDateString() === today.toDateString()) {
          return 'today';
        }
        return 'current';
      }
      return 'other-month';
    };
    
    // 计算需要显示的总天数
    const totalDays = Math.ceil((lastDay.getDate() + mondayOffset) / 7) * 7;
    
    for (let i = 0; i < totalDays; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      
      const dateStr = formatDate(currentDate);
      const chineseDateStr = formatChineseDate(currentDate);
      
      // 匹配两种日期格式
      const dayRecords = historyList.filter(record => 
        record.date === dateStr || record.date === chineseDateStr
      );
      
      // 为每个记录添加分类和背景色
      // 配色更贴近系统：
      // 黄色块 + 棕褐文字、绿色块 + 深绿文字、红色块 + 深灰文字、蓝色块 + 深蓝文字
      const categoryColorMap = {
        '蛋白质': '#fff1f0', // 红系浅底
        '蔬菜': '#f2fbf2',   // 绿系浅底
        '水果': '#fff7e6',   // 黄橙浅底
        '谷物': '#fffbe6',   // 黄浅底
        '海鲜': '#f0f7ff',   // 蓝浅底
        '乳制品': '#f7f0ff', // 紫浅底
        '未知': '#f7f7f7'
      };
      const recordsWithCategory = dayRecords.map(record => {
        const category = this.getFoodCategory(record.food);
        const bgColor = categoryColorMap[category] || categoryColorMap['未知'];
        // 文本颜色根据类别设置，过敏食物不改变文字颜色
        let textColor = '#333';
        if (category === '蔬菜') {
          textColor = '#2e7d32'; // 深绿
        } else if (category === '海鲜') {
          textColor = '#1e5aa6'; // 深蓝
        } else if (category === '水果' || category === '谷物') {
          textColor = '#7a5b2e'; // 棕褐
        }
        return {
          ...record,
          category,
          bgColor,
          textColor
        };
      });
      
      // 移除过敏食物文字颜色特殊处理，只保留红点标记
      // const hasAllergy = recordsWithCategory.some(record => record.reaction === '过敏');
      // if (hasAllergy) {
      //   recordsWithCategory.forEach(record => {
      //     if (record.reaction === '过敏') {
      //       record.textColor = '#c62828'; // 过敏食物用红色
      //     }
      //   });
      // }
      
      const dayData = {
        day: currentDate.getDate(),
        date: dateStr,
        chineseDate: chineseDateStr,
        type: getDayType(currentDate, currentYear, currentMonth, today),
        records: recordsWithCategory,
        hasRecords: dayRecords.length > 0,
        showAll: false
      };
      
      // 只添加当月的日期，其他月份的日期设为透明
      if (currentDate.getFullYear() === currentYear && currentDate.getMonth() === currentMonth - 1) {
        calendarDays.push(dayData);
      } else {
        // 添加空白占位符
        calendarDays.push({
          day: '',
          date: '',
          chineseDate: '',
          type: 'other-month',
          records: [],
          hasRecords: false,
          showAll: false
        });
      }
    }
    
    this.setData({ calendarDays });
  },

  // 获取日期类型
  getDayType(date, year, month, today) {
    if (date.getFullYear() === year && date.getMonth() === month - 1) {
      if (date.toDateString() === today.toDateString()) {
        return 'today';
      }
      return 'current';
    }
    return 'other-month';
  },

  // 格式化日期
  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // 格式化中文日期
  formatChineseDate(date) {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}月${day}日`;
  },

  // 解析中文日期为Date对象
  parseChineseDate(dateStr) {
    const match = dateStr.match(/(\d+)月(\d+)日/);
    if (match) {
      const month = parseInt(match[1]) - 1;
      const day = parseInt(match[2]);
      return new Date(this.data.currentYear || new Date().getFullYear(), month, day);
    }
    return new Date(0);
  },
  

  
  // 获取食物分类
  getFoodCategory(food) {
    if (!food) return '未知';
    
    // 检查自定义食物
    const customFoods = wx.getStorageSync('customFoods') || [];
    const customFood = customFoods.find(f => f.name === food);
    if (customFood) {
      return customFood.category;
    }
    
    // 检查预设食物
    if (['米粉','小麦','糯米','面条','馒头','黑米','粥/饭','小米','玉米'].includes(food)) return '谷物';
    if ([
      '菠菜','油菜','白菜','娃娃菜','圆白菜','生菜','油麦菜','上海青','包菜','地瓜叶','山药','胡萝卜','土豆','萝卜','红薯','芋头','紫薯','西兰花','菜花','番茄','茄子','辣椒','豌豆','菜豆','缸豆','毛豆','刀豆','蚕豆','扁豆','四季豆','南瓜','黄瓜','冬瓜','丝瓜','苦瓜','香菇','口蘑','金针菇','花生'
    ].includes(food)) return '蔬菜';
    if ([
      '牛肉','猪肉','羊肉','鸡肉','鸭','鹅','鸽子','猪肝','鹅肝','鸡肝','牛肝','鸡蛋','鸭蛋','鹅蛋','鸽子蛋','鹌鹑蛋'
    ].includes(food)) return '蛋白质';
    if ([
      '苹果','梨','山楂','红枣','桃','李','杏','梅','樱桃','草莓','蓝莓','葡萄','猕猴桃','芒果','哈密瓜','西瓜','甜瓜','橘子','柑','橙','柚子','柠檬','香蕉','牛油果','菠萝','荔枝','龙眼','椰子'
    ].includes(food)) return '水果';
    if ([
      '三文鱼','鲈鱼','鳕鱼','带鱼','基围虾','龙虾','海虾','紫菜','海带','海白菜','裙带菜'
    ].includes(food)) return '海鲜';
    if ([
      '牛奶','酸奶','黄油'
    ].includes(food)) return '乳制品';
    return '未知';
  },

  // 上个月
  onPrevMonth() {
    let { currentYear, currentMonth } = this.data;
    if (currentMonth === 1) {
      currentYear--;
      currentMonth = 12;
    } else {
      currentMonth--;
    }
    this.setData({ currentYear, currentMonth });
    this.generateCalendar();
  },

  // 下个月
  onNextMonth() {
    let { currentYear, currentMonth } = this.data;
    if (currentMonth === 12) {
      currentYear++;
      currentMonth = 1;
    } else {
      currentMonth++;
    }
    this.setData({ currentYear, currentMonth });
    this.generateCalendar();
  },

  // 点击日期格子
  onDayTap(e) {
    const { date, hasRecords } = e.currentTarget.dataset;
    if (hasRecords) {
      // 如果有记录，显示该日期的所有食物
      const formatChineseDate = (date) => {
        const month = date.getMonth() + 1;
        const day = date.getDate();
        return `${month}月${day}日`;
      };
      
      const dayRecords = this.data.historyList.filter(record => 
        record.date === date || record.date === formatChineseDate(new Date(date))
      );
      if (dayRecords.length > 0) {
        // 显示第一个记录进行编辑
        this.editRecord(dayRecords[0], date);
      }
    }
  },

  // 点击食物
  onFoodTap(e) {
    const { food, date, reaction, note } = e.currentTarget.dataset;
    // 使用食物记录本身的日期，而不是日历格子的日期
    const record = { food, date, reaction, note };
    console.log('点击食物，record:', record, '传入的date:', date);
    this.editRecord(record, record.date); // 使用record.date而不是传入的date
  },

  // 显示更多食物
  onShowMoreFoods(e) {
    const index = e.currentTarget.dataset.index;
    const calendarDays = [...this.data.calendarDays];
    calendarDays[index].showAll = true;
    this.setData({ calendarDays });
  },

  // 收起食物
  onShowLessFoods(e) {
    const index = e.currentTarget.dataset.index;
    const calendarDays = [...this.data.calendarDays];
    calendarDays[index].showAll = false;
    this.setData({ calendarDays });
  },

  // 编辑记录
  editRecord(record, date) {
    const reactionMap = { '已尝试': 0, '喜欢': 1, '过敏': 2 };
    
    // 将中文日期转换为标准格式用于编辑
    let editDate = date;
    if (record.date && record.date.includes('月')) {
      // 如果是中文日期格式，转换为标准格式
      const match = record.date.match(/(\d+)月(\d+)日/);
      if (match) {
        const month = match[1].padStart(2, '0');
        const day = match[2].padStart(2, '0');
        const year = this.data.currentYear || new Date().getFullYear();
        editDate = `${year}-${month}-${day}`;
      }
    }
    
    console.log('=== 编辑记录开始 ===');
    console.log('传入的record:', record);
    console.log('传入的date:', date);
    console.log('转换后的editDate:', editDate);
    console.log('当前historyList:', this.data.historyList);
    
    // 查找记录在historyList中的索引 - 使用更精确的匹配，支持同一天多次记录同一食物
    // 通过比较所有字段来找到确切的记录
    const editingIndex = this.data.historyList.findIndex(item => {
      const match = item.food === record.food && 
        item.date === record.date && 
        item.reaction === record.reaction &&
        item.note === (record.note || '');
      console.log('比较item:', item, 'match:', match);
      return match;
    });
    
    console.log('找到的索引:', editingIndex);
    console.log('=== 编辑记录结束 ===');
    
    this.setData({
      showEditModal: true,
      selectedFood: record.food,
      selectedDate: editDate,
      selectedReaction: reactionMap[record.reaction] || 0,
      selectedReactionText: record.reaction || '已尝试',
      selectedNote: record.note || '',
      editingIndex: editingIndex,
      originalRecord: { ...record } // 保存原始记录用于比较
    });
  },

  // 食物名称变化
  onFoodChange(e) {
    this.setData({ selectedFood: e.detail.value });
  },

  // 日期变化
  onDateChange(e) {
    this.setData({ selectedDate: e.detail.value });
  },

  // 反应变化
  onReactionChange(e) {
    const index = parseInt(e.detail.value);
    const reactionText = this.data.reactionOptions[index];
    this.setData({ 
      selectedReaction: index,
      selectedReactionText: reactionText
    });
  },

  // 备注输入变化
  onNoteInput(e) {
    this.setData({ selectedNote: e.detail.value });
  },

  // 取消编辑
  onCancelEdit() {
    this.setData({
      showEditModal: false,
      selectedFood: '',
      selectedDate: '',
      selectedReaction: 0,
      selectedReactionText: '已尝试',
      selectedNote: '',
      editingIndex: -1,
      originalRecord: null
    });
  },

  // 删除记录
  onDeleteRecord() {
    const { editingIndex, historyList, selectedFood, selectedDate, originalRecord } = this.data;
    console.log('删除按钮点击，editingIndex:', editingIndex);
    console.log('当前记录:', selectedFood, selectedDate);
    
    // 将标准日期转换为中文格式
    const [year, month, day] = selectedDate.split('-');
    const chineseDate = `${parseInt(month)}月${parseInt(day)}日`;
    
    // 查找要删除的记录 - 优先使用editingIndex，如果无效则重新查找
    let targetIndex = editingIndex;
    if (targetIndex < 0 || targetIndex >= historyList.length) {
      // 重新查找记录 - 使用所有字段进行精确匹配
      targetIndex = historyList.findIndex(item => 
        item.food === selectedFood && 
        item.date === chineseDate &&
        item.reaction === (originalRecord ? originalRecord.reaction : '') &&
        item.note === (originalRecord ? originalRecord.note : '')
      );
    }
    
    console.log('目标索引:', targetIndex);
    console.log('查找条件:', selectedFood, chineseDate);
    console.log('原始记录:', originalRecord);
    
    if (targetIndex >= 0) {
      const newHistoryList = [...historyList];
      newHistoryList.splice(targetIndex, 1);
      wx.setStorageSync('historyList', newHistoryList);
      this.setData({ historyList: newHistoryList });
      this.generateCalendar();
      this.onCancelEdit();
      wx.showToast({ title: '删除成功', icon: 'success' });
    } else {
      wx.showToast({ title: '删除失败，未找到记录', icon: 'none' });
    }
  },

  // 确认编辑
  onConfirmEdit() {
    const { selectedFood, selectedDate, selectedReactionText, selectedNote, editingIndex, historyList, originalRecord } = this.data;
    
    if (!selectedFood.trim()) {
      wx.showToast({ title: '请输入食物名称', icon: 'none' });
      return;
    }
    
    if (!selectedDate) {
      wx.showToast({ title: '请选择日期', icon: 'none' });
      return;
    }
    
    // 将标准日期格式转换为中文格式以保持一致性
    const [year, month, day] = selectedDate.split('-');
    const chineseDate = `${parseInt(month)}月${parseInt(day)}日`;
    
    // 检查是否有实际修改 - 更严格的比较
    const hasChanges = !originalRecord || 
      originalRecord.food !== selectedFood.trim() ||
      originalRecord.date !== chineseDate ||
      originalRecord.reaction !== selectedReactionText ||
      originalRecord.note !== (selectedNote.trim() || '');
    
    console.log('原始记录:', originalRecord);
    console.log('新记录:', { food: selectedFood.trim(), date: chineseDate, reaction: selectedReactionText, note: selectedNote.trim() });
    console.log('是否有修改:', hasChanges);
    console.log('editingIndex:', editingIndex);
    
    if (!hasChanges) {
      // 没有修改，直接关闭弹窗
      console.log('没有修改，直接关闭');
      this.onCancelEdit();
      return;
    }
    
    const newRecord = {
      food: selectedFood.trim(),
      date: chineseDate,
      reaction: selectedReactionText,
      note: selectedNote.trim()
    };
    
    const newHistoryList = [...historyList];
    
    if (editingIndex >= 0 && editingIndex < historyList.length) {
      // 编辑现有记录
      console.log('编辑现有记录，索引:', editingIndex);
      // 如果日期改变了，需要删除原记录
      if (originalRecord && originalRecord.date !== chineseDate) {
        console.log('日期变更，删除原记录:', originalRecord.date, '新日期:', chineseDate);
        // 删除原记录
        newHistoryList.splice(editingIndex, 1);
        // 添加新记录到新位置
        newHistoryList.push(newRecord);
      } else {
        // 日期没变，直接更新
        console.log('日期未变，直接更新记录');
        newHistoryList[editingIndex] = newRecord;
      }
    } else {
      // 添加新记录 - 支持同一天多次记录同一食物
      console.log('添加新记录');
      newHistoryList.push(newRecord);
    }
    
    // 按日期排序（转换为Date对象进行排序）
    newHistoryList.sort((a, b) => {
      const dateA = this.parseChineseDate(a.date);
      const dateB = this.parseChineseDate(b.date);
      return dateB - dateA;
    });
    
    wx.setStorageSync('historyList', newHistoryList);
    this.setData({ historyList: newHistoryList });
    this.generateCalendar();
    this.onCancelEdit();
    wx.showToast({ title: '保存成功', icon: 'success' });
  },

  // 返回
  onBack() {
    wx.redirectTo({ url: '/pages/home/home' });
  }
}); 