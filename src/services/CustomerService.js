const { Customer } = require('../domain/Customer.js');
class CustomerService {
  create(data) { return new Customer(data); }
  normalize(data) { return this.create(data).toJSON(); }
}
module.exports = { CustomerService };
