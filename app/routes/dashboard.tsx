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
    const safeFetchMagento = async () => {
        const res = await fetch('http://magento.test/rest/V1/bootcamp/products');
        if (!res.ok) throw new Error('Erro Magento');
        return res.json();
    };

    const safeFetchShopify = async () => {
        return context.storefront.query(`#graphql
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
    `);
    };

    const results = await Promise.allSettled([
        safeFetchMagento(),
        getAemFeaturedProducts(context.env),
        safeFetchShopify(),
    ]);

    return Response.json({
        magento: results[0],
        aem: results[1],
        shopify: results[2],
    });
}

export default function Dashboard() {
    const data = useLoaderData<DashboardData>();

    const renderStatus = (result: Result, label: string) => {
        if (result.status === 'fulfilled') {
            const value = result.value;

            let count = 0;

            if (Array.isArray(value)) {
                count = value.length;
            } else if (value?.products?.nodes) {
                count = value.products.nodes.length;
            }

            return (
                <div>
                    <strong>{label}:</strong>{' '}
                    <span style={{ color: 'green' }}>
                        ✔ OK ({count})
                    </span>
                </div>
            );
        }

        return (
            <div>
                <strong>{label}:</strong>{' '}
                <span style={{ color: 'red' }}>
                    ❌ {result.reason?.message || 'Erro'}
                </span>
            </div>
        );
    };

    return (
        <div style={{ padding: '2rem' }}>
            <h1>Dashboard de Integrações</h1>

            {/* STATUS GERAL */}
            <section style={{ marginTop: '2rem' }}>
                {renderStatus(data.magento, 'Magento')}
                {renderStatus(data.aem, 'AEM')}
                {renderStatus(data.shopify, 'Shopify')}
            </section>

            {/* MAGENTO */}
            {data.magento.status === 'fulfilled' && (
                <section style={{ marginTop: '2rem' }}>
                    <h2>Produtos Magento</h2>
                    {data.magento.value.map((p: any, i: number) => (
                        <div key={i}>
                            {p.name} — R$ {p.price}
                        </div>
                    ))}
                </section>
            )}

            {/* AEM */}
            {data.aem.status === 'fulfilled' && (
                <section style={{ marginTop: '2rem' }}>
                    <h2>Produtos AEM</h2>
                    {data.aem.value.map((p: any, i: number) => (
                        <div key={i}>
                            {p.titulo} — R$ {p.preco}
                        </div>
                    ))}
                </section>
            )}

            {/* SHOPIFY */}
            {data.shopify.status === 'fulfilled' && (
                <section style={{ marginTop: '2rem' }}>
                    <h2>Produtos Shopify</h2>
                    {data.shopify.value.products.nodes.map((p: any, i: number) => (
                        <div key={i}>
                            {p.title} — R$ {p.priceRange.minVariantPrice.amount}
                        </div>
                    ))}
                </section>
            )}
        </div>
    );
}