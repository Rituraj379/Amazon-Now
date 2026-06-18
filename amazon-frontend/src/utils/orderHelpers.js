// Shared helpers for order pages (Your Orders / Order Details)

// Derive a human order status from the available flags.
// Backend stores isPaid / isDelivered (and optionally isCancelled).
export const getOrderStatus = (order) => {
    if (!order) return "Processing";
    if (order.isCancelled) return "Cancelled";
    if (order.isDelivered) return "Delivered";
    if (order.isPaid) return "Shipped";
    return "Processing";
};

// Map a status to the active step index for the 4-step tracker:
// 0 Order Placed, 1 Processing, 2 Shipped, 3 Delivered
export const getActiveStep = (status) => {
    switch (status) {
        case "Delivered":
            return 4; // all steps complete
        case "Shipped":
            return 2;
        case "Processing":
            return 1;
        case "Cancelled":
            return -1;
        default:
            return 1;
    }
};

const addDays = (date, days) => new Date(date.getTime() + days * 24 * 60 * 60 * 1000);

// Build the timeline used by the delivery tracker.
export const getTimeline = (order) => {
    const status = getOrderStatus(order);
    const placed = order.createdAt ? new Date(order.createdAt) : new Date();
    const processing = order.paidAt ? new Date(order.paidAt) : placed;
    const shipped = addDays(placed, 2);
    const delivered = order.deliveredAt ? new Date(order.deliveredAt) : addDays(placed, 4);
    const activeStep = getActiveStep(status);

    return {
        status,
        activeStep,
        deliveredEstimate: delivered,
        steps: [
            { key: "placed", label: "Order Placed", date: placed, expected: false },
            { key: "processing", label: "Processing", date: processing, expected: false },
            { key: "shipped", label: "Shipped", date: shipped, expected: !order.isPaid },
            { key: "delivered", label: "Delivered", date: delivered, expected: !order.isDelivered },
        ],
    };
};

export const fmtDate = (value, opts) => {
    if (!value) return "";
    const date = value instanceof Date ? value : new Date(value);
    if (isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-US", opts || { month: "long", day: "numeric", year: "numeric" });
};

export const fmtShortDate = (value) =>
    fmtDate(value, { month: "short", day: "numeric" });

export const fmtTime = (value) => {
    if (!value) return "";
    const date = value instanceof Date ? value : new Date(value);
    if (isNaN(date.getTime())) return "";
    return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
};

// Build a readable single-line address from the various stored shapes.
export const formatAddress = (addr) => {
    if (!addr) return "";
    const line1 = addr.addressLine1 || addr.address || "";
    const cityState = [addr.city, addr.state].filter(Boolean).join(", ");
    const postal = addr.postalCode || addr.postalcode || "";
    const cityLine = [cityState, postal].filter(Boolean).join(" ");
    return [line1, cityLine, addr.country].filter(Boolean).join(", ");
};

export const statusClass = (status) =>
    "ord-badge ord-badge-" + status.toLowerCase();
