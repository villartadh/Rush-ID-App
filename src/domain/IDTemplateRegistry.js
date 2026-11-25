const { IDTemplate } = require('./IDTemplate.js');
const { ID_TEMPLATES } = require('../core/id-templates.js');

class IDTemplateRegistry {
  constructor(templates = ID_TEMPLATES) {
    if (!Array.isArray(templates) || templates.length === 0) throw new TypeError('At least one ID template is required.');
    this.templates = Object.freeze(templates.map(item => new IDTemplate(item)));
    this.byId = new Map(this.templates.map(template => [template.id, template]));
  }

  list() { return this.templates.slice(); }

  get(id) { return this.byId.get(String(id || '').trim()) || null; }

  categories() {
    return [...new Set(this.templates.map(template => template.category || 'Other'))];
  }

  byCategory() {
    const groups = new Map();
    for (const template of this.templates) {
      const category = template.category || 'Other';
      if (!groups.has(category)) groups.set(category, []);
      groups.get(category).push(template);
    }
    return groups;
  }

  validate(id) { return Boolean(this.get(id)); }
}

module.exports = { IDTemplateRegistry };
