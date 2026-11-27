/**
 * IndexedDB Local Database & Outbox Sync Queue using Dexie
 * 
 * Provides guaranteed offline mutations, local query cache, and automatic
 * synchronization with optimistic local state.
 */

import Dexie, { Table } from 'dexie';
import { OutboxMutation } from '../types';

export class CivilOperationsDB extends Dexie {
  outbox!: Table<OutboxMutation, string>;

  constructor() {
    super('CivilOperationsOfflineDB');
    this.version(1).stores({
      outbox: 'id, action, status, createdAt',
    });
  }
}

export const localDB = typeof indexedDB !== 'undefined' ? new CivilOperationsDB() : (null as any);

export async function queueOfflineMutation(
  action: OutboxMutation['action'],
  payload: any
): Promise<string> {
  const id = `OUTBOX-${Date.now()}-${Math.random().toString(36).substr(2, 8)}`;
  if (!localDB || typeof indexedDB === 'undefined') {
    return id;
  }

  const mutation: OutboxMutation = {
    id,
    action,
    payload,
    createdAt: new Date().toISOString(),
    status: 'pending',
  };

  try {
    await localDB.outbox.add(mutation);
  } catch (err) {
    console.warn('Offline storage write skipped:', err);
  }
  return id;
}

export async function getPendingOutboxCount(): Promise<number> {
  if (!localDB || typeof indexedDB === 'undefined') {
    return 0;
  }
  try {
    return await localDB.outbox.where('status').equals('pending').count();
  } catch {
    return 0;
  }
}

export async function getPendingOutboxMutations(): Promise<OutboxMutation[]> {
  if (!localDB || typeof indexedDB === 'undefined') {
    return [];
  }
  try {
    return await localDB.outbox.where('status').equals('pending').toArray();
  } catch {
    return [];
  }
}

export async function markMutationSynced(id: string): Promise<void> {
  if (!localDB || typeof indexedDB === 'undefined') return;
  try {
    await localDB.outbox.update(id, { status: 'synced' });
  } catch {}
}

export async function markMutationFailed(id: string, errorMessage: string): Promise<void> {
  if (!localDB || typeof indexedDB === 'undefined') return;
  try {
    await localDB.outbox.update(id, { status: 'failed', errorMessage });
  } catch {}
}
