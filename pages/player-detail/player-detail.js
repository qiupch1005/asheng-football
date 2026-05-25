// 人物详情页（球员/教练）
const ai = require('../../utils/ai');

Page({
  data: {
    // 人物基本信息
    name: '',
    nationality: '',
    position: '',
    club: '',
    number: '',
    avatar: '',
    type: '', // player 或 coach

    // 生成状态
    loading: true,
    error: '',
    careerText: '',
    funText: '',

    // 履历展开
    careerExpanded: false,
    funExpanded: false,
  },

  onLoad(options) {
    const { name, nationality, position, club, number, type, avatar } = options;
    this.setData({
      name: decodeURIComponent(name || ''),
      nationality: decodeURIComponent(nationality || ''),
      position: decodeURIComponent(position || ''),
      club: decodeURIComponent(club || ''),
      number: number || '',
      avatar: decodeURIComponent(avatar || ''),
      type: type || 'player',
    });

    // 设置导航栏标题
    wx.setNavigationBarTitle({
      title: (type === 'coach' ? '教练' : '球员') + '详情',
    });

    this.loadContent();
  },

  /**
   * 加载 AI 生成内容（通过云托管一次请求搞定）
   */
  async loadContent() {
    const { name, nationality, position, club, type } = this.data;
    this.setData({ loading: true, error: '' });

    try {
      const result = await ai.generatePlayerDetail({ name, nationality, position, club, type });

      // 解析职业履历：智能合并短句，保持赛季信息完整
      const careerRaw = result.careerText || '';
      let careerItems = careerRaw.split('。').map(s => s.trim()).filter(s => s.length > 0);

      // 合并短句（少于15字）到前一条，避免荣誉/数据被拆散
      const careerTimeline = [];
      careerItems.forEach(item => {
        if (item.length < 15 && careerTimeline.length > 0) {
          // 短句合并到前一条，用逗号连接
          careerTimeline[careerTimeline.length - 1] += '，' + item;
        } else if (item.length > 50 && item.includes('，')) {
          // 长句按逗号拆分
          const parts = item.split('，').map(s => s.trim()).filter(s => s.length > 0);
          careerTimeline.push(...parts);
        } else {
          careerTimeline.push(item);
        }
      });

      this.setData({
        careerText: result.careerText,
        careerTimeline,
        funText: result.funText,
        loading: false,
        funExpanded: true,    // 趣味风评在上，默认展开
        careerExpanded: false,
      });
    } catch (err) {
      console.error('AI 生成失败:', err);
      this.setData({
        loading: false,
        error: 'AI 内容生成失败：' + (err.message || '未知错误'),
      });
    }
  },

  /**
   * 切换履历展开
   */
  toggleCareer() {
    this.setData({ careerExpanded: !this.data.careerExpanded });
  },

  /**
   * 切换风评展开
   */
  toggleFun() {
    this.setData({ funExpanded: !this.data.funExpanded });
  },

  /**
   * 分享
   */
  onShareAppMessage() {
    const typeLabel = this.data.type === 'coach' ? '教练' : '球员';
    return {
      title: `${this.data.name} - ${typeLabel}趣评`,
      path: `/pages/player-detail/player-detail?name=${encodeURIComponent(this.data.name)}&type=${this.data.type}`,
    };
  },
});
