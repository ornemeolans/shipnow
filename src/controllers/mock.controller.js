const mockService = require('../services/mock.service');

class MockController {
  async createUsers(req, res, next) {
    try {
      const count = req.query.count || req.body.count;
      const users = await mockService.createMockUsers(count);
      res.status(201).json({ created: users.length, users });
    } catch (err) { next(err); }
  }

  async createShipments(req, res, next) {
    try {
      const count = req.query.count || req.body.count;
      const shipments = await mockService.createMockShipments(count);
      res.status(201).json({ created: shipments.length, shipments });
    } catch (err) { next(err); }
  }
}

module.exports = new MockController();
