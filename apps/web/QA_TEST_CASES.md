# QA Test Cases — TechRound AI Web Frontend

> Generated from code analysis. Covers every branch, state, and edge case.

---

## LoginPage

- [ ] TC-LOGIN-001: Happy path — enter valid email + password, submit → stores tokens, sets user in AuthContext, navigates to /
- [ ] TC-LOGIN-002: Loading state — button shows "Signing in…" and is disabled while request is in-flight
- [ ] TC-LOGIN-003: API error (ApiRequestError) — displays the error message from the API
- [ ] TC-LOGIN-004: Unknown error (non-ApiRequestError) — displays "Something went wrong"
- [ ] TC-LOGIN-005: Error cleared on resubmit — previous error disappears when form is submitted again
- [ ] TC-LOGIN-006: HTML5 validation — email input has type="email" and required; browser prevents submit with empty/invalid email
- [ ] TC-LOGIN-007: HTML5 validation — password is required; browser prevents submit with empty password
- [ ] TC-LOGIN-008: Navigation link — "Forgot password?" links to /forgot-password (SPA navigation)
- [ ] TC-LOGIN-009: Navigation link — "Sign up" links to /signup (SPA navigation)
- [ ] TC-LOGIN-010: Navigation link — "Privacy Policy" links to /privacy
- [ ] TC-LOGIN-011: Double submit prevention — button is disabled during loading
- [ ] TC-LOGIN-012: Loading state resets — after error, loading returns to false (button re-enabled)
- [ ] TC-LOGIN-013: Form uses onSubmit with e.preventDefault() — page does not reload
- [ ] TC-LOGIN-014: Accessibility — email and password inputs have associated labels
- [ ] TC-LOGIN-015: Token storage — setTokens is called with accessToken and refreshToken from response
- [ ] TC-LOGIN-016: AuthContext integration — setUser is called with { userId, email, name } from response

---

## SignupPage

- [ ] TC-SIGNUP-001: Happy path — fill all fields with valid data, submit → calls api.auth.signup, navigates to /verify?email=<encoded>
- [ ] TC-SIGNUP-002: Loading state — button shows "Creating account…" and is disabled
- [ ] TC-SIGNUP-003: API error (ApiRequestError) — displays the API error message
- [ ] TC-SIGNUP-004: Unknown error — displays "Something went wrong"
- [ ] TC-SIGNUP-005: Error cleared on resubmit
- [ ] TC-SIGNUP-006: Submit disabled — button disabled when email is empty
- [ ] TC-SIGNUP-007: Submit disabled — button disabled when name is empty
- [ ] TC-SIGNUP-008: Submit disabled — button disabled when password checks not all passed
- [ ] TC-SIGNUP-009: Submit disabled — button disabled when passwords don't match
- [ ] TC-SIGNUP-010: Submit enabled — button enabled only when email, name filled, all password checks pass, and passwords match
- [ ] TC-SIGNUP-011: Password mismatch message — "Passwords do not match" shown when confirm has content but doesn't match
- [ ] TC-SIGNUP-012: Password mismatch hidden — message not shown when confirm is empty
- [ ] TC-SIGNUP-013: PasswordChecklist visibility — checklist shown after touched is true (first password change)
- [ ] TC-SIGNUP-014: PasswordChecklist — all checks pass with a strong password (8+ chars, uppercase, lowercase, number, special)
- [ ] TC-SIGNUP-015: PasswordChecklist — individual checks fail for weak passwords
- [ ] TC-SIGNUP-016: Navigation link — "Sign in" links to /login
- [ ] TC-SIGNUP-017: Navigation link — "Privacy Policy" links to /privacy
- [ ] TC-SIGNUP-018: Email encoding — navigates to /verify?email= with properly URI-encoded email
- [ ] TC-SIGNUP-019: Double submit prevention — button disabled during loading
- [ ] TC-SIGNUP-020: Accessibility — all inputs have associated labels

---

## VerifyPendingPage

- [ ] TC-VERIFY-001: Happy path — page polls api.auth.status(email) every 3s; when verified, navigates to /login?verified=1&email=<encoded>
- [ ] TC-VERIFY-002: Email display — shows the email from ?email= query param
- [ ] TC-VERIFY-003: No email param — if email query param is missing, polling does not start
- [ ] TC-VERIFY-004: Resend success — clicking "Resend verification link" calls api, shows "Verification email resent."
- [ ] TC-VERIFY-005: Resend API error (ApiRequestError) — displays the API error message
- [ ] TC-VERIFY-006: Resend unknown error — displays "Failed to resend"
- [ ] TC-VERIFY-007: Resend clears previous state — clicking resend clears both resent and error
- [ ] TC-VERIFY-008: Polling error handling — if api.auth.status throws, polling continues silently
- [ ] TC-VERIFY-009: Cleanup — interval is cleared on component unmount (no memory leak)
- [ ] TC-VERIFY-010: Cleanup — interval is cleared when verification succeeds
- [ ] TC-VERIFY-011: Navigation link — "Back to sign in" links to /login
- [ ] TC-VERIFY-012: Edge case — rapid resend clicks don't cause duplicate messages

---

## ForgotPasswordPage

- [ ] TC-FORGOT-001: Happy path — enter email, submit → calls api.auth.forgotPassword, transitions to "sent" view
- [ ] TC-FORGOT-002: Sent view — shows "Check your email" heading and the submitted email
- [ ] TC-FORGOT-003: Sent view — "Enter reset code" button navigates to /reset-password?email=<encoded>
- [ ] TC-FORGOT-004: Loading state — button shows "Sending…" and is disabled
- [ ] TC-FORGOT-005: API error (ApiRequestError) — displays the API error message
- [ ] TC-FORGOT-006: Unknown error — displays "Something went wrong"
- [ ] TC-FORGOT-007: Error cleared on resubmit
- [ ] TC-FORGOT-008: HTML5 validation — email input has type="email" and required
- [ ] TC-FORGOT-009: Navigation link — "Back to sign in" links to /login (both views)
- [ ] TC-FORGOT-010: Double submit prevention — button disabled during loading
- [ ] TC-FORGOT-011: Edge case — submitting non-existent email still shows "sent" view (no account enumeration)

---

## ResetPasswordPage

- [ ] TC-RESET-001: Happy path — enter 6-digit code + valid password + confirm → calls api, navigates to /login?reset=1
- [ ] TC-RESET-002: Email from query param — reads email from ?email= search param
- [ ] TC-RESET-003: Code input auto-advance — entering a digit auto-focuses the next box
- [ ] TC-RESET-004: Code input backspace — pressing Backspace on empty box focuses previous box
- [ ] TC-RESET-005: Code input max length — each input accepts only 1 character
- [ ] TC-RESET-006: Submit disabled — button disabled when code is incomplete (<6 digits)
- [ ] TC-RESET-007: Submit disabled — button disabled when password checks not all passed
- [ ] TC-RESET-008: Submit disabled — button disabled when passwords don't match
- [ ] TC-RESET-009: Submit enabled — only when code complete, checks pass, and passwords match
- [ ] TC-RESET-010: Loading state — button shows "Resetting…" and is disabled
- [ ] TC-RESET-011: API error (ApiRequestError) — displays the API error message
- [ ] TC-RESET-012: Unknown error — displays "Something went wrong"
- [ ] TC-RESET-013: Error cleared on resubmit
- [ ] TC-RESET-014: Password mismatch message shown when confirm has content but doesn't match
- [ ] TC-RESET-015: PasswordChecklist shown when password length > 0
- [ ] TC-RESET-016: Code inputs have inputMode="numeric" for mobile keyboards
- [ ] TC-RESET-017: Code joins correctly — 6 individual digits joined into single string for API

---

## AuthContext

- [ ] TC-AUTH-001: Initial load — if no access token exists, user is null
- [ ] TC-AUTH-002: Initial load — if access token exists and valid tr_user in localStorage, user is hydrated
- [ ] TC-AUTH-003: Initial load — if tr_user is missing/invalid JSON, user is null
- [ ] TC-AUTH-004: Initial load — if tr_user JSON lacks userId or email, user is null
- [ ] TC-AUTH-005: setUser(user) — stores user in localStorage and updates state
- [ ] TC-AUTH-006: setUser(null) — removes tr_user from localStorage and sets state to null
- [ ] TC-AUTH-007: logout — calls clearTokens(), removes tr_user, sets state to null
- [ ] TC-AUTH-008: onUnauthorized — registers logout as the unauthorized callback
- [ ] TC-AUTH-009: Storage event — when another tab changes localStorage, user state re-evaluates
- [ ] TC-AUTH-010: useAuth outside provider — throws "useAuth must be used within AuthProvider"

---

## RootGate

- [ ] TC-GATE-001: No user — redirects to /login
- [ ] TC-GATE-002: User with active subscription — redirects to /dashboard
- [ ] TC-GATE-003: User without subscription — redirects to /select-plan
- [ ] TC-GATE-004: Loading state — shows "Loading…" while destination is null
- [ ] TC-GATE-005: Navigate uses replace — back button doesn't return to gate

---

## DashboardPage

- [ ] TC-DASH-001: Page renders "Your Interviews" heading on load
- [ ] TC-DASH-002: "Loading…" text displays while api.sessions.list() is pending
- [ ] TC-DASH-003: Loading text disappears once API resolves
- [ ] TC-DASH-004: Empty state message "No sessions yet." displays when API returns empty array
- [ ] TC-DASH-005: Empty state contains "Start one now →" link that navigates to /setup
- [ ] TC-DASH-006: "Start New Interview" button navigates to /setup
- [ ] TC-DASH-007: Sessions render as a list with date, problemId, timeLimit, and status
- [ ] TC-DASH-008: Session date displays formatted via toLocaleDateString()
- [ ] TC-DASH-009: Session status text is displayed with capitalize styling
- [ ] TC-DASH-010: Clicking an ACTIVE session navigates to /sessions/{id}/room
- [ ] TC-DASH-011: Clicking a non-ACTIVE session (e.g., ENDED) navigates to /sessions/{id}
- [ ] TC-DASH-012: Long problemId text is truncated (CSS truncate class)
- [ ] TC-DASH-013: Many sessions (50+) render without layout breakage
- [ ] TC-DASH-014: Session card has hover state (hover:border-accent/50)
- [ ] TC-DASH-015: API error during list fetch — loading disappears, empty state shown
- [ ] TC-DASH-016: Accessibility — session cards should be keyboard-navigable

---

## SetupPage

- [ ] TC-SETUP-001: Page renders "Start a Practice Session" heading
- [ ] TC-SETUP-002: Back link navigates to /dashboard
- [ ] TC-SETUP-003: Difficulty dropdown shows placeholder "Select difficulty…"
- [ ] TC-SETUP-004: Difficulty dropdown lists Easy, Medium, Hard options
- [ ] TC-SETUP-005: Duration dropdown shows placeholder "Select duration…"
- [ ] TC-SETUP-006: Duration dropdown lists all four time options with credit info
- [ ] TC-SETUP-007: Submit button is disabled when no difficulty selected
- [ ] TC-SETUP-008: Submit button is disabled when no duration selected
- [ ] TC-SETUP-009: Submit button becomes enabled when both difficulty and duration are selected
- [ ] TC-SETUP-010: Happy path — selecting both options and clicking "Start Session" calls api.sessions.create
- [ ] TC-SETUP-011: Happy path — successful creation navigates to /sessions/{id}/room
- [ ] TC-SETUP-012: Button text changes to "Starting…" while API call is in progress
- [ ] TC-SETUP-013: Button is disabled during loading (prevents double-submit)
- [ ] TC-SETUP-014: API error (ApiRequestError) displays error message below form
- [ ] TC-SETUP-015: Non-ApiRequestError displays generic "Failed to create session" message
- [ ] TC-SETUP-016: Error message clears when form is resubmitted
- [ ] TC-SETUP-017: Correct minutes and credits values are sent for each duration option

---

## InterviewRoomPage

### Initial Load & Connection
- [ ] TC-ROOM-001: "Connecting to voice room…" text displays while fetching token and session
- [ ] TC-ROOM-002: Error state displays error message when api.voice.token fails
- [ ] TC-ROOM-003: Error state displays error message when api.sessions.get fails
- [ ] TC-ROOM-004: Error state shows "← Back to session" button that navigates to /sessions/{id}
- [ ] TC-ROOM-005: Successful load renders LiveKitRoom with correct serverUrl and token
- [ ] TC-ROOM-006: If session has existing code, editor initializes with that code
- [ ] TC-ROOM-007: If session has existing languageId, editor initializes with that language
- [ ] TC-ROOM-008: If session has no saved code, editor defaults to "// Start coding here"
- [ ] TC-ROOM-009: ?agent= query param is passed to api.voice.token call

### Editor Pane
- [ ] TC-ROOM-010: Language selector displays all 6 languages
- [ ] TC-ROOM-011: Changing language selector updates editor language
- [ ] TC-ROOM-012: Monaco editor renders with dark theme
- [ ] TC-ROOM-013: Typing in editor updates code state
- [ ] TC-ROOM-014: Editor has word wrap enabled and minimap disabled

### Voice Pane
- [ ] TC-ROOM-015: Countdown timer displays in MM:SS format
- [ ] TC-ROOM-016: Timer counts down every second
- [ ] TC-ROOM-017: Timer turns red when less than 60 seconds remain
- [ ] TC-ROOM-018: Timer reaches 00:00 and triggers api.sessions.end + navigation to session detail
- [ ] TC-ROOM-019: Status label shows "Connecting…" in connecting state
- [ ] TC-ROOM-020: Status label shows "Listening…" when agent is listening and user is not speaking
- [ ] TC-ROOM-021: Status label shows "You're speaking…" when user IS speaking
- [ ] TC-ROOM-022: Status label shows "Thinking…" in thinking state
- [ ] TC-ROOM-023: Status label shows "Speaking…" in speaking state
- [ ] TC-ROOM-024: BarVisualizer renders when audioTrack is available
- [ ] TC-ROOM-025: "End conversation" DisconnectButton is visible

### Turn-Taking / Data Channel
- [ ] TC-ROOM-026: Typing while agent is speaking sends "interrupt" message (once per agent turn)
- [ ] TC-ROOM-027: "interrupt" message is NOT sent again on subsequent keystrokes during same turn
- [ ] TC-ROOM-028: hasInterruptedRef resets when agent stops speaking
- [ ] TC-ROOM-029: After user stops typing for VOICE_RESPONSE_DELAY_MS, "code" message is sent
- [ ] TC-ROOM-030: Rapid typing resets the debounce timer (only one "code" message after final keystroke)
- [ ] TC-ROOM-031: When user starts speaking, typing debounce is cleared
- [ ] TC-ROOM-032: When user stops speaking, "context" message is sent with current code and language

### Disconnect & State Persistence
- [ ] TC-ROOM-033: On disconnect, api.sessions.saveState is called with current code, language, and elapsed seconds
- [ ] TC-ROOM-034: Elapsed seconds calculation includes initialElapsed + time spent in this visit
- [ ] TC-ROOM-035: After saveState completes (or fails), navigates to /sessions/{id}

### Edge Cases
- [ ] TC-ROOM-036: Session with 0 elapsed seconds starts timer at full timeLimit
- [ ] TC-ROOM-037: Session with elapsed time close to timeLimit shows very little remaining time
- [ ] TC-ROOM-038: Timer does not go negative (Math.max(0, ...))
- [ ] TC-ROOM-039: Multiple rapid language changes don't cause race conditions

---

## SessionDetailPage

- [ ] TC-DETAIL-001: "Loading…" text displays while session data is being fetched
- [ ] TC-DETAIL-002: Back link to /dashboard is visible during loading
- [ ] TC-DETAIL-003: "Session Details" heading renders after data loads
- [ ] TC-DETAIL-004: Problem, Difficulty, Time Limit, Status, Phase, Created rows display correctly
- [ ] TC-DETAIL-005: Started row displays only when startedAt is present
- [ ] TC-DETAIL-006: Ended row displays only when endedAt is present
- [ ] TC-DETAIL-007: ACTIVE session — "Join Voice Room" button visible, navigates to /sessions/{id}/room
- [ ] TC-DETAIL-008: ACTIVE session — "End Session" button visible
- [ ] TC-DETAIL-009: Clicking "End Session" calls api.sessions.end with session id
- [ ] TC-DETAIL-010: "End Session" button text changes to "Ending…" while loading
- [ ] TC-DETAIL-011: Successful end updates session state (re-renders with new status)
- [ ] TC-DETAIL-012: Failed end with ApiRequestError shows error message
- [ ] TC-DETAIL-013: Failed end with generic error shows "Failed to end session"
- [ ] TC-DETAIL-014: ENDED session — "Debrief report coming soon." message displays
- [ ] TC-DETAIL-015: ENDED session — No action buttons shown
- [ ] TC-DETAIL-016: Error state — error message displays when session fetch fails
- [ ] TC-DETAIL-017: Back link "Back to dashboard" navigates to /dashboard

---

## SelectPlanPage

- [ ] TC-SPLAN-001: Page renders with "Choose your plan" heading, three plan cards, and frequency toggle defaulting to Monthly
- [ ] TC-SPLAN-002: Basic plan is pre-selected on initial load
- [ ] TC-SPLAN-003: Clicking "Select" on Free plan updates selection — button changes to "Selected"
- [ ] TC-SPLAN-004: Clicking "Select" on Premium plan updates selection
- [ ] TC-SPLAN-005: Toggling frequency from Monthly to Annual updates all displayed prices
- [ ] TC-SPLAN-006: Toggling frequency from Annual back to Monthly restores monthly prices
- [ ] TC-SPLAN-007: "Save up to $X/yr" badge displays correct max annual savings
- [ ] TC-SPLAN-008: Monthly/Annual text labels change color based on active frequency
- [ ] TC-SPLAN-009: Toggle knob animates position based on frequency
- [ ] TC-SPLAN-010: "Most Popular" badge appears only on the Basic plan card
- [ ] TC-SPLAN-011: Each plan card displays correct credits, creditsDetail, and feature list
- [ ] TC-SPLAN-012: Confirm button shows "Confirm & Continue" when Free tier is selected
- [ ] TC-SPLAN-013: Confirm button shows "Continue to Payment" when Basic or Premium is selected
- [ ] TC-SPLAN-014: Selecting Free and clicking confirm calls api.subscriptions.create with Free tier
- [ ] TC-SPLAN-015: Successful Free tier confirmation navigates to /dashboard
- [ ] TC-SPLAN-016: Free tier confirmation shows "Processing…" on button while loading
- [ ] TC-SPLAN-017: Free tier confirmation button is disabled while loading
- [ ] TC-SPLAN-018: Free tier API error (ApiRequestError) displays error message
- [ ] TC-SPLAN-019: Free tier API error (non-ApiRequestError) displays "Failed to create subscription"
- [ ] TC-SPLAN-020: Selecting Basic and clicking confirm opens PaymentModal
- [ ] TC-SPLAN-021: Selecting Premium and clicking confirm opens PaymentModal
- [ ] TC-SPLAN-022: PaymentModal receives correct tierLabel, frequencyLabel, and amountLabel
- [ ] TC-SPLAN-023: PaymentModal onClose callback hides the modal
- [ ] TC-SPLAN-024: PaymentModal onPaymentMethod calls api.subscriptions.create with paymentMethodId
- [ ] TC-SPLAN-025: Successful payment navigates to /dashboard
- [ ] TC-SPLAN-026: Free plan price displays "Free" (not "$0/mo")
- [ ] TC-SPLAN-027: Error state is cleared before each confirm attempt

---

## ChangePlanPage

- [ ] TC-CPLAN-001: Page shows "Loading…" state while fetching current subscription
- [ ] TC-CPLAN-002: After loading, page displays heading "Change Plan" and subtext
- [ ] TC-CPLAN-003: Current subscription tier is fetched via api.subscriptions.getActive() on mount
- [ ] TC-CPLAN-004: Frequency toggle initializes to the user's current billing frequency
- [ ] TC-CPLAN-005: Current plan card shows "Current" badge (top-right)
- [ ] TC-CPLAN-006: Clicking a different plan card marks it as "Selected" with accent border
- [ ] TC-CPLAN-007: Clicking the current plan card resets selection to null (deselects)
- [ ] TC-CPLAN-008: Confirm button is disabled when no change is made (same tier + same frequency)
- [ ] TC-CPLAN-009: Changing only frequency (not tier) enables the confirm button
- [ ] TC-CPLAN-010: Changing only tier (not frequency) enables the confirm button
- [ ] TC-CPLAN-011: Preview is fetched via api.subscriptions.previewChange when hasChange is true
- [ ] TC-CPLAN-012: Preview section shows "Billing Preview" with new plan name and price
- [ ] TC-CPLAN-013: Preview shows credit for unused time when preview.creditCents > 0
- [ ] TC-CPLAN-014: Preview does NOT show credit line when preview.creditCents === 0
- [ ] TC-CPLAN-015: Immediate upgrade preview shows "Due today" with amountDueCents
- [ ] TC-CPLAN-016: Deferred downgrade preview shows "Due today: $0.00" and effective date message
- [ ] TC-CPLAN-017: Effective date is formatted as "Month Day, Year"
- [ ] TC-CPLAN-018: Confirm button text shows "Confirm & Pay" when preview.immediate is true
- [ ] TC-CPLAN-019: Confirm button text shows "Confirm Change" when preview.immediate is false
- [ ] TC-CPLAN-020: Confirm button shows "Processing…" while confirming
- [ ] TC-CPLAN-021: Successful plan change navigates to /settings
- [ ] TC-CPLAN-022: API error (non-payment-method) displays error message below preview
- [ ] TC-CPLAN-023: API error containing "no payment method" opens PaymentModal in "card" mode
- [ ] TC-CPLAN-024: PaymentModal onPaymentMethod calls api.paymentMethods.add with paymentMethodId and nickname
- [ ] TC-CPLAN-025: PaymentModal onPaymentMethod calls setDefault when setAsDefault is true
- [ ] TC-CPLAN-026: After adding payment method, modal closes and handleConfirm is retried automatically
- [ ] TC-CPLAN-027: Cancel link navigates to /settings
- [ ] TC-CPLAN-028: "Back to Settings" back link navigates to /settings
- [ ] TC-CPLAN-029: Preview fetch failure sets preview to null (no preview section shown)
- [ ] TC-CPLAN-030: Preview is cleared when hasChange becomes false
- [ ] TC-CPLAN-031: Selecting Free tier from a paid tier shows deferred preview (downgrade)
- [ ] TC-CPLAN-032: Selecting Premium from Basic shows immediate preview (upgrade)
- [ ] TC-CPLAN-033: Frequency toggle between Monthly/Annual updates prices on all plan cards
- [ ] TC-CPLAN-034: When frequency changes but no tier selected, current tier card shows "Selected" badge
- [ ] TC-CPLAN-035: Confirm button disabled state has opacity-40 and cursor-not-allowed styling

---

## PlanPanel

- [ ] TC-PPANEL-001: Shows "Loading…" text while subscription data is being fetched
- [ ] TC-PPANEL-002: After loading, displays "Plan & Subscription" heading
- [ ] TC-PPANEL-003: Displays current tier name (capitalized) and billing frequency label
- [ ] TC-PPANEL-004: Shows "Active" badge with accent styling
- [ ] TC-PPANEL-005: Displays formatted price (e.g., "$29/mo" or "$290/yr")
- [ ] TC-PPANEL-006: Free tier displays price as "Free"
- [ ] TC-PPANEL-007: Shows "Next billing" date for paid tiers formatted as "Month Day, Year"
- [ ] TC-PPANEL-008: Does NOT show "Next billing" row for Free tier
- [ ] TC-PPANEL-009: "Change plan or billing cycle →" link navigates to /change-plan
- [ ] TC-PPANEL-010: Annual frequency displays "Annual billing" label
- [ ] TC-PPANEL-011: Monthly frequency displays "Monthly billing" label

---

## PaymentModal

- [ ] TC-PMOD-001: Modal does not render when open=false
- [ ] TC-PMOD-002: Modal renders overlay and centered card when open=true
- [ ] TC-PMOD-003: Clicking overlay background calls onClose
- [ ] TC-PMOD-004: Clicking modal content does NOT propagate to overlay (stopPropagation)
- [ ] TC-PMOD-005: mode="payment" shows heading "Complete Payment"
- [ ] TC-PMOD-006: mode="card" shows heading "Add Card"
- [ ] TC-PMOD-007: mode="payment" displays plan summary (tierLabel, frequencyLabel, amountLabel)
- [ ] TC-PMOD-008: mode="card" does NOT display plan summary section
- [ ] TC-PMOD-009: CardElement renders with correct styling options
- [ ] TC-PMOD-010: Nickname input accepts text and updates state
- [ ] TC-PMOD-011: "Set as default payment method" checkbox is checked by default
- [ ] TC-PMOD-012: Unchecking default checkbox updates setAsDefault to false
- [ ] TC-PMOD-013: Submit button shows "Pay {amountLabel}" in payment mode
- [ ] TC-PMOD-014: Submit button shows "Add Card" in card mode
- [ ] TC-PMOD-015: Submit button shows "Processing…" while loading
- [ ] TC-PMOD-016: Submit button is disabled when stripe is not loaded
- [ ] TC-PMOD-017: Submit button is disabled while loading
- [ ] TC-PMOD-018: Stripe createPaymentMethod error displays stripeError.message
- [ ] TC-PMOD-019: Stripe createPaymentMethod returns no paymentMethod — displays "Card error"
- [ ] TC-PMOD-020: Successful createPaymentMethod calls onPaymentMethod with id, nickname, setAsDefault
- [ ] TC-PMOD-021: onPaymentMethod callback error (Error instance) displays err.message
- [ ] TC-PMOD-022: onPaymentMethod callback error (non-Error) displays "Payment failed"
- [ ] TC-PMOD-023: Error state is cleared before each submission attempt
- [ ] TC-PMOD-024: Cancel button calls onClose
- [ ] TC-PMOD-025: "Secured by Stripe" footer text renders
- [ ] TC-PMOD-026: Loading state is reset in finally block

---

## SettingsPage

- [ ] TC-SET-001: Page renders with nav bar containing "TechRound AI" link to /dashboard and "← Back" link
- [ ] TC-SET-002: Sidebar displays all four tabs: "Plan & Subscription", "Change Password", "Payment Methods", "Account"
- [ ] TC-SET-003: Default active tab is "Plan & Subscription" (PlanPanel rendered on load)
- [ ] TC-SET-004: Clicking "Change Password" tab switches content to PasswordPanel
- [ ] TC-SET-005: Clicking "Payment Methods" tab switches content to BillingPanel
- [ ] TC-SET-006: Clicking "Account" tab switches content to AccountPanel
- [ ] TC-SET-007: Active tab has white text, bg-border, and left accent border styling
- [ ] TC-SET-008: Inactive tabs have gray-500 text and hover styles
- [ ] TC-SET-009: Only one panel is rendered at a time
- [ ] TC-SET-010: Footer component is rendered at the bottom

---

## PasswordPanel

- [ ] TC-PW-001: Renders heading "Change Password" and description text
- [ ] TC-PW-002: Renders three password inputs: current, new, confirm
- [ ] TC-PW-003: Submit button is disabled when all fields are empty
- [ ] TC-PW-004: Submit button is disabled when new password fails length check (<8 chars)
- [ ] TC-PW-005: Submit button is disabled when new password has no uppercase letter
- [ ] TC-PW-006: Submit button is disabled when new password has no lowercase letter
- [ ] TC-PW-007: Submit button is disabled when new password has no number
- [ ] TC-PW-008: Submit button is disabled when new password has no special character
- [ ] TC-PW-009: Submit button is disabled when confirm password doesn't match new password
- [ ] TC-PW-010: Submit button is disabled when new password equals current password (sameAsOld)
- [ ] TC-PW-011: "Passwords do not match" error shown when confirm has content but doesn't match
- [ ] TC-PW-012: "New password must be different from current password" shown when sameAsOld
- [ ] TC-PW-013: Submit button is enabled when all validations pass
- [ ] TC-PW-014: Clicking submit calls api.auth.changePassword with current and new password
- [ ] TC-PW-015: Button text changes to "Updating…" while loading
- [ ] TC-PW-016: On success, "Password updated successfully." message is displayed
- [ ] TC-PW-017: On success, all three fields are cleared
- [ ] TC-PW-018: On success, touched state is reset to false
- [ ] TC-PW-019: On API error (ApiRequestError), error message from API is displayed
- [ ] TC-PW-020: On unknown error, "Failed to update password" generic message is displayed
- [ ] TC-PW-021: Success message clears when user types in current password field
- [ ] TC-PW-022: Success message clears when user types in new password field
- [ ] TC-PW-023: Success message clears when user types in confirm password field
- [ ] TC-PW-024: PasswordChecklist is rendered below new password field
- [ ] TC-PW-025: Touched state becomes true on first keystroke in new password field

---

## BillingPanel

- [ ] TC-BILL-001: Renders heading "Payment Methods" and description text
- [ ] TC-BILL-002: Shows "Loading…" text while fetching cards
- [ ] TC-BILL-003: Shows "No payment methods on file." when API returns empty array
- [ ] TC-BILL-004: Renders card list with brand, last4, expiry for each card
- [ ] TC-BILL-005: Default card shows "Default" badge with green styling
- [ ] TC-BILL-006: Card with nickname displays nickname as primary text
- [ ] TC-BILL-007: Card without nickname displays "•••• {last4}" as primary text
- [ ] TC-BILL-008: Non-default cards show "Set default" button
- [ ] TC-BILL-009: Non-default cards show "Remove" button in danger color
- [ ] TC-BILL-010: Default card shows disabled "Remove" text with tooltip "Set another card as default first"
- [ ] TC-BILL-011: Clicking "Set default" calls api.paymentMethods.setDefault and refreshes list
- [ ] TC-BILL-012: Clicking "Remove" calls api.paymentMethods.remove and refreshes list
- [ ] TC-BILL-013: "+ Add New Card" button is always visible
- [ ] TC-BILL-014: Clicking "+ Add New Card" opens PaymentModal in card mode
- [ ] TC-BILL-015: PaymentModal onClose callback hides the modal
- [ ] TC-BILL-016: handleAddCard calls api.paymentMethods.add with paymentMethodId and nickname
- [ ] TC-BILL-017: handleAddCard calls setDefault when setAsDefault is true
- [ ] TC-BILL-018: handleAddCard does NOT call setDefault when setAsDefault is false
- [ ] TC-BILL-019: After adding card, modal closes and card list refreshes

---

## AccountPanel

- [ ] TC-ACCT-001: Renders heading "Account" in danger color
- [ ] TC-ACCT-002: Renders warning description about permanent deletion
- [ ] TC-ACCT-003: Initially shows "Delete Account" button (not confirming state)
- [ ] TC-ACCT-004: Clicking "Delete Account" shows confirmation buttons ("Yes, delete my account" + "Cancel")
- [ ] TC-ACCT-005: "Delete Account" button is hidden during confirmation state
- [ ] TC-ACCT-006: Clicking "Cancel" in confirmation returns to initial state
- [ ] TC-ACCT-007: Clicking "Yes, delete my account" calls api.users.deleteMe
- [ ] TC-ACCT-008: Button text changes to "Deleting…" while loading
- [ ] TC-ACCT-009: Button is disabled while loading
- [ ] TC-ACCT-010: On success, logout() is called and navigates to /login
- [ ] TC-ACCT-011: On API error (ApiRequestError), displays API error message
- [ ] TC-ACCT-012: On unknown error, displays "Failed to delete account"

---

## usePasswordChecks

- [ ] TC-HOOK-001: len check returns false for password shorter than 8 characters
- [ ] TC-HOOK-002: len check returns true for password of exactly 8 characters
- [ ] TC-HOOK-003: upper check returns false when no uppercase letter present
- [ ] TC-HOOK-004: upper check returns true when at least one uppercase letter present
- [ ] TC-HOOK-005: lower check returns false when no lowercase letter present
- [ ] TC-HOOK-006: lower check returns true when at least one lowercase letter present
- [ ] TC-HOOK-007: num check returns false when no digit present
- [ ] TC-HOOK-008: num check returns true when at least one digit present
- [ ] TC-HOOK-009: special check returns false when only alphanumeric characters
- [ ] TC-HOOK-010: special check returns true when special character present
- [ ] TC-HOOK-011: allPassed returns true only when all five checks pass
- [ ] TC-HOOK-012: allPassed returns false if any single check fails

---

## PasswordChecklist

- [ ] TC-CHKL-001: Renders all 5 check items: "8+ characters", "Uppercase (A-Z)", "Lowercase (a-z)", "Number (0-9)", "Special (!@#$)"
- [ ] TC-CHKL-002: When touched=false, all items have neutral color
- [ ] TC-CHKL-003: When touched=true and check passes, item has success color
- [ ] TC-CHKL-004: When touched=true and check fails, item has danger color

---

## ProfilePage

- [ ] TC-PROF-001: Shows "Loading…" text while fetching user data
- [ ] TC-PROF-002: Calls api.users.getMe on mount
- [ ] TC-PROF-003: After loading, displays user avatar with first letter of name (uppercase)
- [ ] TC-PROF-004: Displays user name and email in the avatar section
- [ ] TC-PROF-005: Full Name input is pre-filled with fetched name
- [ ] TC-PROF-006: Email input is pre-filled with fetched email and is disabled
- [ ] TC-PROF-007: "Save Changes" button is disabled when name hasn't changed
- [ ] TC-PROF-008: "Save Changes" button is enabled when name differs from original
- [ ] TC-PROF-009: Clicking "Save Changes" calls api.users.updateMe with trimmed name
- [ ] TC-PROF-010: Button text changes to "Saving…" while saving
- [ ] TC-PROF-011: On success, "Profile updated." message is displayed
- [ ] TC-PROF-012: On success, originalName is updated (button becomes disabled again)
- [ ] TC-PROF-013: On success, AuthContext user.name is updated via setUser
- [ ] TC-PROF-014: Success message clears when user types in name field
- [ ] TC-PROF-015: Clicking "Cancel" resets name to originalName and navigates to /dashboard
- [ ] TC-PROF-016: Avatar initial updates dynamically as name changes

---

## Nav

- [ ] TC-NAV-001: Renders "TechRound AI" brand text linking to /dashboard
- [ ] TC-NAV-002: Renders avatar circle with first letter of user's name (uppercase)
- [ ] TC-NAV-003: Falls back to first letter of email if name is null/undefined
- [ ] TC-NAV-004: Falls back to "U" if both name and email are null/undefined
- [ ] TC-NAV-005: Clicking avatar toggles dropdown open
- [ ] TC-NAV-006: Clicking avatar again closes dropdown
- [ ] TC-NAV-007: Dropdown shows "Profile", "Settings", "Logout" options
- [ ] TC-NAV-008: Clicking "Profile" navigates to /profile and closes dropdown
- [ ] TC-NAV-009: Clicking "Settings" navigates to /settings and closes dropdown
- [ ] TC-NAV-010: Clicking "Logout" calls api.auth.logout, calls logout() from AuthContext, navigates to /login
- [ ] TC-NAV-011: If api.auth.logout throws, error is swallowed and logout proceeds
- [ ] TC-NAV-012: If no refresh token exists, api.auth.logout is not called but local logout still proceeds
- [ ] TC-NAV-013: Clicking outside the dropdown closes it
- [ ] TC-NAV-014: "Logout" option has danger text color

---

## AppLayout

- [ ] TC-LAY-001: When backHref is provided, renders simple nav with back link instead of Nav component
- [ ] TC-LAY-002: When backHref is not provided, renders Nav component
- [ ] TC-LAY-003: Back link points to the provided backHref value
- [ ] TC-LAY-004: Back link displays "← {backLabel}" text
- [ ] TC-LAY-005: Back link defaults to "← Back" when backLabel is not provided
- [ ] TC-LAY-006: Brand link always points to /dashboard
- [ ] TC-LAY-007: Content area uses provided maxWidth (default "800px")
- [ ] TC-LAY-008: Footer component is rendered

---

## Dropdown

- [ ] TC-DROP-001: Renders label text above the dropdown button
- [ ] TC-DROP-002: Shows placeholder text when no value is selected
- [ ] TC-DROP-003: Shows selected option label when value matches an option
- [ ] TC-DROP-004: Clicking button toggles options list open/closed
- [ ] TC-DROP-005: Options list is hidden when closed
- [ ] TC-DROP-006: All options are rendered in the dropdown list
- [ ] TC-DROP-007: Clicking an option calls onChange with that option's value
- [ ] TC-DROP-008: Clicking an option closes the dropdown
- [ ] TC-DROP-009: Currently selected option has accent color text
- [ ] TC-DROP-010: Clicking outside the dropdown closes it
- [ ] TC-DROP-011: Cleanup removes document click event listener on unmount

---

## PasswordInput

- [ ] TC-PWIN-001: Renders input with type="password" by default
- [ ] TC-PWIN-002: Clicking "Show" button changes input type to "text"
- [ ] TC-PWIN-003: Clicking "Hide" button changes input type back to "password"
- [ ] TC-PWIN-004: Toggle button text shows "Show" when hidden, "Hide" when visible
- [ ] TC-PWIN-005: Uses provided placeholder prop (default: "Enter your password")
- [ ] TC-PWIN-006: Calls onChange with input value on every keystroke
- [ ] TC-PWIN-007: Toggle button has type="button" to prevent form submission

---

## App (Routing)

- [ ] TC-APP-001: /login renders LoginPage without auth
- [ ] TC-APP-002: /signup renders SignupPage without auth
- [ ] TC-APP-003: /verify renders VerifyPendingPage without auth
- [ ] TC-APP-004: /forgot-password renders ForgotPasswordPage without auth
- [ ] TC-APP-005: /reset-password renders ResetPasswordPage without auth
- [ ] TC-APP-006: / redirects to /login when user is not authenticated
- [ ] TC-APP-007: /dashboard redirects to /login when user is not authenticated
- [ ] TC-APP-008: /profile redirects to /login when user is not authenticated
- [ ] TC-APP-009: /settings redirects to /login when user is not authenticated
- [ ] TC-APP-010: /select-plan redirects to /login when user is not authenticated
- [ ] TC-APP-011: /change-plan redirects to /login when user is not authenticated
- [ ] TC-APP-012: /setup redirects to /login when user is not authenticated
- [ ] TC-APP-013: /sessions/:id/room redirects to /login when user is not authenticated
- [ ] TC-APP-014: /sessions/:id redirects to /login when user is not authenticated
- [ ] TC-APP-015: / renders RootGate when authenticated
- [ ] TC-APP-016: /dashboard renders DashboardPage when authenticated
- [ ] TC-APP-017: /profile renders ProfilePage when authenticated
- [ ] TC-APP-018: /settings renders SettingsPage when authenticated
- [ ] TC-APP-019: /select-plan renders SelectPlanPage when authenticated
- [ ] TC-APP-020: /change-plan renders ChangePlanPage when authenticated
- [ ] TC-APP-021: /setup renders SetupPage when authenticated
- [ ] TC-APP-022: /sessions/:id/room renders InterviewRoomPage when authenticated
- [ ] TC-APP-023: /sessions/:id renders SessionDetailPage when authenticated
- [ ] TC-APP-024: Unknown route (e.g., /nonexistent) redirects to /
- [ ] TC-APP-025: AuthProvider wraps the entire app
