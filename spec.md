# PPE Request Manager

## Purpose
KJI Construction workers often need to replace their PPE, such as hard hats, safety glasses, gloves, vests, and hearing protection. The PPE Request Manager lets KJI employees submit and track replacement requests while KJI Project Managers review, approve, fulfill, report on requests, and monitor stock.

## Users

### Worker
* Signs in with an employee account created by a KJI Project Manager.
* Submits PPE replacement requests.
* Uploads a photo of current PPE and explains its condition.
* Records if replacement PPE was taken from current stock.
* Tracks request status and history.
* Receives a request confirmation and email notification.

### Project Manager
* Signs in through the separate Project Manager / Admin option.
* Creates employee accounts, setting their initial password and sharing it privately.
* Reviews KJI request activity, manages inventory, and reviews restocking recommendations.
* Receives request email notifications.

## KJI Access
* The public welcome page offers Employee sign in and Project Manager / Admin sign in.
* There is no public signup, company setup, role picker, or company code in employee login.
* A Project Manager creates employee accounts with their name, email, PPE size, and initial password using the authenticated server-side account-creation function.
* Employee accounts are active immediately without email verification.
* Employee sign-in requires a Worker membership in the single KJI Construction company; Project Manager sign-in requires a Project Manager membership.
* A signed-in session and login type are saved for the current browser tab, refreshed before expiry, and restored on page reload.

## Inputs

### Worker Request Information
* Employee Name
* Employee account email (taken from the signed-in account; shown in the personal profile)
* Photo of Current PPE
* Explanation of PPE Condition
* PPE Type
* Quantity Needed
* Reason for Request
* Personal Measurements / Sizing
* Urgency Level
* Task Being Performed When PPE Was Damaged or Worn
* Indication if PPE was taken from current stock

### Inventory Information
* Current Stock Quantity
* Restock Quantity
* Date PPE Issued
* Minimum Stock Threshold
* Stock Location (Optional)

### Demand Forecast Information
* Historical PPE Requests
* Historical PPE Issuance Records
* Average Daily PPE Usage
* Forecast Period
* Planning Lead Time (Days)
* Safety Stock Quantity

## Rules

### Request Rules
* All questions must be answered before submission.
* Every request receives a unique Request ID.
* All new requests begin with a status of Pending.
* Project Managers can approve or deny requests.
* Approved requests may be fulfilled from current stock or approved for ordering.
* Fulfilled requests can be marked as Completed.

### Inventory Rules
* Stock levels cannot go below zero.
* PPE issued from inventory automatically reduces stock quantity.
* Low-stock alerts are generated when inventory reaches the minimum threshold.
* Requests for unavailable PPE are added to order recommendations.
* Incoming PPE deliveries increase inventory quantities.

  ### Demand Forecast and Restocking Rules

#### Request Frequency Rules
* The system tracks how frequently each PPE type is requested.
* Request statistics are calculated using historical request records.
* Denied and pending requests are not counted as actual PPE usage.

#### PPE Usage Statistics
* Actual PPE usage is calculated using completed inventory issuance transactions.
* The system displays daily, weekly, and monthly PPE usage statistics.
* The system identifies the most frequently requested and issued PPE types.

#### Demand Forecast Rules
* The system calculates average daily PPE usage using historical issuance records.
* The system estimates how many days the current inventory will last.
* Forecast calculations use current stock and historical usage data.
* The system allows the Project Manager to configure the planning lead time and safety stock quantity.

#### Restocking Recommendation Rules
* The system generates a restocking alert when projected inventory is insufficient for the configured planning period.
* The system recommends a restocking quantity based on forecast demand, planning lead time, safety stock, and current inventory.
* Restocking recommendations are advisory only.
* The Project Manager or authorized manager makes the final purchasing decision.
* The system does not automatically purchase PPE.

## Request Status Workflow
* Pending
  * Approved
    * Stock Available?
      * Yes: Fulfilled From Stock -> Completed
      * No: Approved For Order -> Awaiting Delivery -> Completed

## Outputs

### Worker Outputs
* Request Confirmation
* Request Status
* Request History
* Automatic request notification to the worker and KJI Project Managers

### Project Manager Outputs
* Open Requests List
* Full submitted request details, employee email, attached photo, and status history in the app
* Approval Reports
* Low Stock Alerts
* Current Stock Reports
* PPE Usage Reports
* Monthly Order Reports
* Low Inventory Reports
* Most Requested PPE Types
* PPE Issue History
* PPE Demand Forecast Reports
* Average Daily PPE Usage Statistics
* Estimated Days Until Stock Runs Out
* Restocking Recommendations
* Projected Inventory Requirements
* Upcoming Restocking Alerts for the Project Manager

## Screens

### Home Screen
* Provides a KJI overview dashboard for Project Managers containing:
  * Total Requests
  * Pending Requests
  * Approved Requests
  * Denied Requests
  * Current Inventory Levels
  * Low Stock Notifications

### Submit Request Screen
* Workers enter:
  * Employee Name
  * Employee email from their signed-in account
  * PPE Type
  * Quantity Needed
  * Photo Upload
  * Condition Description
  * Size Information
  * Task Being Performed
  * Reason for Request
  * Urgency Level
* Features:
  * Displays validation messages for invalid or missing information
  * Displays uploaded image preview before submission

### Request Tracking Screen
* Displays:
  * Request ID
  * Submission Date
  * PPE Type
  * Quantity Requested
  * Current Status
  * Approval History

### Approval Screen
* Project Managers can:
  * Review Requests
  * Open the complete submitted form, attached photo, and status history
  * Approve Requests
  * Deny Requests
  * Check Available Inventory
  * Fulfill Requests from Stock
  * Send Requests to Order Queue

### Inventory Screen
* Displays:
  * PPE Item Type
  * Current Quantity
  * Minimum Threshold
  * Stock Status
  * Last Restock Date
* Functions:
  * Add Inventory
  * Update Inventory
  * Record Incoming Shipments

### Reports Screen
* Displays:
  * Open Requests
  * Approval Statistics
  * Fulfillment Statistics
  * PPE Usage Trends
  * Inventory Levels
  * Most Requested PPE Types
  * Monthly Fulfillment Rates
  * Average Daily PPE Usage
  * Historical PPE Request Frequency
  * Estimated Days Until Stock Runs Out
  * Forecasted PPE Demand
  * Recommended Restocking Quantities
  * Expected Restocking Dates
  * Project Manager Restocking Alerts

## Platform and Structure
* Platform: Web Application published over HTTPS using GitHub Pages
* Public app URL: https://isaiahgx46.github.io/ppe_request_manager/
* Files:
  * index.html
  * style.css
  * script.js
  * AGENTS.md
  * spec.md

## Database Structure

### Requests Table
* RequestID
* EmployeeName
* PPEType
* Quantity
* Size
* Reason
* Urgency
* TaskPerformed
* Photo
* Status
* SubmitDate
* ApprovalDate

### Inventory Table
* ItemID
* PPEType
* CurrentStock
* MinThreshold
* LastRestockDate
* StockLocation
* PlanningLeadTimeDays
* SafetyStockQuantity

### Stock Transactions Table
* TransactionID
* PPEType
* Quantity
* Action
* Date
* Employee

### PPE Demand Forecast Table
* ForecastID
* PPEType
* AverageDailyUsage
* CurrentStock
* EstimatedDaysRemaining
* ForecastPeriod
* PlanningLeadTimeDays
* SafetyStockQuantity
* RecommendedRestockQuantity
* ForecastDate

## Out of Scope
* Payroll Management
* Vendor Management
* Purchasing Contracts
* Equipment Tracking
* Employee Management
* Note: Inventory tracking is included; actual purchasing and vendor management are not.

## Validation Plan

### Test 1: Submit Complete Request
* Expected Result: Request saves successfully and receives a unique ID.

### Test 2: Leave Required Field Blank
* Expected Result: Validation error is displayed and submission is prevented.

### Test 3: Approve Request
* Expected Result: Request status changes from Pending to Approved.

### Test 4: Deny Request
* Expected Result: Request status changes from Pending to Denied.

### Test 5: Complete Request
* Expected Result: Request status changes to Completed.

### Test 6: Submit Multiple Requests
* Expected Result: Each request receives a unique ID.

### Test 7: Fulfill Request From Stock
* Expected Result: Inventory quantity decreases and request is marked Fulfilled.

### Test 8: Restock Inventory
* Expected Result: Inventory quantity increases accordingly.

### Test 9: Low Stock Alert
* Expected Result: System generates an alert when stock falls below the minimum threshold.

### Test 10: Calculate Average Daily PPE Usage
* Expected Result: System calculates average daily PPE usage using historical inventory issuance records.

### Test 11: Estimate Inventory Depletion
* Expected Result: System estimates how many days the current PPE inventory will last based on average daily usage.

### Test 12: Generate PPE Demand Forecast
* Expected Result: System calculates projected PPE demand using historical usage, forecast period, and planning lead time.

### Test 13: Generate Restocking Recommendations
* Expected Result: System recommends the quantity of PPE to restock based on projected demand, current inventory, and safety stock.

### Test 14: Project Manager Restocking Alert
* Expected Result: System notifies the Project Manager when projected inventory may run out before replacement stock can arrive.

### Test 15: Manager Dashboard
* Expected Result: A KJI Project Manager sees request totals, inventory levels, and alerts for items at or below their minimum threshold. An employee cannot access management screens.

### Test 16: KJI Employee Account Creation
* Expected Result: Only a signed-in KJI Project Manager can create an employee account. The account is active without email verification, receives Worker access, and uses the initial password set by the Project Manager.

### Test 17: Employee Account Creation Errors
* Expected Result: Invalid employee details, mismatched passwords, duplicate email addresses, and unauthorized account-creation attempts produce clear errors without leaving a partial employee account.

### Test 18: Employee and Project Manager Sign-In
* Expected Result: Employee sign-in accepts Worker memberships only; Project Manager sign-in accepts Project Manager memberships only. No company code or role picker is shown.

### Test 19: Public Web Hosting
* Expected Result: The GitHub Pages workflow publishes the KJI welcome page at the public HTTPS app URL. Sign-in and shared data require valid Supabase configuration.

### Test 20: Session Restore and Refresh
* Expected Result: Reloading the page in the same browser tab restores the KJI workspace and selected login type, refreshing the session when it is near expiry. An invalid or revoked session prompts the user to sign in again.

### Test 21: Calendar-Period Usage Reports
* Expected Result: Daily, weekly, and monthly usage totals include issued stock from the current calendar day, week, and month respectively, matching the report labels.

## Team Split Responsibilities

### Isaiah Garcia
* Worker submission interface
* Form validation
* File upload functionality
* Request confirmation screen
* Input error handling

### Kaylen Turley
* Request tracking system
* Approval and denial functionality
* Request status workflow

### Jose Pinillos
* Reports and analytics
* Inventory management features
* Testing and validation
* Current stock tracking and reporting
* PPE demand forecasting and restocking recommendations
* PPE usage statistics and forecast validation
