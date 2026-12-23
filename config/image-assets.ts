export type ImageAsset = {
  src: string;
  width: number;
  height: number;
  format: "PNG" | "JPEG" | "HEIF";
  alt: string;
};

export const imageAssets = {
  brandLogo: {
    src: "/assest/logo.png",
    width: 1536,
    height: 1024,
    format: "PNG",
    alt: "AllJobMitra logo",
  },
  marketplaceHero: {
    src: "/HERO.PNG",
    width: 2048,
    height: 768,
    format: "PNG",
    alt: "Skilled professionals and a business representative in a city setting",
  },
  marketplaceSections: {
    services: {
      src: "/assest/LocalServicesMarketplace.png",
      width: 1536,
      height: 1024,
      format: "PNG",
      alt: "Local service professionals and home-service categories",
    },
    jobs: {
      src: "/assest/JobsandCareerOpportunities.png",
      width: 1536,
      height: 1024,
      format: "PNG",
      alt: "Job seekers and career opportunities across professions",
    },
    business: {
      src: "/assest/BusinessandRecruitmentNetwork.png",
      width: 1536,
      height: 1024,
      format: "PNG",
      alt: "Employers and candidates connecting through recruitment",
    },
  },
  serviceCategories: [
    {
      id: "electrician",
      name: "Electrician",
      slug: "electrician",
      description: "Electrical repairs and installations",
      image: {
        src: "/assest/electrician.png",
        width: 740,
        height: 493,
        format: "HEIF",
        alt: "Electrician working on an electrical installation",
      },
    },
    {
      id: "plumber",
      name: "Plumber",
      slug: "plumber",
      description: "Plumbing repairs and fittings",
      image: {
        src: "/assest/plumber.png",
        width: 740,
        height: 416,
        format: "HEIF",
        alt: "Plumber carrying out a repair",
      },
    },
    {
      id: "carpenter",
      name: "Carpenter",
      slug: "carpenter",
      description: "Carpentry and woodworking",
      image: {
        src: "/assest/carpenter.png",
        width: 740,
        height: 416,
        format: "HEIF",
        alt: "Carpenter working with wood",
      },
    },
    {
      id: "ac-repair",
      name: "AC Repair",
      slug: "ac-technician",
      description: "Air conditioner servicing and repair",
      image: {
        src: "/assest/acrepair.png",
        width: 612,
        height: 408,
        format: "JPEG",
        alt: "Technician servicing an air conditioner",
      },
    },
    {
      id: "home-cleaning",
      name: "Home Cleaning",
      slug: "cleaner",
      description: "Home and workplace cleaning",
      image: {
        src: "/assest/homecleaning.png",
        width: 612,
        height: 408,
        format: "JPEG",
        alt: "Professional cleaning a kitchen",
      },
    },
    {
      id: "painting",
      name: "Painting",
      slug: "painter",
      description: "Interior and exterior painting",
      image: {
        src: "/assest/homepainting.png",
        width: 740,
        height: 416,
        format: "HEIF",
        alt: "Painter preparing a wall for painting",
      },
    },
    {
      id: "appliance-repair",
      name: "Appliance Repair",
      slug: "appliance-repair",
      description: "Household appliance repairs",
      image: {
        src: "/assest/appliancerepair.png",
        width: 612,
        height: 408,
        format: "JPEG",
        alt: "Technician repairing a household appliance",
      },
    },
    {
      id: "mechanic",
      name: "Mechanic",
      slug: "mechanic",
      description: "Vehicle maintenance and repair",
      image: {
        src: "/assest/machanic.png",
        width: 612,
        height: 399,
        format: "JPEG",
        alt: "Mechanic in an automotive workshop",
      },
    },
    {
      id: "driver",
      name: "Driver",
      slug: "driver",
      description: "Personal and commercial transport",
      image: {
        src: "/assest/driver.png",
        width: 612,
        height: 408,
        format: "JPEG",
        alt: "Professional driver behind the wheel",
      },
    },
    {
      id: "cook",
      name: "Cook",
      slug: "cook",
      description: "Home cooking and kitchen services",
      image: {
        src: "/assest/cook.png",
        width: 510,
        height: 360,
        format: "JPEG",
        alt: "Cook working in a professional kitchen",
      },
    },
    {
      id: "tutor",
      name: "Tutor",
      slug: "home-tutor",
      description: "Tutoring and learning support",
      image: {
        src: "/assest/tutor.png",
        width: 740,
        height: 493,
        format: "HEIF",
        alt: "Tutor ready to provide learning support",
      },
    },
    {
      id: "security",
      name: "Security",
      slug: "security-professional",
      description: "Security and site protection",
      image: {
        src: "/assest/security.png",
        width: 525,
        height: 350,
        format: "JPEG",
        alt: "Security professional at a commercial site",
      },
    },
    {
      id: "construction",
      name: "Construction",
      slug: "construction-worker",
      description: "Construction and skilled labour",
      image: {
        src: "/assest/construction.png",
        width: 612,
        height: 408,
        format: "JPEG",
        alt: "Construction worker wearing protective equipment",
      },
    },
    {
      id: "masonry",
      name: "Masonry",
      slug: "mason",
      description: "Brickwork and masonry services",
      image: {
        src: "/assest/masnory.png",
        width: 612,
        height: 408,
        format: "JPEG",
        alt: "Mason laying bricks on a building project",
      },
    },
    {
      id: "gardening",
      name: "Gardening",
      slug: "gardener",
      description: "Garden care and planting",
      image: {
        src: "/assest/garding.png",
        width: 540,
        height: 360,
        format: "JPEG",
        alt: "Gardener planting flowers",
      },
    },
    {
      id: "beauty",
      name: "Beauty and Personal Care",
      slug: "beauty-personal-care",
      description: "Beauty and personal care services",
      image: {
        src: "/assest/beauty.png",
        width: 612,
        height: 408,
        format: "JPEG",
        alt: "Personal care professional assisting a customer",
      },
    },
  ],
} satisfies {
  brandLogo: ImageAsset;
  marketplaceHero: ImageAsset;
  marketplaceSections: {
    services: ImageAsset;
    jobs: ImageAsset;
    business: ImageAsset;
  };
  serviceCategories: Array<{
    id: string;
    name: string;
    slug: string;
    description: string;
    image: ImageAsset;
  }>;
};

export function getServiceCategoryBySlug(slug: string) {
  return imageAssets.serviceCategories.find((category) => category.slug === slug);
}

export function getSafeImageSource(source: string | null | undefined): string | null {
  if (!source) return null;
  if (source.startsWith("/") && !source.startsWith("//")) return source;

  try {
    const url = new URL(source);
    return url.protocol === "https:" || url.protocol === "http:" ? source : null;
  } catch {
    return null;
  }
}
