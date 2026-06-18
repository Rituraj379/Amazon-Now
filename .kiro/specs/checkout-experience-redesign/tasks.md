# Implementation Plan: Checkout Experience Redesign

## Overview

This plan implements the streamlined checkout experience by building backend address management APIs (FastAPI/Python), new frontend components (React/Redux/JavaScript), route changes, PayPal integration improvements, demo user auto-provisioning, and responsive card-based layouts. Tasks proceed incrementally: backend APIs first, then Redux state management, then UI components, then integration wiring.

## Tasks

- [x] 1. Backend: Address Management API
  - [x] 1.1 Create the Address data model and CRUD endpoints in FastAPI
    - Add `addresses` key to the store (list of address dicts per user)
    - Create `fastapi-backend/app/routers/addresses.py` with endpoints:
      - `GET /api/users/addresses` — list all addresses for authenticated user
      - `POST /api/users/addresses` — create address (enforce max 10 limit, auto-set default if first)
      - `PUT /api/users/addresses/{id}` — update an existing address
      - `DELETE /api/users/addresses/{id}` — delete address (reject if last remaining)
      - `PUT /api/users/addresses/{id}/default` — set address as default (unset previous default)
    - Implement validation rules: fullName 2–100 chars letters/spaces, mobileNumber 10–15 digits, addressLine1 5–200 chars, city 2–100 chars, state 2–100 chars, postalCode 3–10 alphanumeric, country from predefined list
    - Implement default address invariant: exactly one default when addresses exist; auto-assign on delete of default
    - Register the router in `main.py`
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 3.1_

  - [ ]* 1.2 Write property test for Default Address Invariant (backend)
    - **Property 1: Default Address Invariant**
    - **Validates: Requirements 2.2, 2.3, 2.5, 4.2**
    - Generate random sequences of address CRUD operations and verify exactly one default exists after each operation if at least one address remains

  - [ ]* 1.3 Write property test for Address Validation (backend)
    - **Property 2: Address Validation Accepts Valid and Rejects Invalid**
    - **Validates: Requirements 3.1, 3.2, 3.4**
    - Generate random field values, verify valid combinations are accepted and invalid combinations are rejected

  - [x] 1.4 Modify order creation endpoint to store address snapshot
    - Update `POST /api/orders` in `fastapi-backend/app/routers/orders.py` to accept `shippingAddress` as an embedded snapshot object with all address fields (fullName, mobileNumber, addressLine1, addressLine2, city, state, postalCode, country, landmark)
    - Ensure the snapshot is stored immutably with the order and used for all order displays
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [x] 1.5 Implement demo user address auto-provisioning
    - In the signin endpoint (`fastapi-backend/app/routers/users.py`), after successful demo user login (email `demo@example.com`), check if the user has any addresses in the store
    - If no addresses exist, auto-create the default address: Full Name "Rituraj Singh", Mobile "9876543210", Address Line 1 "NIT Jamshedpur", City "Jamshedpur", State "Jharkhand", Postal Code "831014", Country "India", Landmark "Adityapur", isDefault true
    - _Requirements: 9.1, 9.4_

- [x] 2. Checkpoint - Backend API complete
  - Ensure all tests pass, ask the user if questions arise.

- [x] 3. Frontend: Redux State Management for Addresses
  - [x] 3.1 Create Address constants, actions, and reducer
    - Create `src/constants/AddressConstant.js` with LIST/CREATE/UPDATE/DELETE/SET_DEFAULT request/success/fail constants
    - Create `src/actions/AddressAction.js` with async thunk actions: `listAddresses`, `createAddress`, `updateAddress`, `deleteAddress`, `setDefaultAddress`
    - Create `src/reducers/AddressReducer.js` managing: `addressList` (loading, addresses[], error), `addressCreate`, `addressUpdate`, `addressDelete`, `addressSetDefault`
    - Register the new reducers in `src/Store.js`
    - _Requirements: 2.4, 5.1, 5.9_

  - [ ]* 3.2 Write property test for Payment Method Persistence Round-Trip
    - **Property 5: Payment Method Persistence Round-Trip**
    - **Validates: Requirements 5.7**
    - Generate payment method selections, persist to localStorage, reload, and verify equality

- [x] 4. Frontend: Address Form Component with Validation
  - [x] 4.1 Create the AddressForm component with inline validation
    - Create `src/components/AddressForm.js` with all required fields (fullName, mobileNumber, addressLine1, addressLine2, city, state, postalCode, country, landmark)
    - Implement inline validation on field blur: display error messages below invalid fields
    - Implement "Save Address" button (saves without marking default) and "Save As Default" button
    - On successful save, display confirmation and navigate to `/profile/addresses` within 2 seconds
    - On failure, display error message and retain all form data for retry
    - Implement country selection from a predefined list
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8_

  - [ ]* 4.2 Write property test for Address Validation (frontend)
    - **Property 2: Address Validation Accepts Valid and Rejects Invalid**
    - **Validates: Requirements 3.1, 3.2, 3.4**
    - Generate random field values and verify the form validation logic correctly accepts/rejects

- [x] 5. Frontend: Address Management Page
  - [x] 5.1 Create AddressCard and AddressManagement components
    - Create `src/components/AddressCard.js` displaying address fields with "Edit", "Delete", "Set as Default" actions and a "DEFAULT" badge
    - Create `src/pages/AddressManagement.js` at route `/profile/addresses` listing all addresses
    - Implement "Add New Address" (opens AddressForm empty), "Edit" (opens AddressForm pre-filled)
    - Implement delete with confirmation prompt; reject if last address
    - Disable "Add New Address" when 10 addresses exist
    - Redirect unauthenticated users to signin with return URL
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8, 11.9, 11.10_

  - [ ]* 5.2 Write unit tests for AddressManagement page
    - Test rendering with multiple addresses, default badge display, delete confirmation, and max-limit behavior
    - _Requirements: 11.1, 11.2, 11.8, 11.10_

- [x] 6. Frontend: Cart Page Redesign
  - [x] 6.1 Create DeliverTo and PaymentMethodSelector components
    - Create `src/components/DeliverTo.js` displaying the default address (fullName, addressLine1, city, state, postalCode, country), "Change Address" button linking to `/profile/addresses`, loading indicator while fetching, and "No default address found" with "Add Address" button when no addresses exist
    - Create `src/components/PaymentMethodSelector.js` with radio buttons for PayPal and Credit/Debit Card, PayPal pre-selected by default, persisting selection to Redux state and localStorage
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.9_

  - [x] 6.2 Integrate DeliverTo and PaymentMethodSelector into Cart page
    - Modify `src/pages/Cart.js` to render DeliverTo section above cart items and PaymentMethodSelector in the right sidebar below subtotal
    - Implement empty cart state: hide DeliverTo, payment, and checkout actions; show "Your cart is empty" with "Continue Shopping" link
    - Implement "Proceed to Checkout" button: redirect to signin if unauthenticated (with `redirect=/checkout/review`), redirect to `/profile/addresses` if no addresses, navigate to `/checkout/review` otherwise
    - Disable "Proceed to Checkout" when cart is empty
    - _Requirements: 1.1, 1.4, 1.5, 4.1, 5.1, 5.4, 5.5, 5.6, 5.7, 5.8_

  - [ ]* 6.3 Write property test for Address Display Completeness
    - **Property 3: Address Display Completeness**
    - **Validates: Requirements 5.2**
    - Generate random valid address objects, render DeliverTo, verify all required fields appear

  - [ ]* 6.4 Write property test for Fallback Address Selection
    - **Property 4: Fallback Address Selection**
    - **Validates: Requirements 5.3**
    - Generate random lists of addresses with no default, verify earliest createdAt is selected

- [x] 7. Checkpoint - Cart page and address management complete
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Frontend: Review Order Page
  - [x] 8.1 Create the ReviewOrder page component
    - Create `src/pages/ReviewOrder.js` at route `/checkout/review`
    - Display Shipping Info card (default address fields), Payment Method card, Order Items list (image, name, quantity, unit price, line total), and Order Summary (items price, shipping, tax, total)
    - Implement price calculation: shipping $0 if items > $100 else $10; tax 15% of items price; total = items + shipping + tax
    - Implement "Place Order" button with validation checks (auth, address, non-empty cart, payment method)
    - On validation failure, display specific error message and block order creation
    - Redirect to Cart if preconditions not met (empty cart, no address, no payment method)
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8_

  - [ ]* 8.2 Write property test for Order Items Display Completeness
    - **Property 6: Order Items Display Completeness**
    - **Validates: Requirements 6.3**
    - Generate random cart items, render the order items list, verify all required fields present

  - [ ]* 8.3 Write property test for Order Price Calculation Correctness
    - **Property 7: Order Price Calculation Correctness**
    - **Validates: Requirements 6.4**
    - Generate random cart items with positive quantities and non-negative prices, verify formula correctness

- [x] 9. Frontend: Duplicate Order Prevention and Error Resilience
  - [x] 9.1 Implement Place Order logic with duplicate prevention and error handling
    - In ReviewOrder page, disable "Place Order" button immediately on click and show loading indicator
    - Ignore additional clicks while order creation is in progress
    - On success: clear cart, navigate to `/order/:orderId`, keep button disabled
    - On failure (network error, server error): re-enable button, display error message, preserve cart items in Redux and localStorage
    - Implement 30-second timeout: treat as failure, re-enable button, show timeout error
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 13.1, 13.2, 13.5_

  - [ ]* 9.2 Write property test for Cart Preservation on Order Failure
    - **Property 9: Cart Preservation on Order Failure**
    - **Validates: Requirements 10.3, 13.2**
    - Generate random cart states, simulate order failure, verify cart items remain unchanged

- [x] 10. Frontend: Route Changes and Redirects
  - [x] 10.1 Update App.js routes and add redirect logic
    - Add route `/checkout/review` → ReviewOrder component (protected)
    - Add route `/profile/addresses` → AddressManagement component (protected)
    - Remove `/shipping` and `/payment` routes
    - Add redirect: if user navigates to `/shipping` or `/payment`, redirect to `/cart`
    - Ensure new user onboarding flow: redirect from checkout to `/profile/addresses` with notification when no addresses exist, redirect back to Cart after address creation
    - _Requirements: 1.1, 1.2, 1.3, 4.1, 4.3, 4.5_

- [x] 11. Frontend: Account Dropdown Navigation
  - [x] 11.1 Create AccountDropdown component and update Header
    - Create `src/components/AccountDropdown.js` with menu items: My Orders (`/orderhistory`), My Addresses (`/profile/addresses`), Profile (`/profile`), Logout
    - Implement toggle open/close on click, close on navigation
    - On Logout: clear Redux state and localStorage, redirect to home page
    - When user is not signed in, hide dropdown and show sign-in link
    - Modify `src/components/Header.js` to use AccountDropdown
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.7_

- [x] 12. Frontend: PayPal Sandbox Integration Improvements
  - [x] 12.1 Enhance PayPal SDK loading and payment flow on Order Details page
    - Modify `src/pages/OrderDetails.js` to use the address snapshot for display instead of live address
    - Implement PayPal SDK loading with 15-second timeout: if SDK fails to load, display error with "Retry" button
    - While payment processing: hide PayPal buttons, show loading indicator
    - On success: store payment ID, status, payer email, timestamp; mark paid; show confirmation
    - On failure: display error, re-render PayPal buttons for retry
    - On cancellation: return to page with order unpaid, buttons still available
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_

  - [ ]* 12.2 Write property test for Address Snapshot Immutability
    - **Property 8: Address Snapshot Immutability**
    - **Validates: Requirements 7.1, 7.2, 7.3, 7.4**
    - Create order with snapshot, modify source address, verify order still shows original values

- [x] 13. Frontend: Demo User Experience
  - [x] 13.1 Implement demo user auto-provisioning on frontend
    - After demo user sign-in (email `demo@example.com`), check if addresses exist by dispatching `listAddresses`
    - If no addresses returned from backend (auto-provisioned by backend on signin), the frontend list will already reflect the auto-created address
    - Auto-select PayPal as payment method if no payment method is persisted in localStorage; do not override if user has manually selected a different method
    - _Requirements: 9.1, 9.2, 9.3, 9.4_

- [x] 14. Frontend: Responsive UI and Card-Based Layouts
  - [x] 14.1 Apply card-based layouts and responsive styles to checkout pages
    - Create/update CSS for Cart Page, ReviewOrder Page, and AddressManagement Page using card-based containers (border/shadow, internal padding) for each logical section
    - Desktop (≥1024px, ≥768px height): keep critical checkout info visible without scrolling
    - Tablet (768px–1024px): two-column grid, sidebar collapses below if insufficient space
    - Mobile (<768px): stack sections vertically, 44×44px minimum tap targets, 16px minimum font
    - Use existing application color scheme, font family, and spacing scale from current Cart.css and PlaceOrder.css
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5_

- [x] 15. Final Checkpoint - Full integration
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The backend uses FastAPI (Python) with a JSON file store — address endpoints follow existing patterns in `fastapi-backend/app/routers/`
- The frontend uses React with Redux (redux-thunk) and react-router-dom v5 — new components follow existing patterns in `amazon-frontend/src/`
- PayPal SDK is loaded dynamically on the Order Details page (existing pattern enhanced with timeout/retry)

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "3.1"] },
    { "id": 1, "tasks": ["1.2", "1.3", "1.4", "1.5", "3.2"] },
    { "id": 2, "tasks": ["4.1"] },
    { "id": 3, "tasks": ["4.2", "5.1", "6.1"] },
    { "id": 4, "tasks": ["5.2", "6.2"] },
    { "id": 5, "tasks": ["6.3", "6.4", "8.1"] },
    { "id": 6, "tasks": ["8.2", "8.3", "9.1"] },
    { "id": 7, "tasks": ["9.2", "10.1"] },
    { "id": 8, "tasks": ["11.1", "12.1", "13.1"] },
    { "id": 9, "tasks": ["12.2", "14.1"] }
  ]
}
```
