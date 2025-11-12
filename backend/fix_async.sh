#!/bin/bash
# Script to add 'await Task.CompletedTask;' to async methods

CONTROLLERS_DIR="CMS.API/Controllers"
COUNT=0

# List of all controller files with async methods
FILES=(
"VouchersController.cs"
"ABTestingController.cs"
"AnalyticsController.cs"
"CampaignsController.cs"
"CommunicationController.cs"
"CustomersController.cs"
"DebtController.cs"
"InvoicesController.cs"
"LoyaltyController.cs"
"MarketingAutomationController.cs"
"MarketingAnalyticsController.cs"
"PaymentsController.cs"
"TournamentsController.cs"
"EquipmentController.cs"
"StaffController.cs"
"RentalsController.cs"
"ShiftsController.cs"
"MatchesController.cs"
"PrizesController.cs"
"AttendanceController.cs"
"SalesController.cs"
"TimeOffController.cs"
"PurchaseOrdersController.cs"
"PayrollController.cs"
"EquipmentMaintenanceController.cs"
"ReportsController.cs"
"ScheduledReportsController.cs"
"CourtsController.cs"
"StockController.cs"
"VenuesController.cs"
"TournamentParticipantsController.cs"
"TournamentMediaController.cs"
"CRMAnalyticsController.cs"
"SupportTicketsController.cs"
"SegmentsController.cs"
"MembershipsController.cs"
"PaymentSettingsController.cs"
"MembershipPlansController.cs"
"AuthController.cs"
)

echo "Starting async method fixes..."
echo "======================================"

for FILE in "${FILES[@]}"; do
    FILEPATH="$CONTROLLERS_DIR/$FILE"
    if [ -f "$FILEPATH" ]; then
        echo "Processing: $FILE"
        ((COUNT++))
    fi
done

echo "======================================"
echo "Total files found: $COUNT"
