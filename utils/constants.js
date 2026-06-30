const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isValidEmail = (email) => emailRegex.test(email);

const vendorCategoryEnum = [
  "Transportation",
  "Energy and Power",
  "Water and Utilities",
  "Communication",
  "Social and Commercial Infrastructure",
];

const vendorStatusEnum = ["Registered", "Approved", "Inactive"];

module.exports = {
  isValidEmail,
  vendorCategoryEnum,
  vendorStatusEnum,
};
