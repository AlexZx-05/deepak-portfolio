import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ServiceDetailPage from "../../../components/ServiceDetailPage";
import { getPortfolioContent } from "../../../lib/content";
import { serviceDetails } from "../../../lib/serviceDetails";

type RouteProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const service = serviceDetails[slug];

  if (!service) {
    return { title: "Service not found" };
  }

  return {
    title: `${service.title} | Deepak Sharma`,
    description: service.description
  };
}

export default async function ServiceRoute({ params }: RouteProps) {
  const { slug } = await params;
  const service = serviceDetails[slug];

  if (!service) notFound();

  const { siteContent, socials } = await getPortfolioContent();

  return (
    <ServiceDetailPage
      service={service}
      navigation={siteContent.navigation}
      sections={siteContent.sections}
      socials={socials}
    />
  );
}
