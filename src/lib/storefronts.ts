export type StoreCategory = "apparel" | "home" | "digital";
export type Store = {
  slug: string;
  category: StoreCategory;
  name: string;
  niche: string;
  price: string;
  description: string;
  image: string;
  alt: string;
  preview: string;
};

export const stores: Store[] = [
  {
    slug: "kuro",
    category: "apparel",
    name: "Kuro Apparel",
    niche: "Fashion & Streetwear",
    price: "$299",
    description:
      "Editorial lookbook grid, size-guide drawer, variant swatches, and express Apple Pay checkout.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrAeXtyKwYvgZUjF76jS7CYyWB8FisIk-tXbrwTegWxND_e63Csu-N_DSvaCfukHh-EEqFpGJWeeN0KRnbMpjbMk9mjOP1gJ8gtOBDSDYLUxNugWyHirnoVcGxK37txm1P6Y-15xBe6lQAuhQG-urVEEQPIq2Pqi6Lz8ZF3tm3naGSf8WRZK3Zfas8-G3qClVcl5WTx9bfPlyGF7l2ut9Li_Ji57pS-QnlPm791E_MsnEu3W9Mssm_B0tYd5I7_eV_8",
    alt: "Kuro Apparel ready-made store",
    preview:
      "Complete streetwear storefront with editorial lookbook, size guide drawer, variant swatches, and Stripe + Apple Pay checkout.",
  },
  {
    slug: "sora",
    category: "home",
    name: "Sora Living",
    niche: "Home & Ceramics",
    price: "$349",
    description:
      "Warm gallery catalog with bundle pricing, gift notes, and regional shipping calculators built in.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrD2uz1W-Yk4VmefzWVNpI4KeGgFCM-lvl0gzRvJeM04fzpEyGlR8k5goCrll5IdZVukghYiQw3GijiUc-TEoikkjK3ztFzOpnmYZKABwjGrdWnqK5FIQ1qggLgEsmm6eRDyHHW4POAn9KTbRkoXH8u5bcWv4H3IHQvVjRjLGSzGfM512tlPSvWu1MGW7UEMtsARyQUGv29aqiJi3xQ94kvW_FuBXNxqwCmjULMVJELMV2NFhap53kvjpnoPvfU",
    alt: "Sora Living ready-made store",
    preview:
      "Warm ceramics and home goods storefront with bundle pricing, gift notes, and regional shipping calculators built in.",
  },
  {
    slug: "vertex",
    category: "digital",
    name: "Vertex Digital",
    niche: "Software & Downloads",
    price: "$249",
    description:
      "Instant license key delivery, secure file downloads, and recurring subscription billing out of the box.",
    image: "/vertex-digital.png",
    alt: "Vertex Digital ready-made store",
    preview:
      "Digital product and SaaS storefront with instant license key delivery, secure downloads, and recurring billing.",
  },
];

export const filters: { value: "all" | StoreCategory; label: string }[] = [
  { value: "all", label: "All stores" },
  { value: "apparel", label: "Apparel" },
  { value: "home", label: "Home" },
  { value: "digital", label: "Digital" },
];

