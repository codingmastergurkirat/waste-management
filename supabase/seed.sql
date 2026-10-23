-- ==============================================================================
-- DEMONSTRATION SEED DATA
-- ==============================================================================
-- Note: Replace '<USER_ID>' with an actual UUID of a registered citizen profile
-- or use the sample block below which dynamically picks the first available user.

DO $$
DECLARE
  target_user_id UUID;
BEGIN
  -- Find an existing citizen or any user profile
  SELECT id INTO target_user_id FROM public.profiles LIMIT 1;

  IF target_user_id IS NOT NULL THEN
    -- Insert sample complaints across various statuses and waste types
    INSERT INTO public.complaints (user_id, title, description, waste_type, location, status, admin_remarks, created_at)
    VALUES
      (
        target_user_id,
        'Overflowing plastic dumpster near Community Park',
        'The large recycling dumpster near the playground has overflowed and plastic bottles are blowing onto the walkway.',
        'Plastic Waste',
        'Maple Avenue & 4th Street, Community Park entrance',
        'Submitted',
        NULL,
        NOW() - INTERVAL '2 hours'
      ),
      (
        target_user_id,
        'Construction debris left on pedestrian walkway',
        'Tiles, cement bags, and broken bricks have been dumped adjacent to the footpath after recent renovation.',
        'Construction Waste',
        '742 Evergreen Terrace, Sector 9',
        'In Progress',
        'Assigned clean-up vehicle #14. Dispatch team en route.',
        NOW() - INTERVAL '1 day'
      ),
      (
        target_user_id,
        'Rotting organic food waste near Market Square',
        'Discarded vegetable waste and market scraps have accumulated, creating a foul odor and attracting stray animals.',
        'Organic Waste',
        'Shop 23-B, Old Central Market',
        'Resolved',
        'Sanitation crew sanitized the area and removed 350kg of organic waste.',
        NOW() - INTERVAL '3 days'
      ),
      (
        target_user_id,
        'Unsafe battery and chemical disposal',
        'Found leaky car batteries and paint cans dumped near the stormwater drain.',
        'Hazardous Waste',
        'Behind Oak Ridge Industrial Complex, Gate 3',
        'In Progress',
        'Hazardous material response unit notified. Containment scheduled.',
        NOW() - INTERVAL '4 days'
      ),
      (
        target_user_id,
        'Uncollected residential trash bags',
        'Trash bags were missed during the Tuesday morning municipal collection run.',
        'Household Waste',
        '12 Elm Grove, Block C',
        'Resolved',
        'Special collection van cleared the missed pickup.',
        NOW() - INTERVAL '5 days'
      ),
      (
        target_user_id,
        'Private property landscaping cleanup request',
        'Requesting municipal workers to clear trees and grass from private backyard.',
        'Other',
        '88 Willow Lane',
        'Rejected',
        'Municipal waste services do not service private backyards. Please contact a private landscape contractor.',
        NOW() - INTERVAL '6 days'
      );

    RAISE NOTICE 'Seed complaints successfully inserted for user %', target_user_id;
  ELSE
    RAISE NOTICE 'No user profiles found. Please register at least one citizen account before running seed.sql.';
  END IF;
END $$;
