export interface ProductVariant {
  id: string;
  color: string;
  colorCode: string;
  status: "In Stock" | "Out of Stock";
  buyId: string;
  price: string;
  image: string;
}

export interface ProductImage {
  id: string;
  url: string;
  isMain?: boolean;
}

export interface ItemSpecification {
  id?: string;
  key: string;
  value: string;
}

export interface DraftProduct {
  id: string;
  title: string;
  originalTitle?: string;
  destination: string;
  supplier: string;
  variantCount: number;
  sourceProductUrl: string;
  image: string;
  collections: string[];
  tags: string[];
  shippingMethod: string;
  brand: string;
  stockMonitoring: boolean;
  priceMonitoring: boolean;
  autoOrder: boolean;
  description: string;
  variants: ProductVariant[];
  images: ProductImage[];
  itemSpecifications: ItemSpecification[];
}
