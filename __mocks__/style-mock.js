// Jest can't parse CSS, e.g. the @/global.css import in constants/theme.ts.
// package.json's moduleNameMapper sends every .css import here instead.
module.exports = {};
