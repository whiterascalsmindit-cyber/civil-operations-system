import { describe, it, expect, beforeEach } from 'vitest';
import { formatINR, rupeesToPaise, paiseToRupees } from '../src/lib/currency';
import { store } from '../src/lib/store';

describe('Financial Engine & Ledger Integrity', () => {
  beforeEach(() => {
    store.resetToDefaults();
  });

  it('1. Formats Indian Rupees with exact Indian numbering system without floating point issues', () => {
    expect(formatINR(80000)).toBe('₹ 800');
    expect(formatINR(15000000)).toBe('₹ 1,50,000'); // 1.5 Lakh
    expect(formatINR(1000000000)).toBe('₹ 1,00,00,000'); // 1 Crore
    expect(formatINR(4500000000)).toBe('₹ 4,50,00,000'); // 4.5 Crore
    expect(formatINR(85050, true)).toBe('₹ 850.50');
  });

  it('2. Converts rupees to paise and vice versa safely', () => {
    expect(rupeesToPaise('₹ 1,50,000')).toBe(15000000);
    expect(rupeesToPaise(850.50)).toBe(85050);
    expect(paiseToRupees(85050)).toBe(850.50);
  });

  it('3. Updates expense payment status when a disbursement is recorded', () => {
    const exp = store.recordExpense({
      projectId: 'prj-blr-01',
      category: 'Equipment Rental',
      supplierName: 'Crane Services Ltd',
      description: 'Tower crane rental',
      amountPaise: 5000000, // ₹ 50,000
      expenseDate: '2026-11-27',
      paymentStatus: 'unpaid',
      recordedBy: 'Site Engineer',
    });

    expect(exp.paymentStatus).toBe('unpaid');
    expect(exp.paidAmountPaise).toBe(0);

    // Make part payment of ₹ 20,000
    store.recordPayment({
      projectId: 'prj-blr-01',
      expenseId: exp.id,
      supplierName: 'Crane Services Ltd',
      amountPaise: 2000000,
      paymentMode: 'bank_transfer',
      paymentDate: '2026-11-27',
      disbursedBy: 'Accountant',
    });

    const updatedExp = store.expenses.find((e) => e.id === exp.id)!;
    expect(updatedExp.paidAmountPaise).toBe(2000000);
    expect(updatedExp.paymentStatus).toBe('partially_paid');

    // Make remaining payment of ₹ 30,000
    store.recordPayment({
      projectId: 'prj-blr-01',
      expenseId: exp.id,
      supplierName: 'Crane Services Ltd',
      amountPaise: 3000000,
      paymentMode: 'bank_transfer',
      paymentDate: '2026-11-27',
      disbursedBy: 'Accountant',
    });

    expect(updatedExp.paidAmountPaise).toBe(5000000);
    expect(updatedExp.paymentStatus).toBe('paid');
  });
});
