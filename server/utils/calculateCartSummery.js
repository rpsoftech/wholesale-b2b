export const calculateCartSummery = (cartItems) => {
  let subTotal = 0;
  let totalDiscount = 0;
  let grandTotal = 0;

  //loop throw each cart items
  cartItems.forEach((item) => {
    const { sellingPrice, finalPrice,gst ,GlobalDiscount} = item.productVariant;

    const quantity = item.quantity;

    // productVariant?.GlobalDiscount?.discountValue


    const itemGst=gst*quantity
    const discountValue=GlobalDiscount?.discountValue || 0


    subTotal += sellingPrice * quantity;
    totalDiscount += (sellingPrice - finalPrice) * quantity;
    grandTotal += (finalPrice * quantity)+itemGst-discountValue;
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
