# Design Document: Checkout Experience Redesign

## Overview

This design transforms the Amazon Clone's checkout from a 5-step flow (Cart → Shipping → Payment → Place Order → Order Details) to a streamlined 2–3 click process (Cart → Review & Place Order → Payment → Order Confirmation). The redesign introduces a persistent address management system, integrates delivery and payment selection directly into the cart page, adds a consolidated review order page, and handles demo user auto-provisioning.

**Key architectural changes:**
- New backend CRUD API for address management (`/api/users/addresses`)
- New Redux slices for address state management
- Removal of `/shipping` and `/payment` routes (redirects to `/cart`)
- New `/checkout/review` route (Review Order Page)
- New `/profile/addresses` route (Address Management Page)
- Address snapshot stored with orders for historical immutability
- PayPal Sandbox SDK integration on Order Details page
- Demo user auto-provisioning on sign-in

## Architecture

```mermaid
graph TD
    subgraph Frontend [React Frontend]
        CartPage[Cart Page /cart]
        ReviewPage[Review Order Page /checkout/review]
        AddressPage[Address Management /profile/addresses]
        OrderDetailsPage[Order Details /order/:id]
        Header[Header with Account Dropdown]
    end

    subgraph State [Redux Store]
        CartSlice[cart: cartItems, paymentMethod]
        AddressSlice[address: addresses, defaultAddress, loading, error]
        OrderSlice[orderCreate, orderDetails, orderPay]
        UserSlice[userSignin: userInfo]
    end

    subgraph Backend [Node.js/Express Backend]
        AddressRouter[Address Router /api/users/addresses]
        OrderRouter[Order Router /api/orders]
        UserRouter[User Router /api/users]
        PayPalConfig[PayPal Config /api/config/paypal]
    end

    subgraph Database [MongoDB]
        UserModel[User Collection]
        AddressModel[Address Collection]
        OrderModel[Order Collection with Address Snapshot]
    end

    CartPage --> ReviewPage
    CartPage --> AddressPage
    ReviewPage --> OrderDetailsPage
    Header --> AddressPage

    CartPage --> AddressSlice
    CartPage --> CartSlice
    ReviewPage --> OrderSlice
    AddressPage --> AddressSlice

    AddressSlice --> AddressRouter
    OrderSlice --> OrderRouter
    UserSlice --> UserRouter
    OrderDetailsPage --> PayPalConfig

    AddressRouter --> AddressModel
    OrderRouter --> OrderModel
    UserRouter --> UserModel
```

### Flow Diagram

```mermaid
sequenceDiagram
    participant User
    participant CartPage
    participant ReviewPage
    participant Backend
    participant OrderDetails
    participant PayPal

    User->>CartPage: View cart (address + payment visible)
    CartPage->>Backend: GET /api/users/addresses
    Backend-->>CartPage: Return addresses (with default marked)
    User->>CartPage: Click "Proceed to Checkout"
    
    alt No addresses
        CartPage->>User: Redirect to /profile/addresses
    else Has addresses
        CartPage->>ReviewPage: Navigate to /checkout/review
    end
    
    User->>ReviewPage: Review shipping, payment, items, total
    User->>ReviewPage: Click "Place Order"
    ReviewPage->>Backend: POST /api/orders (with address snapshot)
    Backend-->>ReviewPage: Order created (orderId)
    ReviewPage->>OrderDetails: Navigate to /order/:orderId
    OrderDetails->>PayPal: Load PayPal SDK
    PayPal-->>OrderDetails: SDK ready, render buttons
    User->>PayPal: Complete payment
    PayPal-->>OrderDetails: Payment result
    OrderDetails->>Backend: PUT /api/orders/:id/pay
    Backend-->>OrderDetails: Order marked paid
```

## Components and Interfaces

### Frontend Components

#### New Components

| Component | Path | Responsibility |
|-----------|------|---------------|
| `ReviewOrder` | `src/pages/ReviewOrder.js` | Consolidated order review page at `/checkout/review` |
| `AddressManagement` | `src/pages/AddressManagement.js` | Address list page at `/profile/addresses` |
| `AddressForm` | `src/components/AddressForm.js` | Reusable add/edit address form with validation |
| `AddressCard` | `src/components/AddressCard.js` | Display card for a single address with actions |
| `DeliverTo` | `src/components/DeliverTo.js` | "Deliver To" section for Cart Page |
| `PaymentMethodSelector` | `src/components/PaymentMethodSelector.js` | Radio-based payment method selector |
| `AccountDropdown` | `src/components/AccountDropdown.js` | Header dropdown with navigation links |

#### Modified Components

| Component | Changes |
|-----------|---------|
| `Cart.js` | Add DeliverTo section, PaymentMethodSelector, empty cart handling, auth redirect |
| `App.js` | Add new routes, remove `/shipping` and `/payment` routes, add redirects |
| `Header.js` | Replace account section with AccountDropdown component |
| `OrderDetails.js` | Improve PayPal SDK loading with timeout/retry, use address snapshot |

### Redux State Changes

#### New Reducer: `AddressReducer.js`

```javascript
// State shape
{
  addressList: { loading, addresses: [], error },
  addressCreate: { loading, success, address, error },
  addressUpdate: { loading, success, error },
  addressDelete: { loading, success, error },
  addressSetDefault: { loading, success, error }
}
```

#### New Constants: `AddressConstant.js`

```javascript
export const ADDRESS_LIST_REQUEST = 'ADDRESS_LIST_REQUEST';
export const ADDRESS_LIST_SUCCESS = 'ADDRESS_LIST_SUCCESS';
export const ADDRESS_LIST_FAIL = 'ADDRESS_LIST_FAIL';
export const ADDRESS_CREATE_REQUEST = 'ADDRESS_CREATE_REQUEST';
export const ADDRESS_CREATE_SUCCESS = 'ADDRESS_CREATE_SUCCESS';
export const ADDRESS_CREATE_FAIL = 'ADDRESS_CREATE_FAIL';
export const ADDRESS_UPDATE_REQUEST = 'ADDRESS_UPDATE_REQUEST';
export const ADDRESS_UPDATE_SUCCESS = 'ADDRESS_UPDATE_SUCCESS';
export const ADDRESS_UPDATE_FAIL = 'ADDRESS_UPDATE_FAIL';
export const ADDRESS_DELETE_REQUEST = 'ADDRESS_DELETE_REQUEST';
export const ADDRESS_DELETE_SUCCESS = 'ADDRESS_DELETE_SUCCESS';
export const ADDRESS_DELETE_FAIL = 'ADDRESS_DELETE_FAIL';
export const ADDRESS_SET_DEFAULT_REQUEST = 'ADDRESS_SET_DEFAULT_REQUEST';
export const ADDRESS_SET_DEFAULT_SUCCESS = 'ADDRESS_SET_DEFAULT_SUCCESS';
export const ADDRESS_SET_DEFAULT_FAIL = 'ADDRESS_SET_DEFAULT_FAIL';
```

#### New Action: `AddressAction.js`

```javascript
// Actions
listAddresses()           // GET /api/users/addresses
createAddress(addressData) // POST /api/users/addresses
updateAddress(id, data)    // PUT /api/users/addresses/:id
deleteAddress(id)          // DELETE /api/users/addresses/:id
setDefaultAddress(id)      // PUT /api/users/addresses/:id/default
```

#### Modified Cart State

The existing `cart` reducer already handles `CART_SAVE_PAYMENT_METHOD`. The payment method will also persist to localStorage (already implemented).

### Backend API Endpoints

#### Address Management Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/users/addresses` | Required | List all addresses for authenticated user |
| POST | `/api/users/addresses` | Required | Create a new address (max 10) |
| PUT | `/api/users/addresses/:id` | Required | Update an existing address |
| DELETE | `/api/users/addresses/:id` | Required | Delete an address (not last one) |
| PUT | `/api/users/addresses/:id/default` | Required | Set address as default |

#### Modified Order Endpoint

| Method | Endpoint | Change |
|--------|----------|--------|
| POST | `/api/orders` | Accept `shippingAddress` as an embedded snapshot object (not a reference) |

### Validation Rules (Address Form)

| Field | Required | Rules |
|-------|----------|-------|
| fullName | Yes | 2–100 chars, letters and spaces only |
| mobileNumber | Yes | 10–15 digits, numeric only |
| addressLine1 | Yes | 5–200 chars |
| addressLine2 | No | max 200 chars |
| city | Yes | 2–100 chars |
| state | Yes | 2–100 chars |
| postalCode | Yes | 3–10 chars, alphanumeric |
| country | Yes | from predefined list |
| landmark | No | max 100 chars |

## Data Models

### Address Model (MongoDB)

```javascript
const addressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fullName: { type: String, required: true, minlength: 2, maxlength: 100 },
    mobileNumber: { type: String, required: true, match: /^\d{10,15}$/ },
    addressLine1: { type: String, required: true, minlength: 5, maxlength: 200 },
    addressLine2: { type: String, maxlength: 200, default: '' },
    city: { type: String, required: true, minlength: 2, maxlength: 100 },
    state: { type: String, required: true, minlength: 2, maxlength: 100 },
    postalCode: { type: String, required: true, minlength: 3, maxlength: 10 },
    country: { type: String, required: true },
    landmark: { type: String, maxlength: 100, default: '' },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Compound index: one default per user
addressSchema.index({ user: 1, isDefault: 1 });
```

### Order Model (Address Snapshot Extension)

```javascript
// Embedded in the existing Order schema
const addressSnapshotSchema = {
  fullName: { type: String, required: true },
  mobileNumber: { type: String, required: true },
  addressLine1: { type: String, required: true },
  addressLine2: { type: String, default: '' },
  city: { type: String, required: true },
  state: { type: String, required: true },
  postalCode: { type: String, required: true },
  country: { type: String, required: true },
  landmark: { type: String, default: '' },
};

// In Order schema, replace existing shippingAddress reference:
shippingAddress: addressSnapshotSchema
```

### Demo User Seed Data

```javascript
const DEMO_USER_ADDRESS = {
  fullName: 'Rituraj Singh',
  mobileNumber: '9876543210',
  addressLine1: 'NIT Jamshedpur',
  city: 'Jamshedpur',
  state: 'Jharkhand',
  postalCode: '831014',
  country: 'India',
  landmark: 'Adityapur',
  isDefault: true,
};
```

### Price Calculation Logic

```javascript
const calculateOrderPrices = (cartItems) => {
  const itemsPrice = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shippingPrice = itemsPrice > 100 ? 0 : 10;
  const taxPrice = +(0.15 * itemsPrice).toFixed(2);
  const totalPrice = +(itemsPrice + shippingPrice + taxPrice).toFixed(2);
  return { itemsPrice, shippingPrice, taxPrice, totalPrice };
};
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Default Address Invariant

*For any* sequence of address operations (create, delete, set-default) performed by a user, if at least one address exists after the operation, then exactly one address SHALL be marked as the default address.

**Validates: Requirements 2.2, 2.3, 2.5, 4.2**

### Property 2: Address Validation Accepts Valid and Rejects Invalid

*For any* address form submission, if all required fields satisfy their validation constraints (fullName 2–100 chars letters/spaces, mobileNumber 10–15 digits, addressLine1 5–200 chars, city 2–100 chars, state 2–100 chars, postalCode 3–10 alphanumeric, country from predefined list), the form SHALL be accepted; if any required field violates its constraint, the form SHALL be rejected and submission prevented.

**Validates: Requirements 3.1, 3.2, 3.4**

### Property 3: Address Display Completeness

*For any* valid address object, when rendered in the Cart Page "Deliver To" section, the output SHALL contain the full name, address line 1, city, state, postal code, and country from that address.

**Validates: Requirements 5.2**

### Property 4: Fallback Address Selection

*For any* non-empty list of addresses where no address is marked as default, the system SHALL select and display the address with the earliest `createdAt` timestamp.

**Validates: Requirements 5.3**

### Property 5: Payment Method Persistence Round-Trip

*For any* payment method selected by the user (from the set of available options), after persisting to Redux state and localStorage and then reloading from localStorage, the retrieved payment method SHALL equal the originally selected method.

**Validates: Requirements 5.7**

### Property 6: Order Items Display Completeness

*For any* non-empty list of cart items, when rendered on the Review Order Page, each item's rendered output SHALL contain the product image URL, name, quantity, unit price, and line total (quantity × unit price).

**Validates: Requirements 6.3**

### Property 7: Order Price Calculation Correctness

*For any* list of cart items with positive integer quantities and non-negative prices, the order summary SHALL compute: items price = sum of (price × qty) for each item; shipping price = $0.00 if items price > $100, otherwise $10.00; tax = 15% of items price (rounded to 2 decimal places); total = items price + shipping price + tax.

**Validates: Requirements 6.4**

### Property 8: Address Snapshot Immutability

*For any* order that has been created with an address snapshot, subsequent updates or deletions of the source address SHALL NOT modify the snapshot stored on the order—the order SHALL continue to display the original address values captured at creation time.

**Validates: Requirements 7.1, 7.2, 7.3, 7.4**

### Property 9: Cart Preservation on Order Failure

*For any* order creation attempt that fails (network error, server error, or timeout), the cart items in Redux state and localStorage SHALL remain identical to their state before the order creation attempt was initiated—no items removed or quantities changed.

**Validates: Requirements 10.3, 13.2**

## Error Handling

### Frontend Error Handling Strategy

| Scenario | Behavior | User Feedback |
|----------|----------|---------------|
| Network error during order creation | Preserve cart state, re-enable "Place Order" button | Display error message: "Order could not be placed. Please check your connection and try again." |
| Network error during address save | Retain all form data, keep form open | Display error message: "Address could not be saved. Please try again." |
| Network error during address delete/fetch | Preserve current address list display | Display error message: "Operation failed. Please try again." |
| Request timeout (15s for address ops, 30s for order creation) | Treat as network error, apply corresponding handler | Display timeout-specific message |
| PayPal SDK load failure (15s) | Show error with "Retry" button | Display message: "Payment service is unavailable. Please retry." |
| PayPal payment failure | Re-render PayPal buttons, keep order unpaid | Display error message: "Payment was not completed. You can try again." |
| PayPal payment cancellation | Return to Order Details, order stays unpaid | No error message, buttons remain available |
| Validation failure on "Place Order" | Block submission, highlight issue | Display specific error: "Please add a delivery address" / "Cart is empty" / etc. |
| Address limit reached (10) | Disable "Add New Address" button | Display message: "Maximum 10 addresses allowed." |
| Delete last address attempt | Block deletion | Display message: "At least one address must be retained." |

### Backend Error Handling

| Status Code | Scenario | Response Body |
|-------------|----------|---------------|
| 400 | Invalid address data (validation failure) | `{ message: "Validation error: <field> <reason>" }` |
| 400 | Address limit reached | `{ message: "Maximum address limit (10) reached" }` |
| 400 | Delete last address | `{ message: "Cannot delete last remaining address" }` |
| 401 | Missing or invalid auth token | `{ message: "Authentication required" }` |
| 404 | Address not found or not owned by user | `{ message: "Address not found" }` |
| 500 | Internal server error | `{ message: "Internal server error" }` |

### Error Recovery Patterns

1. **Optimistic UI with rollback**: Address list operations show immediate UI changes but roll back on API failure.
2. **Form data preservation**: All form components retain user input on error—never clear fields after a failed submission.
3. **Idempotent retry**: "Place Order" button disabling prevents duplicates; re-enabling on failure allows clean retry.
4. **Graceful degradation**: If address fetch fails on Cart Page, show cached address from localStorage if available, with a refresh prompt.

## Testing Strategy

### Unit Tests

Unit tests focus on specific examples, edge cases, and component rendering:

- **Address validation**: Specific valid/invalid field combinations
- **Cart page rendering**: Empty state, with items, with/without address
- **Review Order Page guards**: Redirect behavior when preconditions not met
- **Header dropdown**: Authenticated vs unauthenticated rendering
- **Demo user provisioning**: Verify auto-creation on sign-in
- **Route redirects**: `/shipping` and `/payment` redirect to `/cart`
- **PayPal SDK timeout/retry**: Verify timeout triggers error state

### Property-Based Tests

Property-based tests verify universal properties across generated inputs. Each property test runs a minimum of 100 iterations.

**Library**: [fast-check](https://github.com/dubzzz/fast-check) (JavaScript PBT library, compatible with the project's Vite/React ecosystem)

| Property | Test Description | Generator Strategy |
|----------|-----------------|-------------------|
| Property 1: Default Address Invariant | Generate random sequences of address CRUD operations, verify exactly one default exists after each operation | Arbitrary sequences of {create, delete, setDefault} with random address data |
| Property 2: Address Validation | Generate random strings for each field (valid and invalid), verify acceptance/rejection matches rules | Constrained string generators per field with boundary values |
| Property 3: Address Display Completeness | Generate random valid address objects, verify all fields appear in rendered output | Arbitrary valid address objects |
| Property 4: Fallback Address Selection | Generate random lists of addresses with no default, verify earliest createdAt is selected | Lists of addresses with randomized timestamps |
| Property 5: Payment Method Round-Trip | Generate payment method selections, persist and reload, verify equality | Arbitrary selection from available methods |
| Property 6: Order Items Display Completeness | Generate random cart items, verify rendering includes all required fields | Arbitrary cart items with varied names/prices/quantities |
| Property 7: Price Calculation | Generate random cart items, verify formula correctness | Arbitrary positive prices and quantities |
| Property 8: Address Snapshot Immutability | Create order, modify source address, verify order shows original | Random address mutations after order creation |
| Property 9: Cart Preservation on Failure | Generate cart states, simulate order failure, verify cart unchanged | Arbitrary cart states with mocked failing order API |

**Configuration**:
- Minimum 100 iterations per property test
- Each test tagged with: `Feature: checkout-experience-redesign, Property {N}: {title}`
- Use fast-check's `fc.assert` with `numRuns: 100`

### Integration Tests

- End-to-end checkout flow: Cart → Review → Place Order → Payment
- Demo user auto-provisioning flow
- PayPal Sandbox payment completion
- Address CRUD API operations
- Auth redirects and route guards

### Responsive/Visual Tests

- Snapshot tests for card-based layouts at desktop (≥1024px), tablet (768–1024px), and mobile (<768px)
- Tap target size verification at mobile viewport
- No-scroll verification at desktop viewport for critical checkout elements
