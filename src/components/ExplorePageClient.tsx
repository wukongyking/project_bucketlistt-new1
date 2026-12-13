'use client';

import { Explore3DWidget } from './Explore3DWidget';

export function ExplorePageClient() {
  return (
    <main className="h-screen w-screen overflow-hidden">
      <Explore3DWidget
        initialDestinationSlug="rishikesh"
        onBookActivity={(activity, destination) => {
          alert(
            `Booking triggered!\n\nDestination: ${destination.name}\nActivity: ${activity.title}\nPrice: ₹${activity.priceInr}\nSlug: ${activity.bookingSlug}`
          );
        }}
      />
    </main>
  );
}
