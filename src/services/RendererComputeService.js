const { ID_TEMPLATES } = require("../core/id-templates.js");
const { IDTemplateRegistry } = require("../domain/IDTemplateRegistry.js");
const { normalizePackagePreset } = require("../domain/PackagePreset.js");
const { planFaceSafeCrop } = require("../photo/face-safe-crop.js");
const { planHeadPositionedCrop } = require("../photo/head-positioning.js");
const { evaluateFramingQuality } = require("../photo/framing-quality.js");
const { analyzeFace } = require("../photo/face-analysis.js");
const { analyzePhotoQuality } = require("../photo/photo-quality-inspector.js");
const { buildFramingRules } = require("../photo/framing-rules.js");
const { buildGuideGeometry } = require("../photo/framing-guides.js");
const { planAutoFrameTransform } = require("../photo/auto-frame.js");
const {
  calculateFramingCrop,
  panOffsetDelta,
  getFramingZoomLimits,
  constrainFramingPan
} = require("../photo/framing-transform.js");

class RendererComputeService {
  constructor({ layoutService } = {}) {
    if (!layoutService || typeof layoutService.pack !== "function") {
      throw new TypeError("RendererComputeService requires a layout service.");
    }
    this.layoutService = layoutService;
    this.idTemplates = new IDTemplateRegistry(ID_TEMPLATES);
  }

  templates() {
    return ID_TEMPLATES.map(template => ({ ...template }));
  }

  listIDTemplates() {
    return this.idTemplates.list().map(template => template.toJSON());
  }

  getIDTemplate(id) {
    const template = this.idTemplates.get(id);
    return template ? template.toJSON() : null;
  }

  execute(operation, args = []) {
    const values = Array.isArray(args) ? args : [];
    switch (operation) {
      case "calculateLayout": return this.layoutService.pack(...values);
      case "templates": return this.templates();
      case "listIDTemplates": return this.listIDTemplates();
      case "getIDTemplate": return this.getIDTemplate(...values);
      case "normalizePackagePreset": return normalizePackagePreset(...values);
      case "planFaceSafeCrop": return planFaceSafeCrop(...values);
      case "planHeadPositionedCrop": return planHeadPositionedCrop(...values);
      case "evaluateFramingQuality": return evaluateFramingQuality(...values);
      case "analyzeFace": return analyzeFace(...values);
      case "analyzePhotoQuality": return analyzePhotoQuality(...values);
      case "buildFramingRules": return buildFramingRules(...values);
      case "buildGuideGeometry": return buildGuideGeometry(...values);
      case "calculateFramingCrop": return calculateFramingCrop(...values);
      case "panOffsetDelta": return panOffsetDelta(...values);
      case "getFramingZoomLimits": return getFramingZoomLimits(...values);
      case "constrainFramingPan": return constrainFramingPan(...values);
      case "planAutoFrameTransform": return planAutoFrameTransform(...values);
      default: throw new Error(`Unsupported renderer compute operation: ${String(operation || "")}`);
    }
  }
}

module.exports = { RendererComputeService };
