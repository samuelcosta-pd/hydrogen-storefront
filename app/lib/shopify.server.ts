export type ShopifyProduct = {
    title: string;
    price: string;
};

export async function getShopifyProducts(context: any): Promise<ShopifyProduct[]> {
    const data = await context.storefront.query(`
    {
      products(first: 5) {
        nodes {
          title
          priceRange {
            minVariantPrice {
              amount
            }
          }
        }
      }
    }
  `);

    const nodes = data?.products?.nodes ?? [];

    return nodes.map((p: any) => ({
        title: p.title,
        price: p.priceRange?.minVariantPrice?.amount ?? '0',
    }));
}