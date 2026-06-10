const { getTestPersonaList, applyTestPersona } = require('../../utils/testPersonas.js');
const { runTestCases, getManualTestCases } = require('../../utils/testRunner.js');

Page({
  data: {
    personas: [],
    currentPersonaId: '',
    appliedPersonaId: '',
    appliedPersonaName: '',
    testResults: [],
    testSummary: null,
    manualCases: []
  },

  onLoad() {
    this.setData({
      personas: getTestPersonaList(),
      manualCases: getManualTestCases()
    });
  },

  onSelectPersona(e) {
    this.setData({ currentPersonaId: e.currentTarget.dataset.id });
  },

  onApplyPersona() {
    const id = this.data.currentPersonaId;
    if (!id) return;

    try {
      const { name } = applyTestPersona(id);
      this.setData({
        appliedPersonaId: id,
        appliedPersonaName: name,
        testResults: [],
        testSummary: null
      });
      wx.showToast({ title: `已加载 ${name}`, icon: 'success' });

      if (id === 'empty') {
        setTimeout(() => {
          wx.reLaunch({ url: '/pages/welcome/welcome' });
        }, 800);
      }
    } catch (e) {
      wx.showToast({ title: e.message || '加载失败', icon: 'none' });
    }
  },

  onRunAutoTests() {
    const personaId = this.data.appliedPersonaId;
    if (!personaId || personaId === 'empty') {
      wx.showToast({ title: '请先加载非空角色', icon: 'none' });
      return;
    }

    const summary = runTestCases(personaId);
    this.setData({
      testResults: summary.results,
      testSummary: summary
    });

    wx.showToast({
      title: summary.allPassed ? '全部通过' : `${summary.failed} 项失败`,
      icon: summary.allPassed ? 'success' : 'none',
      duration: 2000
    });
  },

  onBack() {
    wx.navigateBack({
      fail: () => wx.redirectTo({ url: '/pages/setting/setting' })
    });
  }
});
