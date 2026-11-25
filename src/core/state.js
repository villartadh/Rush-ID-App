const state = {
  items: [],
  currentSheet: 0,
  sourceImage: null,
  sourceUrl: null,
  sourceFileName: "",
  sourceWidth: 0,
  sourceHeight: 0,
  faceGuide: null
};

function resetPackage() {
  state.items.length = 0;
  state.currentSheet = 0;
}

module.exports = { state, resetPackage };
