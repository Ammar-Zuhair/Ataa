const build = require('./config/native.cjs');
module.exports = ({ config }) => build(config, process.env, __dirname);
