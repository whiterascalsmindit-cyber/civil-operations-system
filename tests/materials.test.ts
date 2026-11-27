import { describe, it, expect, beforeEach } from 'vitest';
import { store } from '../src/lib/store';
import { InsufficientStockError } from '../src/lib/stock';

describe('Material Management & Stock Ledger Engine', () => {
  beforeEach(() => {
    store.resetToDefaults();
  });

  it('1. Reconciles exact 100 - 35 = 65 Cement Stock Test', () => {
    /**
     * Test requirement:
     * Opening stock = 0
     * Receive 100 cement bags
     * Consume 35 bags
     * Remaining stock = 65 bags
     * Ledger reconciliation
     */
    const result = store.runExactCementStockTest();

    expect(result.openingStock).toBe(0);
    expect(result.receivedQty).toBe(100);
    expect(result.consumedQty).toBe(35);
    expect(result.closingStock).toBe(65);

    const cement = store.materials.find((m) => m.name.includes('Cement'));
    expect(cement?.currentStock).toBe(65);

    // Verify stock ledger entries
    const ledger = store.stockLedger.filter((l) => l.materialId === cement?.id);
    expect(ledger.length).toBe(2);

    const receiptEntry = ledger.find((l) => l.transactionType === 'receipt');
    const consumptionEntry = ledger.find((l) => l.transactionType === 'consumption');

    expect(receiptEntry?.quantity).toBe(100);
    expect(receiptEntry?.balanceAfter).toBe(100);

    expect(consumptionEntry?.quantity).toBe(-35);
    expect(consumptionEntry?.balanceAfter).toBe(65);
  });

  it('2. Strictly prevents negative stock when consumption exceeds available stock', () => {
    const cement = store.materials.find((m) => m.name.includes('Cement'))!;
    cement.currentStock = 10; // Only 10 bags on site

    expect(() => {
      store.recordMaterialConsumption({
        projectId: cement.projectId,
        materialId: cement.id,
        materialName: cement.name,
        quantity: 25, // Requesting 25 bags when only 10 available!
        uom: cement.uom,
        consumptionDate: '2026-11-27',
        recordedBy: 'Supervisor',
      });
    }).toThrowError(InsufficientStockError);

    // Stock remains unchanged at 10
    expect(cement.currentStock).toBe(10);
  });

  it('3. Rejects invalid zero or negative consumption quantities', () => {
    const cement = store.materials.find((m) => m.name.includes('Cement'))!;

    expect(() => {
      store.recordMaterialConsumption({
        projectId: cement.projectId,
        materialId: cement.id,
        materialName: cement.name,
        quantity: -5,
        uom: cement.uom,
        consumptionDate: '2026-11-27',
        recordedBy: 'Supervisor',
      });
    }).toThrow('Consumption quantity must be greater than zero.');
  });
});
