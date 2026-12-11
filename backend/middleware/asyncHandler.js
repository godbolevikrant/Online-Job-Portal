// Lets async route handlers pass errors to Express (needed in Express 4)
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
