'use client';

import { Search } from 'lucide-react';
import Form from 'next/form';
import { Button } from '@/components/ui/button';
import { controlStyles } from '@/components/ui/field';
import { SPECIALTIES } from '@/lib/api/types';

export interface SlotFilterValues {
  q: string;
  specialty: string;
  available: boolean;
}

/** Filters live in the address bar, so results can be shared, bookmarked and used without JavaScript. */
export function SlotFilters({ values }: { values: SlotFilterValues }) {
  return (
    <Form
      action="/resources"
      role="search"
      aria-label="Clinic slots"
      className="panel grid gap-4 p-4 sm:p-5 md:grid-cols-[1fr_15rem_auto] md:items-end"
    >
      <div className="grid gap-1.5">
        <label htmlFor="q" className="font-semibold">
          Search
        </label>
        <input
          id="q"
          name="q"
          type="search"
          maxLength={80}
          defaultValue={values.q}
          placeholder="Clinician, visit type or place"
          className={controlStyles}
        />
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="specialty" className="font-semibold">
          Specialty
        </label>
        <select
          id="specialty"
          name="specialty"
          defaultValue={values.specialty}
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
          className={controlStyles}
        >
          <option value="">All specialties</option>
          {SPECIALTIES.map((specialty) => (
            <option key={specialty}>{specialty}</option>
          ))}
        </select>
      </div>
      <Button type="submit" className="min-h-12">
        <Search aria-hidden className="size-4" /> Search
      </Button>
      <label className="flex min-h-6 w-fit items-center gap-2.5 md:col-span-3">
        <input
          type="checkbox"
          name="available"
          value="true"
          defaultChecked={values.available}
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
          className="size-5 accent-pine-700"
        />
        Only show slots with places left
      </label>
    </Form>
  );
}
