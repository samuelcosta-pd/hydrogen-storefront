import { useLoaderData, Link } from 'react-router';
import type { Route } from './+types/_index';
import { MockShopNotice } from '~/components/MockShopNotice';

export const meta: Route.MetaFunction = () => {
  return [{ title: 'Bootcamp Store' }];
};

export async function loader({ context }: Route.LoaderArgs) {
  const { collection } = await context.storefront.query(FEATURED_COLLECTION_QUERY);

  return {
    isShopLinked: Boolean(context.env.PUBLIC_STORE_DOMAIN),
    collection,
  };
}

export default function Homepage() {
  const { collection, isShopLinked } = useLoaderData<typeof loader>();

  return (
    <div className="home">
      {!isShopLinked && <MockShopNotice />}

      <h1>{collection?.title}</h1>

      <div
        style={{
          display: 'flex',
          gap: '20px',
          flexWrap: 'wrap',
        }}
      >
        {collection?.products?.nodes?.map((product: any) => (
          <Link key={product.id} to={`/products/${product.handle}`}>
            <div style={{ width: '250px' }}>

              <img
                src={product.featuredImage?.url}
                alt={product.title}
                width="250"
              />

              <h3>{product.title}</h3>

              <p>
                R$ {product.priceRange.minVariantPrice.amount}
              </p>

              <p>
                <strong>Stack:</strong> {product.tech?.value}
              </p>

              {product.badge?.value === 'true' && (
                <p style={{ color: 'green' }}>🔥 Destaque</p>
              )}

            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

const FEATURED_COLLECTION_QUERY = `#graphql
  query FeaturedCollection($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collection(handle: "destaques") {
      id
      title
      handle
      products(first: 6) {
        nodes {
          id
          title
          handle
          featuredImage {
            url
            altText
          }
          priceRange {
            minVariantPrice {
              amount
            }
          }
          tech: metafield(namespace: "custom", key: "tech_stack") {
            value
          }
          badge: metafield(namespace: "custom", key: "highlight_badge") {
            value
          }
        }
      }
    }
  }
` as const;