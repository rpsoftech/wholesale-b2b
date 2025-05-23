export const calculateCartSummery = (cartItems) => {
  let subTotal = 0;
  let totalDiscount = 0;
  let grandTotal = 0;

  //loop throw each cart items
  cartItems.forEach((item) => {
    const { sellingPrice, finalPrice } = item.productVariant;

    const quantity = item.quantity;

    subTotal += sellingPrice * quantity;
    totalDiscount += (sellingPrice - finalPrice) * quantity;
    grandTotal += finalPrice * quantity;
  });

  //the number of unique cart items
  const cartItemsCount = cartItems.length;

  return {
    cartItemsCount,
    subTotal,
    totalDiscount,
    grandTotal,
  };
};
