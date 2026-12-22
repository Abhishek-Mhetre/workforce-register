const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
module.exports = { today, isDate };
