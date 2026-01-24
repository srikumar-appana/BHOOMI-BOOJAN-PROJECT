import { supabase } from './supabaseConfig.js';

// Check for fallback mode
const USE_FALLBACK = import.meta.env.VITE_USE_FALLBACK_DATA === 'true';

// In-memory cache for metadata not stored in backend
const clientCache = {
    donations: new Map() // Store quantity, address, etc.
};

/**
 * FIELD MAPPING DEFINITIONS
 * 
 * These constants define explicit mappings between frontend mock data structures
 * and Supabase table schemas. All responses are normalized to hide Supabase
 * internal fields unless the UI already expects them.
 * 
 * I18N RULES:
 * - Language is 100% frontend-only (stored in localStorage, never in Supabase)
 * - All Supabase data must be language-agnostic
 * - Translation keys are never modified
 * - Backend returns only language-agnostic data
 */

// AppUser (Mock) → profiles (Supabase)
const APP_USER_FIELD_MAP = {
    // Frontend → Supabase (for writes)
    frontendToSupabase: {
        'id': 'id',                    // UUID from auth.users
        'name': 'display_name',         // User's display name
        'mobile': 'phone_number',       // Phone number (with country code)
        // 'language' - 100% frontend-only (localStorage), NEVER stored in Supabase
        // 'role' - stored in user_roles table (not in profiles)
    },
    // Supabase → Frontend (for reads)
    supabaseToFrontend: {
        'id': 'id',
        'display_name': 'name',
        'phone_number': 'mobile',
        // Exclude: created_at, updated_at (Supabase internal fields)
    }
};

// Donation (Mock) → food_entries (Supabase)
const DONATION_FIELD_MAP = {
    // Frontend → Supabase (for writes)
    frontendToSupabase: {
        'food_name': 'description',           // Food item name/description
        'food_type': 'food_type',             // Mapped via _mapFoodType()
        'status': 'status',                    // Mapped: 'available' → 'available', 'claimed' → 'assigned'
        // 'donor_id' - set from auth.uid() (not from frontend)
        // 'prepared_at' - set to current time
        // 'storage_condition' - set to 'room_temperature'
        // Fields NOT in Supabase (cached client-side):
        //   - donor_name, donor_mobile, quantity, quantity_unit, address, latitude, longitude
        //   - quality_rating, destination_type, destination_name, volunteer_id, receiver_id
    },
    // Supabase → Frontend (for reads)
    supabaseToFrontend: {
        'id': 'id',
        'description': 'food_name',
        'food_type': 'food_type',             // Unmapped via _unmapFoodType()
        'status': 'status',                    // Unmapped: 'assigned' → 'claimed'
        'created_at': 'created_at',            // UI expects this
        // Exclude: donor_id, prepared_at, storage_condition, updated_at (Supabase internal)
    }
};

/**
 * Supabase Entity Adapter
 * Maps frontend entities to backend schema (profiles, roles, user_roles, food_entries)
 * Maintains exact interface compatibility with base44Client.js MockEntity
 * 
 * RULES:
 * - Never leak Supabase internal fields to UI unless UI already expects them
 * - All responses are normalized to match mock data structure
 * - Field mappings are explicit and documented above
 */
class SupabaseEntity {
    constructor(name, config = {}) {
        this.name = name;
        this.config = config;
    }

    /**
     * Normalize Supabase response to frontend format
     * Removes internal fields and maps field names
     */
    _normalizeResponse(data, fieldMap) {
        if (!data) return null;
        if (Array.isArray(data)) {
            return data.map(item => this._normalizeResponse(item, fieldMap));
        }

        const normalized = {};
        for (const [supabaseField, frontendField] of Object.entries(fieldMap.supabaseToFrontend)) {
            if (data[supabaseField] !== undefined) {
                normalized[frontendField] = data[supabaseField];
            }
        }
        return normalized;
    }

    /**
     * Map frontend data to Supabase format
     */
    _mapToSupabase(data, fieldMap) {
        const mapped = {};
        for (const [frontendField, supabaseField] of Object.entries(fieldMap.frontendToSupabase)) {
            if (data[frontendField] !== undefined) {
                mapped[supabaseField] = data[frontendField];
            }
        }
        return mapped;
    }

    async create(data) {
        console.log(`[Supabase Adapter] Creating ${this.name}:`, data);

        try {
            // Handle special entities
            if (this.name === 'OTP') {
                // OTP is handled via Supabase Auth, not database
                return { id: 'otp-pending', ...data };
            }

            if (this.name === 'AppUser') {
                // Create or update user profile
                // RLS: Policies must allow users to insert/update their own profile
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) throw new Error('No authenticated user - RLS requires authentication');

                // Map frontend fields to Supabase fields
                const supabaseData = {
                    id: user.id, // Must match auth.uid() for RLS to allow
                    phone_number: data.mobile.startsWith('+91') ? data.mobile : `+91${data.mobile}`,
                    display_name: data.name
                };

                // RLS policies will enforce that users can only modify their own profile (id = auth.uid())
                const { data: profile, error } = await supabase
                    .from('profiles')
                    .upsert(supabaseData, {
                        onConflict: 'id'
                    })
                    .select()
                    .single();

                if (error) {
                    console.error('[Supabase Adapter] Profile creation error:', error);
                    throw error;
                }

                console.log('[Supabase Adapter] Profile created/updated:', profile);

                // Normalize response: Map Supabase fields back to frontend format
                // Hide internal fields: created_at, updated_at
                // IMPORTANT: Language is frontend-only, never stored in Supabase
                return {
                    id: profile.id,
                    name: profile.display_name, // Language-agnostic: Display name as-is
                    mobile: profile.phone_number.replace('+91', ''), // Remove country code for frontend
                    language: data.language || 'english' // Frontend-only: Retrieved from localStorage, not Supabase
                };
            }

            if (this.name === 'Donation') {
                // Map Donation to food_entries
                // RLS: Policies must allow authenticated users to insert food_entries
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) throw new Error('No authenticated user - RLS requires authentication');

                // Map frontend fields to Supabase fields
                // IMPORTANT: All data must be language-agnostic (no hardcoded English text)
                const foodEntry = {
                    donor_id: user.id, // RLS policies will verify this matches auth.uid()
                    description: data.food_name || '', // Language-agnostic: Use empty string, not translated text
                    food_type: this._mapFoodType(data.food_type),
                    prepared_at: new Date().toISOString(),
                    storage_condition: 'room_temperature',
                    status: 'available'
                };

                // RLS policies determine if this insert succeeds
                const { data: entry, error } = await supabase
                    .from('food_entries')
                    .insert(foodEntry)
                    .select()
                    .single();

                if (error) {
                    console.error('[Supabase Adapter] Food entry creation error:', error);
                    throw error;
                }

                console.log('[Supabase Adapter] Food entry created:', entry);

                // Cache metadata not stored in backend (these fields don't exist in food_entries table)
                clientCache.donations.set(entry.id, {
                    donor_name: data.donor_name,
                    donor_mobile: data.donor_mobile,
                    quantity: data.quantity,
                    quantity_unit: data.quantity_unit,
                    address: data.address,
                    latitude: data.latitude,
                    longitude: data.longitude
                });

                // Normalize response: Map Supabase fields back to frontend format
                // Hide internal fields: donor_id, prepared_at, storage_condition, updated_at
                const cached = clientCache.donations.get(entry.id) || {};
                return {
                    id: entry.id,
                    donor_name: cached.donor_name || data.donor_name,
                    donor_mobile: cached.donor_mobile || data.donor_mobile,
                    food_name: entry.description, // Supabase: description → Frontend: food_name
                    food_type: this._unmapFoodType(entry.food_type),
                    quantity: cached.quantity || data.quantity,
                    quantity_unit: cached.quantity_unit || data.quantity_unit,
                    address: cached.address || data.address,
                    latitude: cached.latitude || data.latitude,
                    longitude: cached.longitude || data.longitude,
                    status: entry.status,
                    created_at: entry.created_at // UI expects this field
                    // Excluded: donor_id, prepared_at, storage_condition, updated_at
                };
            }

            // Default: direct table insert
            // RLS: Policies determine if insert is allowed
            const tableName = this.config.table || this.name.toLowerCase();
            const { data: result, error } = await supabase
                .from(tableName)
                .insert(data)
                .select()
                .single();

            if (error) throw error;
            // For default case, return as-is (no normalization needed for unknown entities)
            return result;

        } catch (error) {
            // Log Supabase errors to console with full details
            console.error(`[Supabase Adapter] Error creating ${this.name}:`, error);
            console.error('[Supabase Adapter] Error details:', {
                message: error.message,
                code: error.code,
                details: error.details,
                hint: error.hint
            });

            // Check if backend is unreachable (network error)
            if (this._isNetworkError(error)) {
                console.error('[Supabase Adapter] Network error - backend unreachable');
                throw new Error('Unable to connect to server. Please check your internet connection.');
            }

            // Re-throw for component-level handling
            throw error;
        }
    }

    async filter(query) {
        console.log(`[Supabase Adapter] Filtering ${this.name} with:`, query);

        try {
            // Handle special entities
            if (this.name === 'OTP') {
                // OTP verification handled by Supabase Auth
                return [];
            }

            if (this.name === 'AppUser') {
                // RLS: Policies determine which profiles users can read
                // Typically users can only read their own profile
                const { data: profiles, error } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('phone_number', query.mobile.startsWith('+91') ? query.mobile : `+91${query.mobile}`);

                if (error) throw error;

                // Normalize response: Map Supabase fields to frontend format
                // Hide internal fields: created_at, updated_at
                // IMPORTANT: Language is frontend-only, retrieved from localStorage
                return (profiles || []).map(p => ({
                    id: p.id,
                    name: p.display_name, // Supabase: display_name → Frontend: name (language-agnostic)
                    mobile: p.phone_number.replace('+91', ''), // Remove country code
                    language: localStorage.getItem('selectedLanguage') || 'english' // Frontend-only: From localStorage, not Supabase
                    // Excluded: created_at, updated_at
                }));
            }

            if (this.name === 'Donation') {
                // Map to food_entries with status filter
                // RLS: Policies determine which food_entries users can read
                // Typically receivers can see available entries, donors see their own entries
                let queryBuilder = supabase
                    .from('food_entries')
                    .select('*');

                if (query.status === 'available') {
                    queryBuilder = queryBuilder.eq('status', 'available');
                }

                // RLS policies automatically filter results based on user role and permissions
                const { data: entries, error } = await queryBuilder;
                if (error) throw error;

                // Normalize response: Map Supabase fields to frontend format
                // Hide internal fields: donor_id, prepared_at, storage_condition, updated_at
                return (entries || []).map(entry => {
                    const cached = clientCache.donations.get(entry.id) || {};
                    return {
                        id: entry.id,
                        food_name: entry.description, // Supabase: description → Frontend: food_name
                        food_type: this._unmapFoodType(entry.food_type),
                        status: entry.status,
                        created_at: entry.created_at, // UI expects this
                        // Cached metadata (not in Supabase)
                        quantity: cached.quantity || '10',
                        quantity_unit: cached.quantity_unit || 'servings',
                        address: cached.address || 'Pickup address not available',
                        latitude: cached.latitude || null,
                        longitude: cached.longitude || null
                        // Excluded: donor_id, prepared_at, storage_condition, updated_at
                    };
                });
            }

            if (this.name === 'Facility') {
                // Return mock facilities for hackathon mode
                return this._getMockFacilities(query);
            }

            // Default: direct table query
            // RLS: Policies automatically apply to all queries
            const tableName = this.config.table || this.name.toLowerCase();
            let queryBuilder = supabase.from(tableName).select('*');

            // Apply filters
            for (let key in query) {
                queryBuilder = queryBuilder.eq(key, query[key]);
            }

            // RLS policies filter results automatically - we only get what policies allow
            const { data, error } = await queryBuilder;
            if (error) throw error;
            // For default case, return as-is (no normalization for unknown entities)
            return data || [];

        } catch (error) {
            // Log Supabase errors to console with full details
            console.error(`[Supabase Adapter] Error filtering ${this.name}:`, error);
            console.error('[Supabase Adapter] Error details:', {
                message: error.message,
                code: error.code,
                details: error.details,
                hint: error.hint
            });

            // Check if backend is unreachable (network error)
            if (this._isNetworkError(error)) {
                console.error('[Supabase Adapter] Network error - backend unreachable, returning empty array');
                return []; // Fail gracefully: return empty array instead of throwing
            }

            // For other errors, re-throw for component-level handling
            throw error;
        }
    }

    async update(id, updates) {
        console.log(`[Supabase Adapter] Updating ${this.name} ${id} with:`, updates);

        try {
            // Handle special entities
            if (this.name === 'OTP') {
                // OTP updates not needed
                return { id, ...updates };
            }

            if (this.name === 'AppUser') {
                // RLS: Policies must allow users to update their own profile
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) throw new Error('No authenticated user - RLS requires authentication');

                // Map frontend fields to Supabase fields
                // IMPORTANT: Language updates are frontend-only, never sent to Supabase
                const mappedUpdates = {};
                if (updates.name) mappedUpdates.display_name = updates.name; // Frontend: name → Supabase: display_name (language-agnostic)
                if (updates.language) {
                    // Language is 100% frontend-only: Store in localStorage, never in Supabase
                    localStorage.setItem('selectedLanguage', updates.language);
                }

                if (Object.keys(mappedUpdates).length > 0) {
                    // RLS policies will enforce that id matches auth.uid()
                    const { data: profile, error } = await supabase
                        .from('profiles')
                        .update(mappedUpdates)
                        .eq('id', id) // RLS verifies this matches auth.uid()
                        .select()
                        .single();

                    if (error) throw error;

                    // Normalize response: Map Supabase fields back to frontend format
                    // IMPORTANT: Language is frontend-only, retrieved from localStorage
                    return {
                        id: profile.id,
                        name: profile.display_name, // Language-agnostic: Display name as-is
                        mobile: profile.phone_number.replace('+91', ''),
                        language: updates.language || localStorage.getItem('selectedLanguage') || 'english' // Frontend-only: From localStorage, not Supabase
                        // Excluded: created_at, updated_at
                    };
                }

                return { id, ...updates };
            }

            if (this.name === 'Donation') {
                // Map updates to food_entries
                // RLS: Policies determine who can update food_entries (donors, volunteers, etc.)
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) throw new Error('No authenticated user - RLS requires authentication');

                // Map frontend fields to Supabase fields
                const mappedUpdates = {};

                if (updates.status) {
                    // Map frontend statuses to Supabase statuses
                    const statusMap = {
                        'claimed': 'assigned',
                        'delivered': 'delivered',
                        'verified': 'delivered', // Map 'verified' to 'delivered' in backend
                        'available': 'available'
                    };
                    mappedUpdates.status = statusMap[updates.status] || updates.status;
                }

                if (Object.keys(mappedUpdates).length > 0) {
                    // RLS policies determine if this update succeeds based on user role and ownership
                    const { data: entry, error } = await supabase
                        .from('food_entries')
                        .update(mappedUpdates)
                        .eq('id', id) // RLS verifies user has permission to update this entry
                        .select()
                        .single();

                    if (error) throw error;
                }

                // Update cached metadata (fields not in Supabase)
                if (updates.quality_rating || updates.destination_type || updates.destination_name ||
                    updates.volunteer_id || updates.volunteer_name) {
                    const cached = clientCache.donations.get(id) || {};
                    clientCache.donations.set(id, { ...cached, ...updates });
                }

                // Normalize response: Return frontend format
                const cached = clientCache.donations.get(id) || {};
                return {
                    id,
                    ...updates,
                    // Include cached fields if they exist
                    ...(cached.quantity && { quantity: cached.quantity }),
                    ...(cached.quantity_unit && { quantity_unit: cached.quantity_unit }),
                    ...(cached.address && { address: cached.address }),
                    ...(cached.latitude && { latitude: cached.latitude }),
                    ...(cached.longitude && { longitude: cached.longitude })
                };
            }

            // Default: direct table update
            // RLS: Policies determine if update is allowed
            const tableName = this.config.table || this.name.toLowerCase();
            const { data, error } = await supabase
                .from(tableName)
                .update(updates)
                .eq('id', id) // RLS verifies user has permission to update this record
                .select()
                .single();

            if (error) throw error;
            // For default case, return as-is (no normalization for unknown entities)
            return data;

        } catch (error) {
            // Log Supabase errors to console with full details
            console.error(`[Supabase Adapter] Error updating ${this.name}:`, error);
            console.error('[Supabase Adapter] Error details:', {
                message: error.message,
                code: error.code,
                details: error.details,
                hint: error.hint
            });

            // Check if backend is unreachable (network error)
            if (this._isNetworkError(error)) {
                console.error('[Supabase Adapter] Network error - backend unreachable');
                throw new Error('Unable to connect to server. Please check your internet connection.');
            }

            // Re-throw for component-level handling
            throw error;
        }
    }

    async list() {
        console.log(`[Supabase Adapter] Listing ${this.name}`);

        try {
            if (this.name === 'Facility') {
                return this._getMockFacilities();
            }

            if (this.name === 'Donation') {
                // Special handling for Donation entities - normalize data
                const { data: entries, error } = await supabase
                    .from('food_entries')
                    .select('*');

                if (error) throw error;

                // Normalize response: Map Supabase fields to frontend format
                // Hide internal fields: donor_id, prepared_at, storage_condition, updated_at
                return (entries || []).map(entry => {
                    const cached = clientCache.donations.get(entry.id) || {};
                    return {
                        id: entry.id,
                        food_name: entry.description, // Supabase: description → Frontend: food_name
                        food_type: this._unmapFoodType(entry.food_type),
                        status: entry.status === 'assigned' ? 'claimed' : entry.status, // Map 'assigned' → 'claimed'
                        created_at: entry.created_at, // UI expects this
                        // Cached metadata (not in Supabase)
                        donor_name: cached.donor_name || 'Anonymous',
                        donor_mobile: cached.donor_mobile || '',
                        quantity: cached.quantity || '10',
                        quantity_unit: cached.quantity_unit || 'servings',
                        address: cached.address || 'Pickup address not available',
                        latitude: cached.latitude || null,
                        longitude: cached.longitude || null,
                        // Volunteer/delivery metadata
                        volunteer_id: cached.volunteer_id || null,
                        volunteer_name: cached.volunteer_name || null,
                        quality_rating: cached.quality_rating || null,
                        destination_name: cached.destination_name || null,
                        destination_type: cached.destination_type || null
                        // Excluded: donor_id, prepared_at, storage_condition, updated_at
                    };
                });
            }

            // RLS: Policies automatically filter list results
            const tableName = this.config.table || this.name.toLowerCase();
            const { data, error } = await supabase
                .from(tableName)
                .select('*'); // RLS policies filter what users can see

            if (error) throw error;
            // For default case, return as-is (no normalization for unknown entities)
            return data || [];

        } catch (error) {
            // Log Supabase errors to console with full details
            console.error(`[Supabase Adapter] Error listing ${this.name}:`, error);
            console.error('[Supabase Adapter] Error details:', {
                message: error.message,
                code: error.code,
                details: error.details,
                hint: error.hint
            });

            // Check if backend is unreachable (network error)
            if (this._isNetworkError(error)) {
                console.error('[Supabase Adapter] Network error - backend unreachable, returning empty array');
                return []; // Fail gracefully: return empty array instead of throwing
            }

            // For other errors, re-throw for component-level handling
            throw error;
        }
    }

    /**
     * Check if error is a network/connectivity error
     * Used for graceful degradation when backend is unreachable
     */
    _isNetworkError(error) {
        if (!error) return false;

        // Check for common network error indicators
        const networkErrorPatterns = [
            'Failed to fetch',
            'NetworkError',
            'Network request failed',
            'ERR_NETWORK',
            'ERR_INTERNET_DISCONNECTED',
            'ERR_CONNECTION_REFUSED',
            'ERR_CONNECTION_TIMED_OUT',
            'ERR_NAME_NOT_RESOLVED',
            'timeout',
            'ECONNREFUSED',
            'ENOTFOUND'
        ];

        const errorMessage = error.message || String(error);
        const errorCode = error.code || '';

        return networkErrorPatterns.some(pattern =>
            errorMessage.includes(pattern) || errorCode.includes(pattern)
        );
    }

    // Helper methods
    _mapFoodType(frontendType) {
        // Map frontend food types to backend enum
        const mapping = {
            'cooked': 'cooked_meal',
            'raw': 'produce',
            'packaged': 'bakery',
            'fruits_vegetables': 'produce',
            'grains': 'bakery',
            'dairy': 'dairy',
            'other': 'cooked_meal'
        };
        return mapping[frontendType] || 'cooked_meal';
    }

    _unmapFoodType(backendType) {
        // Map backend food types back to frontend
        const mapping = {
            'cooked_meal': 'cooked',
            'produce': 'fruits_vegetables',
            'bakery': 'packaged',
            'dairy': 'dairy'
        };
        return mapping[backendType] || 'other';
    }

    _getMockFacilities(query = {}) {
        // Mock facilities for hackathon mode (not in backend database)
        const allFacilities = [
            // Good/Better quality destinations
            { id: '1', type: 'orphanage', name: 'Little Angels Orphanage', address: 'MG Road, Bangalore', latitude: 12.9716, longitude: 77.5946 },
            { id: '2', type: 'orphanage', name: 'Hope Children Home', address: 'Koramangala, Bangalore', latitude: 12.9352, longitude: 77.6245 },
            { id: '3', type: 'oldage_home', name: 'Dignity Old Age Home', address: 'Indiranagar, Bangalore', latitude: 12.9784, longitude: 77.6408 },
            { id: '4', type: 'oldage_home', name: 'Care & Comfort Senior Home', address: 'Whitefield, Bangalore', latitude: 12.9698, longitude: 77.7500 },
            { id: '5', type: 'annadashram', name: 'Annapurna Annadashram', address: 'Jayanagar, Bangalore', latitude: 12.9250, longitude: 77.5838 },
            { id: '6', type: 'annadashram', name: 'Seva Annadashram', address: 'Malleshwaram, Bangalore', latitude: 13.0042, longitude: 77.5709 },
            { id: '7', type: 'govt_canteen', name: 'Indira Canteen - Basavanagudi', address: 'Basavanagudi, Bangalore', latitude: 12.9435, longitude: 77.5743 },
            { id: '8', type: 'govt_canteen', name: 'Indira Canteen - Yelahanka', address: 'Yelahanka, Bangalore', latitude: 13.1007, longitude: 77.5963 },

            // Poor quality destinations (biogas/biowaste)
            { id: '9', type: 'biogas_factory', name: 'Green Energy Biogas Plant', address: 'Bommasandra, Bangalore', latitude: 12.8056, longitude: 77.6803 },
            { id: '10', type: 'biogas_factory', name: 'EcoGas Solutions', address: 'Electronic City, Bangalore', latitude: 12.8458, longitude: 77.6603 },
            { id: '11', type: 'biowaste_plant', name: 'Terra Recycle Bio Plant', address: 'Sarjapur, Bangalore', latitude: 12.9010, longitude: 77.7430 },
            { id: '12', type: 'biowaste_plant', name: 'Waste to Wealth Plant', address: 'Hoskote, Bangalore', latitude: 13.0719, longitude: 77.7980 }
        ];

        // Apply type filter if provided
        if (query.type) {
            return allFacilities.filter(f => f.type === query.type);
        }

        return allFacilities;
    }
}

/**
 * Role assignment helper
 * 
 * NOTE: Role assignment respects RLS policies. If RLS policies allow users to assign roles,
 * this will work. Otherwise, role assignment must be done via Edge Function with proper permissions.
 * 
 * Currently stores role client-side for UI purposes. Actual role enforcement should be
 * handled by RLS policies on the backend.
 */
export async function assignUserRole(roleName) {
    console.log(`[Supabase Adapter] Assigning role: ${roleName}`);

    try {
        // Verify user is authenticated (required for RLS)
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('No authenticated user - RLS requires authentication');

        // Get role ID - RLS policies determine if this query succeeds
        const { data: role, error: roleError } = await supabase
            .from('roles')
            .select('id')
            .eq('name', roleName)
            .single();

        if (roleError) {
            console.error('[Supabase Adapter] Role lookup error (RLS may be blocking):', roleError);
            // RLS may prevent reading roles - fallback to client-side storage
            localStorage.setItem('userRole', roleName);
            return { success: false, role: roleName, fallback: true, rlsBlocked: true };
        }

        console.log(`[Supabase Adapter] Found role:`, role);

        // Attempt to assign role - RLS policies will determine if this succeeds
        // If RLS blocks this, we fall back to client-side storage
        const { data: userRole, error: assignError } = await supabase
            .from('user_roles')
            .insert({
                user_id: user.id,
                role_id: role.id
            })
            .select()
            .single();

        if (assignError) {
            // RLS likely blocked the insert - this is expected if policies don't allow client-side role assignment
            console.warn('[Supabase Adapter] Role assignment blocked by RLS (expected if policies restrict client-side assignment)');
            console.warn('[Supabase Adapter] Storing role client-side for UI purposes');
            localStorage.setItem('userRole', roleName);
            return { success: false, role: roleName, fallback: true, rlsBlocked: true };
        }

        // Success - RLS allowed the assignment
        localStorage.setItem('userRole', roleName);
        return { success: true, role: roleName };

    } catch (error) {
        console.error('[Supabase Adapter] Error assigning role:', error);
        // Fallback: store role client-side
        localStorage.setItem('userRole', roleName);
        return { success: false, role: roleName, fallback: true };
    }
}

// Export same interface as base44Client.js
export const base44 = {
    entities: {
        OTP: new SupabaseEntity('OTP'),
        AppUser: new SupabaseEntity('AppUser'),
        Donation: new SupabaseEntity('Donation'),
        Facility: new SupabaseEntity('Facility')
    },
    // Add role assignment helper
    assignRole: assignUserRole
};
