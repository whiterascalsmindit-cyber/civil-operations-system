/**
 * Stock Ledger and Non-Negative Inventory Engine
 * 
 * Rules:
 * - Closing stock = Opening + Receipts + TransfersIn - Consumption - TransfersOut - Wastage.
 * - Negative stock is prevented by default: consumption exceeding stock throws an error.
 * - Every stock alteration generates an immutable StockLedgerEntry.
 */

import { Material, StockLedgerEntry } from '../types';

export class InsufficientStockError extends Error {
  constructor(materialName: string, requested: number, available: number, uom: string) {
    super(
      `Insufficient stock for "${materialName}": Requested ${requested} ${uom}, but only ${available} ${uom} available on site.`
    );
    this.name = 'InsufficientStockError';
  }
}

export function validateConsumption(material: Material, quantityToConsume: number): void {
  if (quantityToConsume <= 0) {
    throw new Error('Consumption quantity must be greater than zero.');
  }

  if (material.currentStock < quantityToConsume) {
    throw new InsufficientStockError(
      material.name,
      quantityToConsume,
      material.currentStock,
      material.uom
    );
  }
}

export function applyStockReceipt(
  material: Material,
  quantityReceived: number,
  unitPricePaise: number,
  receiptId: string,
  userName: string,
  date: string = new Date().toISOString().split('T')[0]
): { updatedMaterial: Material; ledgerEntry: StockLedgerEntry } {
  if (quantityReceived <= 0) {
    throw new Error('Receipt quantity must be greater than zero.');
  }

  const newStock = Math.round((material.currentStock + quantityReceived) * 100) / 100;
  
  // Weighted average purchase price calculation
  const currentTotalValue = material.currentStock * material.avgUnitPricePaise;
  const newReceiptValue = quantityReceived * unitPricePaise;
  const newAvgPrice = newStock > 0 ? Math.round((currentTotalValue + newReceiptValue) / newStock) : unitPricePaise;

  const updatedMaterial: Material = {
    ...material,
    currentStock: newStock,
    avgUnitPricePaise: newAvgPrice,
  };

  const ledgerEntry: StockLedgerEntry = {
    id: `LEDGER-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    projectId: material.projectId,
    materialId: material.id,
    materialName: material.name,
    transactionDate: date,
    transactionType: 'receipt',
    quantity: quantityReceived,
    balanceAfter: newStock,
    unitPricePaise,
    referenceId: receiptId,
    notes: `Received ${quantityReceived} ${material.uom}`,
    recordedBy: userName,
    createdAt: new Date().toISOString(),
  };

  return { updatedMaterial, ledgerEntry };
}

export function applyStockConsumption(
  material: Material,
  quantityConsumed: number,
  workPackageName: string,
  userName: string,
  date: string = new Date().toISOString().split('T')[0]
): { updatedMaterial: Material; ledgerEntry: StockLedgerEntry } {
  validateConsumption(material, quantityConsumed);

  const newStock = Math.round((material.currentStock - quantityConsumed) * 100) / 100;

  const updatedMaterial: Material = {
    ...material,
    currentStock: newStock,
  };

  const ledgerEntry: StockLedgerEntry = {
    id: `LEDGER-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    projectId: material.projectId,
    materialId: material.id,
    materialName: material.name,
    transactionDate: date,
    transactionType: 'consumption',
    quantity: -quantityConsumed,
    balanceAfter: newStock,
    unitPricePaise: material.avgUnitPricePaise,
    notes: `Consumed for ${workPackageName}`,
    recordedBy: userName,
    createdAt: new Date().toISOString(),
  };

  return { updatedMaterial, ledgerEntry };
}
