import type { RoleId, RoleTour } from '@/lib/types';
import { OWNER_TOUR } from './owner';
import { STAFF_TOUR } from './staff';
import { SETUP_TOUR } from './setup';
export const TOURS: Record<RoleId, RoleTour> = { owner: OWNER_TOUR, staff: STAFF_TOUR, setup: SETUP_TOUR };
export const ROLE_IDS: RoleId[] = ['owner', 'staff', 'setup'];
