/**
 * Authoritative Ngemi API v1 endpoint registry derived from the Postman collection.
 * Every call resolves its HTTP method (GET vs POST) and auth scope from here.
 */
export const NGEMI_ENDPOINTS = {
  // Auth (Sponsor)
  'auth.request_otp': { method: 'POST', auth: 'public' },
  'auth.verify_otp': { method: 'POST', auth: 'public' },
  'auth.refresh_token': { method: 'POST', auth: 'public' },
  'auth.logout': { method: 'POST', auth: 'sponsor' },

  // Schools (Public)
  'schools.search_schools': { method: 'GET', auth: 'public' },

  // Lookup (Sponsor)
  'lookup.lookup_student': { method: 'GET', auth: 'sponsor' },

  // Sponsors (Sponsor)
  'sponsors.get_me': { method: 'GET', auth: 'sponsor' },
  'sponsors.update_profile': { method: 'POST', auth: 'sponsor' },
  'sponsors.link_student': { method: 'POST', auth: 'sponsor' },
  'sponsors.list_my_students': { method: 'GET', auth: 'sponsor' },
  'sponsors.unlink_student': { method: 'POST', auth: 'sponsor' },
  'sponsors.get_notification_preferences': { method: 'GET', auth: 'sponsor' },
  'sponsors.update_notification_preferences': { method: 'POST', auth: 'sponsor' },
  'sponsors.get_student_journal': { method: 'GET', auth: 'sponsor' },
  'sponsors.request_kyc_review': { method: 'POST', auth: 'sponsor' },

  // Payments (Sponsor)
  'payments.get_payment_quote': { method: 'POST', auth: 'sponsor' },
  'payments.initiate_payment': { method: 'POST', auth: 'sponsor' },
  'payments.get_payment_status': { method: 'GET', auth: 'sponsor' },
  'payments.list_payments': { method: 'GET', auth: 'sponsor' },

  // Receipts (Sponsor)
  'receipts.list_receipts': { method: 'GET', auth: 'sponsor' },
  'receipts.download_receipt': { method: 'GET', auth: 'sponsor' },

  // Admin: Auth
  'admin_auth.login': { method: 'POST', auth: 'public' },
  'admin_auth.verify_login': { method: 'POST', auth: 'public' },
  'admin_auth.refresh_token': { method: 'POST', auth: 'public' },
  'admin_auth.get_me': { method: 'GET', auth: 'admin' },
  'admin_auth.get_notification_preferences': { method: 'GET', auth: 'admin' },
  'admin_auth.update_notification_preferences': { method: 'POST', auth: 'admin' },
  'admin_auth.logout': { method: 'POST', auth: 'admin' },

  // Admin: Schools
  'admin_schools.create_school': { method: 'POST', auth: 'admin' },
  'admin_schools.list_schools': { method: 'GET', auth: 'admin' },
  'admin_schools.get_school': { method: 'GET', auth: 'admin' },
  'admin_schools.update_school': { method: 'POST', auth: 'admin' },
  'admin_schools.set_verification_status': { method: 'POST', auth: 'admin' },
  'admin_schools.add_settlement_account': { method: 'POST', auth: 'admin' },
  'admin_schools.update_settlement_account': { method: 'POST', auth: 'admin' },
  'admin_schools.verify_settlement_account': { method: 'POST', auth: 'admin' },
  'admin_schools.add_administrator': { method: 'POST', auth: 'admin' },
  'admin_schools.update_administrator': { method: 'POST', auth: 'admin' },
  'admin_schools.set_settlement_account_disabled': { method: 'POST', auth: 'admin' },

  // Admin: Students
  'admin_students.add_student': { method: 'POST', auth: 'admin' },
  'admin_students.upload_students': { method: 'POST', auth: 'admin' },
  'admin_students.list_students': { method: 'GET', auth: 'admin' },
  'admin_students.get_student': { method: 'GET', auth: 'admin' },
  'admin_students.update_student': { method: 'POST', auth: 'admin' },
  'admin_students.set_student_status': { method: 'POST', auth: 'admin' },
  'admin_students.transfer_student': { method: 'POST', auth: 'admin' },

  // Admin: Fees
  'admin_fees.add_academic_year': { method: 'POST', auth: 'admin' },
  'admin_fees.list_academic_years': { method: 'GET', auth: 'admin' },
  'admin_fees.add_term': { method: 'POST', auth: 'admin' },
  'admin_fees.list_terms': { method: 'GET', auth: 'admin' },
  'admin_fees.add_fee_structure': { method: 'POST', auth: 'admin' },
  'admin_fees.list_fee_structures': { method: 'GET', auth: 'admin' },
  'admin_fees.open_term': { method: 'POST', auth: 'admin' },
  'admin_fees.list_balances': { method: 'GET', auth: 'admin' },
  'admin_fees.get_student_journal': { method: 'GET', auth: 'admin' },
  'admin_fees.adjust_balance': { method: 'POST', auth: 'admin' },
  'admin_fees.apply_credit': { method: 'POST', auth: 'admin' },

  // Admin: Sponsors
  'admin_sponsors.list_sponsors': { method: 'GET', auth: 'admin' },
  'admin_sponsors.get_sponsor': { method: 'GET', auth: 'admin' },
  'admin_sponsors.set_kyc_status': { method: 'POST', auth: 'admin' },
  'admin_sponsors.set_sponsor_disabled': { method: 'POST', auth: 'admin' },

  // Admin: Payments
  'admin_payments.list_payments': { method: 'GET', auth: 'admin' },
  'admin_payments.get_payment': { method: 'GET', auth: 'admin' },
  'admin_payments.school_reconciliation': { method: 'GET', auth: 'admin' },
  'admin_payments.approve_refund': { method: 'POST', auth: 'admin' },
  'admin_payments.mark_refund_paid': { method: 'POST', auth: 'admin' },
  'admin_payments.reverse_payment': { method: 'POST', auth: 'admin' },

  // Admin: Settlement
  'admin_settlement.create_batch': { method: 'POST', auth: 'admin' },
  'admin_settlement.list_batches': { method: 'GET', auth: 'admin' },
  'admin_settlement.get_batch': { method: 'GET', auth: 'admin' },
  'admin_settlement.approve_batch': { method: 'POST', auth: 'admin' },
  'admin_settlement.export_bank_file': { method: 'POST', auth: 'admin' },
  'admin_settlement.list_settlements': { method: 'GET', auth: 'admin' },
  'admin_settlement.get_settlement': { method: 'GET', auth: 'admin' },
  'admin_settlement.cancel_batch': { method: 'POST', auth: 'admin' },
  'admin_settlement.cancel_settlement': { method: 'POST', auth: 'admin' },
  'admin_settlement.mark_settlement_failed': { method: 'POST', auth: 'admin' },
  'admin_settlement.mark_settlement_paid': { method: 'POST', auth: 'admin' },
  'admin_settlement.retry_settlement': { method: 'POST', auth: 'admin' },

  // Admin: Reconciliation
  'admin_reconciliation.run_reconciliation': { method: 'POST', auth: 'admin' },
  'admin_reconciliation.list_exceptions': { method: 'GET', auth: 'admin' },
  'admin_reconciliation.get_exception': { method: 'GET', auth: 'admin' },
  'admin_reconciliation.assign_exception': { method: 'POST', auth: 'admin' },
  'admin_reconciliation.dismiss_exception': { method: 'POST', auth: 'admin' },
  'admin_reconciliation.rebuild_totals': { method: 'POST', auth: 'admin' },
  'admin_reconciliation.reopen_exception': { method: 'POST', auth: 'admin' },
  'admin_reconciliation.resolve_exception': { method: 'POST', auth: 'admin' },

  // Admin: Pricing
  'admin_pricing.add_pricing_rule': { method: 'POST', auth: 'admin' },
  'admin_pricing.list_pricing_rules': { method: 'GET', auth: 'admin' },
  'admin_pricing.update_pricing_rule': { method: 'POST', auth: 'admin' },
}
