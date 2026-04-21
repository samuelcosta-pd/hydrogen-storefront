import { useLoaderData } from 'react-router';
import { getAemFeaturedProducts } from '~/lib/aem.server';

type Result = {
    status: 'fulfilled' | 'rejected';
    value?: any;
    reason?: any;
};

type DashboardData = {
    magento: Result;
    aem: Result;
    shopify: Result;
};

export async function loader({ context }: any) {
    const results = await Promise.allSettled([
        fetch('http://magento.test/rest/V1/bootcamp/products').then((r) => r.json()),
        getAemFeaturedProducts(context.env),

        // 🔥 Shopify REAL (teste inicial seguro)
        context.storefront.query(`#graphql
  query {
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
`),
    ]);

    return Response.json({
        magento: results[0],
        aem: results[1],
        shopify: results[2],
    });
}

export default function Dashboard() {
    const data = useLoaderData<DashboardData>();

    const renderStatus = (result: Result) => {
        if (result.status === 'fulfilled') {
            const count = Array.isArray(result.value)
                ? result.value.length
                : result.value?.products?.nodes?.length ?? 1;

            return (
                <span style={{ color: 'green' }}>
                    ✔ OK ({count})
                </span>
            );
        }

        return (
            <span style={{ color: 'red' }}>
                ❌ {result.reason?.message || JSON.stringify(result.reason)}
            </span>
        );
    };

    return (
        <div style={{ padding: '2rem' }}>
            <h1>Dashboard de Integrações</h1>

            <section style={{ marginTop: '1.5rem' }}>
                <h2>Magento</h2>
                {renderStatus(data.magento)}
            </section>

            <section style={{ marginTop: '1.5rem' }}>
                <h2>AEM</h2>
                {renderStatus(data.aem)}
            </section>

            <section style={{ marginTop: '1.5rem' }}>
                <h2>Shopify</h2>
                {renderStatus(data.shopify)}

                {/* 🔒 Proteção contra erro */}
                {data.shopify.status === 'fulfilled' && (
                    <div style={{ marginTop: '1rem' }}>
                        <h3>Resposta Shopify</h3>

                        {data.shopify.status === 'fulfilled' && (
                            <div style={{ marginTop: '1rem' }}>
                                <h3>Produtos Shopify</h3>

                                {data.shopify.value.products.nodes.map((p: any, i: number) => (
                                    <div key={i}>
                                        {p.title} — R$ {p.priceRange.minVariantPrice.amount}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
}