Component({
  properties: {
    modelClass: { type: String, value: '' }, // deepseek / doubao
    modelName: { type: String, value: '' },
    modelVersion: { type: String, value: '' },
    homeName: { type: String, value: '' },
    awayName: { type: String, value: '' },
    winPercent: { type: Number, value: 0 },
    drawPercent: { type: Number, value: 0 },
    losePercent: { type: Number, value: 0 },
    scorePred: { type: String, value: '' },
    analysisText: { type: String, value: '' },
  },
});
