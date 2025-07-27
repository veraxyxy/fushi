Page({
  data: {
    questions: [
      {q: '宝宝能否在支撑下坐稳30秒以上？', options: ['是', '否'], selected: ''},
      {q: '当勺子靠近时，宝宝会主动张嘴吗？', options: ['是', '否'], selected: ''},
      {q: '宝宝对家人进食表现出兴趣吗？', options: ['是', '否'], selected: ''},
      {q: '宝宝的挺舌反射消失了吗？', options: ['是', '否'], selected: ''},
      {q: '宝宝能用手抓握小物件并送到嘴边吗？', options: ['是', '否'], selected: ''}
    ]
  },
  onSelectOption(e) {
    const { qindex, opt } = e.currentTarget.dataset
    const idx = Number(qindex)
    const key = `questions[${idx}].selected`
    this.setData({ [key]: opt })
  },
  onNext() {
    // 可在此处添加评估结果判断逻辑
    wx.navigateTo({
      url: '/pages/plan/plan'
    })
  }
}) 