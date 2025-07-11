// templates/orderConfirmationTemplate.js
export const getOrderConfirmationTemplate = (data) => {
  const {
    customerName,
    orderId,
    items,
    totalAmount,
    discountAmount,
    gstAmount,
    orderDate,
  } = data;
  console.log("items=", items);

  //   const formattedItems = items
  //     .map(
  //       (item) => `
  //         <div style="border: 1px solid #e0e0e0; border-radius: 8px; padding: 16px; margin-bottom: 12px; background-color: #fdfdfd;">
  //           <div style="display: flex; flex-direction: column; gap: 16px; @media (min-width: 480px) { flex-direction: row; }">
  //             <img src="${item.imageUrl}" alt="${item.productName}" style="width: 100%; max-width: 80px; height: auto; min-height: 80px; object-fit: cover; border-radius: 4px;"/>
  //             <div style="flex: 1; width: 100%;">
  //               <p style="margin: 0; font-size: clamp(14px, 4vw, 16px); font-weight: 600; word-break: break-word;">${item.productName}</p>
  //               <div style="display: flex; flex-wrap: wrap; justify-content: space-between; margin-top: 6px; font-size: clamp(12px, 3.5vw, 14px); color: #444; gap: 8px;">
  //                 <span>Qty: ${item.quantity}</span>&nbsp;&nbsp;
  //                 <span>Price: ₹${item.priceAtPurchase}</span>
  //               </div>
  //             </div>
  //           </div>
  //         </div>
  //       `
  //     )
  //     .join("");

  const formattedItems = items
    .map(
      (item) => `
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 12px; border: 1px solid #e0e0e0; border-radius: 8px; background-color: #fdfdfd;">
        <tr>
          <td style="padding: 16px;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td width="80" valign="top" style="padding-right: 12px;">
                  <img src="${item.imageUrl}" alt="${item.productName}" width="80" style="display: block; width: 80px; height: auto; border-radius: 4px;"/>
                </td>
                <td valign="top" style="font-family: sans-serif; font-size: 14px; color: #333;">
                  <p style="margin: 0; font-weight: 600;">${item.productName}</p>
                  <p style="margin: 6px 0 0 0; font-size: 13px; color: #555;">
                    Qty: ${item.quantity}<br/>
                    Price: ₹${item.priceAtPurchase}
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `
    )
    .join("");

  return `
    <div style="max-width: 600px; margin: auto; font-family: 'Segoe UI', sans-serif; background-color: #fff; border: 1px solid #eee; border-radius: 8px; overflow: hidden;">
      <!-- Header -->
      <div style="background-color: #000; padding: 24px; text-align: center;">
        <img src="https://yourdomain.com/logo.png" alt="Jewellery Logo" style="max-height: 40px;" />
      </div>

      <!-- Content -->
      <div style="padding: 24px;">
        <h2 style="text-align: center; font-size: 22px; margin-bottom: 20px;">💎 Order Confirmation</h2>
        <p style="font-size: 16px;">Hi <strong>${customerName}</strong>,</p>
        <p style="font-size: 15px;">Your order <strong>#${orderId}</strong> placed on <strong>${orderDate}</strong> has been confirmed.</p>

        <!-- Order Items -->
        <h3 style="margin-top: 30px; font-size: 18px;">Items Ordered</h3>
        ${formattedItems}

        <!-- Price Breakup -->
        <h3 style="margin-top: 30px; font-size: 18px;">Price Breakdown</h3>
        <table style="width: 100%; font-size: 15px; border-collapse: collapse; color: #333;">
          <tr><td style="padding: 6px 0;">Discount</td><td style="text-align: right;">- ₹${discountAmount}</td></tr>
          <tr><td style="padding: 6px 0;">GST</td><td style="text-align: right;">₹${gstAmount}</td></tr>
          <tr style="border-top: 1px solid #ccc; font-weight: bold;">
            <td style="padding: 10px 0;">Total</td>
            <td style="text-align: right;">₹${totalAmount}</td>
          </tr>
        </table>

        <!-- Track Order Button -->
        <div style="text-align: center; margin-top: 30px;">
          <a href="#" style="background-color: #000; color: #fff; padding: 12px 30px; text-decoration: none; font-weight: bold; border-radius: 6px; display: inline-block;">
            Track Your Order
          </a>
        </div>

        <!-- Info -->
        <p style="font-size: 13px; color: #555; margin-top: 30px;">
          You’ll receive updates once your order ships. If you have any questions, feel free to reach out to our support team.
        </p>
      </div>

      <!-- Footer -->
      <div style="background-color: #f2f2f2; text-align: center; padding: 16px; font-size: 13px; color: #666;">
        © ${new Date().getFullYear()} YourJewelleryBrand. All rights reserved.
        <br/>
        <a href="https://jupidiamonds.com/contact" style="color: #444; text-decoration: underline;">Contact Us</a> |
        <a href="https://api.jupidiamonds.com/privacy" style="color: #444; text-decoration: underline;">Privacy Policy</a>
      </div>
    </div>
  `;
};
