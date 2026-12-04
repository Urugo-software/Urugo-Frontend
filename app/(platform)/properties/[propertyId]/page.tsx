import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import PropertyDetails from "@/components/platform/properties/propertyDescription/PropertyDetails";
import {
  getPublicPropertyMetadata,
  getPublicPropertyPageData,
} from "@/services/public-property.service";

interface PropertyPageProps {
  params: Promise<{
    propertyId: string;
  }>;
  searchParams: Promise<{ listingType?: "STANDALONE_PROPERTY" | "SIMILAR_BUILDING" | "UNIT" }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: PropertyPageProps): Promise<Metadata> {
  const { propertyId } = await params;
  const { listingType } = await searchParams;
  const property = await getPublicPropertyMetadata(propertyId, listingType);

  if (!property) {
    const t = await getTranslations("properties.meta");
    return {
      title: t("notFoundTitle"),
      description: t("notFoundDescription"),
    };
  }

  return property;
}

export default async function PropertyPage({ params, searchParams }: PropertyPageProps) {
  const { propertyId } = await params;
  const { listingType } = await searchParams;
  const propertyPage = await getPublicPropertyPageData(propertyId, listingType);

  if (!propertyPage) notFound();

  return (
    <PropertyDetails
      property={propertyPage.property}
      relatedProperties={propertyPage.relatedProperties}
    />
  );
}
