// templates/orderStatusTemplate.js

const OrderStatusEnum = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  SHIPPED: "SHIPPED",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
  RETURN_REQUESTED: "RETURN_REQUESTED",
  RETURN_APPROVED: "RETURN_APPROVED",
  REFUNDED: "REFUNDED",
};

export const getOrderStatusTemplate = (data, orderStatus) => {
  try {
    const {
      customerName,
      orderId,
      items,
      totalAmount,
      subtotal,
      discountAmount,
      gstAmount,
      orderDate,
      orderNumber,
    } = data;

    // Check if items are empty or null
    if (!items || items.length === 0) {
      throw new Error("Order items are missing or empty.");
    }

    // Format items as a table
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
        </table>`
      )
      .join("");

    // Function to get dynamic heading and icon based on order status
    const getHeadingAndIcon = () => {
      switch (orderStatus) {
        case OrderStatusEnum.SHIPPED:
          return {
            heading: "Order Shipped",
            iconUrl: "https://cdn-icons-png.flaticon.com/512/190/190419.png", // Shipped Icon
          };
        case OrderStatusEnum.DELIVERED:
          return {
            heading: "Order Delivered",
            iconUrl: "https://cdn-icons-png.flaticon.com/512/190/190418.png", // Delivered Icon
          };
        case OrderStatusEnum.CONFIRMED:
          return {
            heading: "Order Confirmed",
            iconUrl: "https://cdn-icons-png.flaticon.com/512/190/190411.png", // Confirmed Icon
          };
        case OrderStatusEnum.CANCELLED:
          return {
            heading: "Order Cancelled",
            iconUrl: "https://cdn-icons-png.flaticon.com/512/190/190416.png", // Cancelled Icon
          };
        case OrderStatusEnum.RETURN_REQUESTED:
          return {
            heading: "Return Requested",
            iconUrl: "https://cdn-icons-png.flaticon.com/512/190/190417.png", // Return Requested Icon
          };
        case OrderStatusEnum.RETURN_APPROVED:
          return {
            heading: "Return Approved",
            iconUrl: "https://cdn-icons-png.flaticon.com/512/190/190420.png", // Return Approved Icon
          };
        case OrderStatusEnum.RETURNED:
          return {
            heading: "Order Returned",
            iconUrl: "https://cdn-icons-png.flaticon.com/512/190/190415.png", // Returned Icon
          };
        case OrderStatusEnum.REFUNDED:
          return {
            heading: "Order Refunded",
            iconUrl: "https://cdn-icons-png.flaticon.com/512/190/190414.png", // Refunded Icon
          };
        case "EXPECTED_DELIVERY_UPDATE":
          return {
            heading: "Delivery Date Updated",
            iconUrl: "https://cdn-icons-png.flaticon.com/512/190/190413.png", // Delivery icon
          };
        default:
          return {
            heading: "Order Status Update",
            iconUrl: "https://cdn-icons-png.flaticon.com/512/190/190411.png", // Default icon
          };
      }
    };

    const { heading, iconUrl } = getHeadingAndIcon();

    console.log(heading, orderStatus);

    // Return the full HTML email content with dynamic content insertion
    return `
      <div style="max-width: 600px; margin: auto; font-family: 'Segoe UI', sans-serif; background-color: #fff; border: 1px solid #eee; border-radius: 8px; overflow: hidden;">
        <!-- Header -->
        <div style="background-color: #ce967e; padding: 24px; text-align: center;">
              <img src="https://jupidiamonds.com/jupi_logos.png" alt="Jupi Diamonds Logo" style="max-height: 40px;" />
        </div>

        <!-- Content -->
        <div style="padding: 24px;">
          <!-- Title with Icon -->
          <div style="text-align: center; margin-bottom: 20px;">
            <h2 style="display: inline-block; margin: 0 0 0 10px; font-size: 22px; color: #2e7d32; font-weight: 700; vertical-align: middle;">
              ${heading}
            </h2>
          </div>

          <!-- Greeting and Confirmation -->
          <p style="font-size: 16px; color: #333;">Hi <strong>${customerName}</strong>,</p>
          <p style="font-size: 15px; color: #444;">Thank you for shopping with us! Your order <strong>#${orderId}</strong> placed on <strong>${orderDate}</strong> has been successfully updated to <strong>${heading}</strong>.</p>

          <!-- Items -->
          <h3 style="margin-top: 30px; font-size: 18px; color: #2e7d32;">Items Ordered</h3>
          ${formattedItems}

          <!-- Price Breakdown -->
          <h3 style="margin-top: 30px; font-size: 18px; color: #2e7d32;">Price Breakdown</h3>
          <table style="width: 100%; font-size: 15px; border-collapse: collapse; color: #333;">
               <tr><td style="padding: 6px 0;">Subtotal</td><td style="text-align: right;">₹${subtotal.toFixed(2)}</td></tr>
    <tr><td style="padding: 6px 0;">GST</td><td style="text-align: right;">₹${gstAmount.toFixed(2)}</td></tr>
    <tr style="border-top: 1px solid #ccc; font-weight: bold;">
      <td style="padding: 10px 0;">Total</td>
      <td style="text-align: right;">₹${totalAmount.toFixed(2)}</td>
    </tr>
          </table>

          <!-- Track Order Button -->
          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.FRONTEND_URL}/track-order/${orderNumber}" 
              style="background-color: #2e7d32; color: #fff; padding: 12px 30px; text-decoration: none; font-weight: bold; border-radius: 6px; display: inline-block;">
              Track Your Order
            </a>
          </div>

          <!-- Info Note -->
          <p style="font-size: 13px; color: #555; margin-top: 30px;">
            You’ll receive updates once your order ships. If you have any questions, feel free to reach out to our support team.
          </p>
        </div>

        <!-- Footer -->
       <div style="background-color: #f2f2f2; text-align: center; padding: 16px; font-size: 13px; color: #666;">
        © ${new Date().getFullYear()} Jupi Diamonds. All rights reserved.
        <br/>
        <a href="https://jupidiamonds.com/contact-us" style="color: #444; text-decoration: underline;">Contact Us</a> |
        <a href="https://jupidiamonds.com/privacy-policy" style="color: #444; text-decoration: underline;">Privacy Policy</a>
      </div>
      </div>
    `;
  } catch (error) {
    console.error("Error in generating email template:", error);
    throw new Error("Error generating email template: " + error.message);
  }
};
