/**
 * Backend Adapter
 * 
 * This is the SINGLE SOURCE OF TRUTH for backend operations.
 * It provides a unified interface that can switch between:
 * - Mock backend (in-memory, for development/testing)
 * - Supabase backend (production database)
 * 
 * CONTRACT:
 * All operations MUST match the MockEntity interface from base44Client.js:
 * - create(data): Promise<object>
 * - filter(query): Promise<array>
 * - update(id, updates): Promise<object>
 * - list(): Promise<array>
 * 
 * USAGE:
 * Components import { base44 } from './backendAdapter'
 * Then use: base44.entities.EntityName.method()
 * 
 * SWITCHING:
 * Set VITE_USE_MOCK_BACKEND=true to use mock backend
 * Set VITE_USE_MOCK_BACKEND=false (or omit) to use Supabase
 */

// Import both implementations
import { base44 as mockBackend } from './base44Client.js';
import { base44 as supabaseBackend } from './supabaseAdapter.js';

// Check environment variable
const USE_MOCK = import.meta.env.VITE_USE_MOCK_BACKEND === 'true';

// Log which backend is active
console.log(`[Backend Adapter] Using ${USE_MOCK ? 'MOCK' : 'SUPABASE'} backend`);

// Export the selected backend
// This maintains the exact same interface as base44Client.js
export const base44 = USE_MOCK ? mockBackend : supabaseBackend;

// Re-export helper functions if they exist
export const assignUserRole = (USE_MOCK ? mockBackend.assignRole : supabaseBackend.assignRole) || (async (roleId) => {
    // Fallback for mock backend - just store role in localStorage
    localStorage.setItem('userRole', roleId);
    console.log(`[Backend Adapter] Role ${roleId} assigned (fallback mode)`);
    return { success: true, role: roleId, fallback: true };
});
