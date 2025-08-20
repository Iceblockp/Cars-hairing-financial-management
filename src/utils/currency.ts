export const formatMMK = (amount: number): string => {
  return new Intl.NumberFormat("my-MM", {
    style: "currency",
    currency: "MMK",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace("MMK", "MMK");
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat("my-MM").format(num);
};
