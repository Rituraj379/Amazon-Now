# Requirements Document

## Introduction

Redesign the checkout experience for the Amazon Clone application to reduce friction and minimize the number of steps required to complete a purchase. The current flow (Cart → Shipping → Payment → Place Order → Order Details) is replaced with a streamlined flow (Cart → Review & Place Order → Payment → Order Confirmation) that completes within 2–3 clicks. This includes introducing a persistent address management system, a redesigned cart page with inline delivery and payment selection, and improved handling of demo user scenarios.

## Glossary

- **Checkout_System**: The frontend and backend components responsible for guiding authenticated users from cart to order confirmation
- **Address_Manager**: The subsystem responsible for CRUD operations on user addresses and default address enforcement
- **Cart_Page**: The React page component at route `/cart/:id?` displaying cart items, delivery address, payment selection, and checkout actions
- **Review_Order_Page**: The React page component at route `/checkout/review` displaying a consolidated view of shipping, payment, items, and order summary
- **Order_Service**: The backend API responsible for validating and creating orders
- **Payment_Processor**: The subsystem handling PayPal Sandbox payment execution and result handling
- **Address_Form**: The form component used for creating and editing user addresses with inline validation
- **Default_Address**: The single address per user marked as the primary delivery destination
- **Demo_User**: The pre-seeded user account (demo@example.com) with auto-provisioned address and payment preferences
- **Address_Snapshot**: A frozen copy of the shipping address stored with an order at creation time

## Requirements

### Requirement 1: Streamlined Checkout Flow

**User Story:** As a shopper, I want to complete my purchase in fewer steps, so that I spend less time navigating between pages and can check out within 2–3 clicks.

#### Acceptance Criteria

1. WHEN an authenticated user clicks "Proceed to Checkout" on the Cart_Page, THE Checkout_System SHALL navigate the user to the Review_Order_Page at `/checkout/review` within 2 seconds of the click event
2. THE Checkout_System SHALL remove the separate `/shipping` and `/payment` pages from the checkout flow
3. IF a user navigates directly to `/shipping` or `/payment`, THEN THE Checkout_System SHALL redirect the user to the Cart_Page at `/cart`
4. WHEN an unauthenticated user clicks "Proceed to Checkout", THE Checkout_System SHALL redirect the user to the sign-in page at `/signin` with a query parameter `redirect` set to `/checkout/review` so that after successful sign-in the user is navigated to the Review_Order_Page
5. WHILE the cart contains zero items, THE Checkout_System SHALL disable the "Proceed to Checkout" button and prevent navigation to `/checkout/review`

### Requirement 2: Address Management System

**User Story:** As a registered user, I want to manage multiple saved addresses and designate one as my default, so that my delivery information is pre-filled during checkout.

#### Acceptance Criteria

1. THE Address_Manager SHALL allow each user to store a maximum of 10 addresses
2. THE Address_Manager SHALL enforce that exactly one address per user is marked as Default_Address at any time
3. WHEN a user marks a different address as default, THE Address_Manager SHALL automatically remove the default designation from the previously marked address
4. THE Address_Manager SHALL expose CRUD API endpoints for addresses at `/api/users/addresses`
5. WHEN a user deletes their Default_Address and other addresses remain, THE Address_Manager SHALL automatically assign the default designation to the most recently created remaining address
6. IF a user attempts to delete their last remaining address, THEN THE Address_Manager SHALL reject the deletion and return an error message indicating that at least one address is required
7. IF a user attempts to add an address when 10 addresses are already stored, THEN THE Address_Manager SHALL reject the creation and return an error message indicating the maximum address limit has been reached

### Requirement 3: Address Form Validation

**User Story:** As a user adding a new address, I want clear inline validation messages, so that I can correct errors before submitting.

#### Acceptance Criteria

1. THE Address_Form SHALL require the following fields: Full Name (2–100 characters, letters and spaces only), Mobile Number (numeric, 10–15 digits), Address Line 1 (5–200 characters), City (2–100 characters), State (2–100 characters), Postal Code (3–10 alphanumeric characters), Country (selected from a predefined list)
2. THE Address_Form SHALL treat Address Line 2 (max 200 characters) and Landmark (max 100 characters) as optional fields
3. WHEN a required field loses focus with missing or invalid content, THE Address_Form SHALL display an inline validation message below the field indicating the specific validation failure (e.g., "Field is required", "Must be between 2 and 100 characters", "Only numeric digits allowed")
4. WHEN a user clicks "Save Address" or "Save As Default" with any required field missing or invalid, THE Address_Form SHALL display inline validation messages below all invalid fields and prevent submission
5. THE Address_Form SHALL provide a "Save Address" button that saves without marking as default
6. THE Address_Form SHALL provide a "Save As Default" button that saves the address and marks it as Default_Address
7. WHEN the Address_Form is submitted successfully, THE Address_Form SHALL display a confirmation message indicating the address was saved and navigate the user to the address list at `/profile/addresses` within 2 seconds
8. IF the save operation fails due to a server or network error, THEN THE Address_Form SHALL display an error message indicating the failure and retain all entered form data so the user can retry without re-entering information

### Requirement 4: New User Onboarding

**User Story:** As a first-time user with no saved address, I want to be guided to add an address before checkout, so that I can complete my order without confusion.

#### Acceptance Criteria

1. WHEN an authenticated user with no saved addresses clicks "Proceed to Checkout" on the Cart_Page, THE Checkout_System SHALL redirect the user to `/profile/addresses` with a visible notification message indicating that a delivery address is required before checkout can proceed
2. WHEN the user saves their first address via the Address_Form, THE Address_Manager SHALL automatically mark that address as Default_Address
3. WHEN a user who was redirected from the checkout flow completes address creation, THE Checkout_System SHALL redirect the user back to the Cart_Page
4. IF address creation fails during the onboarding redirect flow, THEN THE Address_Manager SHALL display an error message indicating the failure, retain all entered form data, and allow the user to retry submission without navigating away
5. WHEN a user who was redirected from the checkout flow navigates away from `/profile/addresses` without saving an address, THE Checkout_System SHALL not redirect the user automatically and SHALL repeat the onboarding redirect on the next checkout attempt

### Requirement 5: Cart Page Redesign

**User Story:** As a shopper, I want to see my delivery address and select a payment method directly on the cart page, so that I have all checkout information visible in one place.

#### Acceptance Criteria

1. THE Cart_Page SHALL display a "Deliver To" section above the shopping cart heading showing the Default_Address
2. WHEN the user has a Default_Address, THE Cart_Page SHALL display the full name, address, city, state, postal code, and country from that address
3. WHEN the user has no Default_Address but has other saved addresses, THE Cart_Page SHALL display the address with the earliest creation date
4. WHEN the user has no saved addresses, THE Cart_Page SHALL display "No default address found" with an "Add Address" button linking to `/profile/addresses`
5. THE Cart_Page SHALL display a "Change Address" button that navigates the user to `/profile/addresses` for address selection
6. THE Cart_Page SHALL display a Payment Method section in the right sidebar below the subtotal with radio button options for PayPal and Credit/Debit Card, with PayPal pre-selected by default
7. WHEN the user selects a payment method, THE Cart_Page SHALL persist the selection in Redux state and localStorage so the selection survives page refresh
8. WHILE the cart contains zero items, THE Cart_Page SHALL hide the "Deliver To" section, payment method section, and checkout actions, and display "Your cart is empty" with a "Continue Shopping" link to the home page
9. WHILE the Cart_Page is fetching address data from the server, THE Cart_Page SHALL display a loading indicator in the "Deliver To" section until the data is retrieved or an error occurs

### Requirement 6: Review Order Page

**User Story:** As a shopper, I want a single review page that shows my shipping info, payment method, order items, and total before placing the order, so that I can confirm everything is correct.

#### Acceptance Criteria

1. THE Review_Order_Page SHALL display a Shipping Info card showing the Default_Address with the following fields: full name, address line 1, city, state, postal code, and country
2. THE Review_Order_Page SHALL display a Payment Method card showing the selected payment method name (e.g., "PayPal" or "Credit/Debit Card")
3. THE Review_Order_Page SHALL display an Order Items list with product image, name, quantity, unit price, and line total for each item in the cart
4. THE Review_Order_Page SHALL display an Order Summary section showing items price (sum of all line totals), shipping price ($0.00 when items price exceeds $100, otherwise $10.00), tax (15% of items price), and order total (items price + shipping price + tax)
5. THE Review_Order_Page SHALL display a "Place Order" button that initiates order creation
6. WHEN the user clicks "Place Order" and an authenticated user exists, a Default_Address is set, the cart is not empty, and a payment method is selected, THE Checkout_System SHALL create the order, clear the cart, and navigate the user to the order details page at `/order/:orderId`
7. IF the user clicks "Place Order" and any validation check fails (no authenticated user, no Default_Address, empty cart, or no payment method selected), THEN THE Checkout_System SHALL display an error message indicating which condition is not met and SHALL NOT create the order
8. IF the user navigates to the Review_Order_Page with an empty cart, no Default_Address, or no payment method selected, THEN THE Checkout_System SHALL redirect the user to the Cart_Page

### Requirement 7: Order Placement and Address Snapshot

**User Story:** As a shopper, I want my order to record the address used at purchase time, so that future address edits do not affect historical order records.

#### Acceptance Criteria

1. WHEN an order is created, THE Order_Service SHALL store an Address_Snapshot containing the following fields copied from the selected delivery address at order creation time: Full Name, Mobile Number, Address Line 1, Address Line 2, City, State, Postal Code, Country, and Landmark
2. THE Order_Service SHALL use the Address_Snapshot for all order-related displays (order details page and order history list) rather than referencing the live address record
3. WHEN a user updates or deletes an address after placing an order, THE Order_Service SHALL continue to display the original Address_Snapshot on that order
4. THE Order_Service SHALL treat the Address_Snapshot as immutable once stored, preventing any user operation from modifying the snapshot data associated with a placed order

### Requirement 8: PayPal Sandbox Integration

**User Story:** As a shopper, I want to pay via PayPal Sandbox, so that I can complete the demo checkout flow with a realistic payment experience.

#### Acceptance Criteria

1. WHEN the user clicks "Place Order" with PayPal selected, THE Payment_Processor SHALL create the order, navigate to the Order Details page at `/order/:id`, and render the PayPal Sandbox payment buttons within 3 seconds of SDK readiness
2. WHILE the PayPal payment is processing, THE Payment_Processor SHALL hide the PayPal payment buttons and display a loading indicator until a success, failure, or cancellation response is received or 60 seconds elapse
3. WHEN PayPal returns a successful payment result, THE Payment_Processor SHALL store the payment ID, payment status, payer email, and timestamp on the order record, mark the order as paid, and display a success confirmation message indicating the payment is complete
4. IF PayPal returns a payment failure, THEN THE Payment_Processor SHALL display an error message indicating the payment was not completed and re-render the PayPal payment buttons so the user can retry without leaving the page
5. IF the user cancels the PayPal payment flow, THEN THE Payment_Processor SHALL return the user to the Order Details page with the order status remaining unpaid and the PayPal payment buttons still available
6. THE Payment_Processor SHALL prevent duplicate order creation by disabling the "Place Order" button after the first click until the order creation operation completes or fails
7. IF the PayPal SDK fails to load within 15 seconds, THEN THE Payment_Processor SHALL display an error message indicating the payment service is unavailable and provide a "Retry" button that re-attempts SDK loading

### Requirement 9: Demo User Experience

**User Story:** As a demo user, I want pre-configured address and payment defaults, so that I can experience the checkout flow immediately without manual setup.

#### Acceptance Criteria

1. WHEN the Demo_User signs in and has no saved addresses, THE Address_Manager SHALL auto-create a default address with: Full Name "Rituraj Singh", Mobile Number "9876543210", Address Line 1 "NIT Jamshedpur", City "Jamshedpur", State "Jharkhand", Postal Code "831014", Country "India", Landmark "Adityapur"
2. WHEN the Demo_User signs in and has no payment method persisted in localStorage, THE Cart_Page SHALL auto-select PayPal as the payment method and persist the selection in Redux state and localStorage
3. IF the Demo_User manually selects a different payment method, THEN THE Cart_Page SHALL persist the user's selection and SHALL NOT override it with the PayPal default
4. WHEN the Demo_User has the auto-created default address and auto-selected payment method, THE Checkout_System SHALL allow the Demo_User to proceed through the checkout flow without requiring additional address or payment configuration steps

### Requirement 10: Duplicate Order Prevention

**User Story:** As a shopper, I want the system to prevent accidental double-orders, so that I am not charged twice for the same purchase.

#### Acceptance Criteria

1. WHEN the user clicks "Place Order", THE Checkout_System SHALL disable the "Place Order" button and display a visible loading indicator within the same rendering frame, before any network request completes
2. WHILE order creation is in progress, THE Checkout_System SHALL keep the "Place Order" button disabled and ignore additional click events on it without displaying additional error messages
3. IF order creation fails due to a network error or a server error response, THEN THE Checkout_System SHALL re-enable the "Place Order" button, display an error message indicating the order was not placed, and preserve all cart items in Redux state and localStorage
4. WHEN order creation succeeds, THE Checkout_System SHALL navigate the user to the order confirmation page and SHALL NOT re-enable the "Place Order" button
5. IF the order creation request does not receive a response within 30 seconds, THEN THE Checkout_System SHALL treat the request as failed, re-enable the "Place Order" button, and display an error message indicating a timeout occurred

### Requirement 11: Address Management Page

**User Story:** As a registered user, I want a dedicated page to view, add, edit, and delete my saved addresses, so that I can keep my delivery information up to date.

#### Acceptance Criteria

1. THE Address_Manager SHALL provide a page at `/profile/addresses` listing all saved addresses for the authenticated user, displaying Full Name, Address Line 1, City, State, Postal Code, and Country for each address
2. THE Address_Manager SHALL display a "DEFAULT" badge on the address currently marked as Default_Address
3. WHEN an authenticated user clicks "Add New Address", THE Address_Manager SHALL open the Address_Form with all fields empty
4. WHEN an authenticated user clicks "Edit" on an address, THE Address_Manager SHALL open the Address_Form pre-filled with that address data
5. WHEN an authenticated user clicks "Delete" on an address, THE Address_Manager SHALL display a confirmation prompt before performing the deletion
6. WHEN the user confirms deletion and the address is not the last remaining address, THE Address_Manager SHALL remove the address and update the displayed list within 2 seconds
7. THE Address_Manager SHALL provide a "Set as Default" action for each non-default address that, when activated, marks that address as Default_Address and updates the displayed badges within 2 seconds
8. IF a user attempts to delete their last remaining address, THEN THE Address_Manager SHALL display an error message indicating that at least one address must be retained, and prevent the deletion
9. IF an unauthenticated user navigates to `/profile/addresses`, THEN THE Address_Manager SHALL redirect the user to the sign-in page with a return URL to `/profile/addresses`
10. THE Address_Manager SHALL enforce a maximum of 10 saved addresses per user and disable the "Add New Address" action when the limit is reached

### Requirement 12: Account Dropdown Navigation

**User Story:** As a logged-in user, I want quick access to my orders, addresses, and profile from the header dropdown, so that I can navigate to account pages without extra clicks.

#### Acceptance Criteria

1. WHILE a user is signed in, THE Header dropdown SHALL display menu items: My Orders, My Addresses, Profile, and Logout
2. WHEN the user clicks the account name or dropdown toggle in the header, THE Header dropdown SHALL expand to show the menu items; clicking the toggle again or navigating to a menu item SHALL collapse the dropdown
3. WHEN the user clicks "My Orders", THE Header dropdown SHALL navigate to `/orderhistory`
4. WHEN the user clicks "My Addresses", THE Header dropdown SHALL navigate to `/profile/addresses`
5. WHEN the user clicks "Profile", THE Header dropdown SHALL navigate to `/profile`
6. WHEN the user clicks "Logout", THE Header dropdown SHALL sign out the user, clear the user session from Redux state and localStorage, and redirect to the home page
7. WHILE a user is not signed in, THE Header dropdown SHALL not be rendered, and the header SHALL display a sign-in link instead

### Requirement 13: Network Error Resilience

**User Story:** As a shopper experiencing connectivity issues, I want the system to handle errors gracefully without losing my cart contents, so that I can retry when connectivity is restored.

#### Acceptance Criteria

1. IF a network error occurs during order creation, THEN THE Checkout_System SHALL display an error message indicating that the order could not be placed due to a connectivity issue and that the user may retry
2. IF a network error occurs during order creation, THEN THE Checkout_System SHALL preserve all cart items in Redux state and localStorage, shall NOT dispatch a cart-empty action, and shall re-enable the "Place Order" button within 2 seconds of failure detection
3. IF a network error occurs during an address save or update operation, THEN THE Address_Manager SHALL display an error message indicating the save failed, retain all user-entered form field values in component state, and keep the Address_Form open so the user can retry submission without re-entering information
4. IF a network error occurs during an address delete or fetch operation, THEN THE Address_Manager SHALL display an error message indicating the operation failed and preserve the current address list display without removing or altering any entries
5. IF a network request does not receive a response within 15 seconds, THEN THE Checkout_System SHALL treat the request as a network error and apply the corresponding error-handling behavior defined in criteria 1–4

### Requirement 14: UI Layout and Responsiveness

**User Story:** As a shopper on any device, I want the checkout pages to be visually organized with card-based layouts, reduced white space, and responsive design, so that I can complete checkout comfortably on desktop and mobile.

#### Acceptance Criteria

1. THE Checkout_System SHALL render the Cart_Page, Review_Order_Page, and Address Management page using card-based layout components where each logical section (delivery address, payment method, order items, order summary) is enclosed in a visually distinct container with a visible border or shadow and internal padding
2. WHILE the viewport width is 1024px or above and the viewport height is 768px or above, THE Checkout_System SHALL keep critical checkout information (delivery address, subtotal, payment method, place order button) visible without requiring vertical scrolling
3. WHILE the viewport width is at least 768px and below 1024px, THE Checkout_System SHALL display layout sections in a two-column grid with the order summary sidebar collapsing below the main content if horizontal space is insufficient
4. WHILE the viewport width is below 768px, THE Checkout_System SHALL stack layout sections vertically, maintain minimum 44x44px tap targets for all interactive elements, and use a minimum font size of 16px for body text
5. THE Checkout_System SHALL use the existing application color scheme, font family, and spacing scale already applied in the current Cart_Page and PlaceOrder styles without introducing new visual libraries or design tokens
