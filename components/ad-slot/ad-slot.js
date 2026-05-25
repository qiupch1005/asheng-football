Component({
  properties: {
    position: { type: String, value: '' },
    adUnitId: { type: String, value: '' },
    adType: { type: String, value: 'banner' },
    visible: { type: Boolean, value: false },
  },

  methods: {
    onAdError(e) {
      console.log('广告加载失败:', this.data.position, e);
      this.setData({ visible: false });
    },
    onAdLoad() {
      console.log('广告加载成功:', this.data.position);
    },
  },
});
