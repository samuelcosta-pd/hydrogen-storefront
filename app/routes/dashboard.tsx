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
        const res = await fetch(
            'http://magento.test/rest/V1/bootcamp/products'
        );
        if (!res.ok) throw new Error('Erro Magento');
        return res.json();
    };

    const safeFetchShopify = async () => {
        return context.storefront.query(`#graphql
      query {
        products(first: 10) {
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

    const getCount = (value: any) => {
        if (Array.isArray(value)) return value.length;
        if (value?.products?.nodes) return value.products.nodes.length;
        return 0;
    };

    const PlatformCard = ({
        title,
        api,
        endpoint,
        color,
        result,
    }: any) => {
        const isOk = result.status === 'fulfilled';
        const count = isOk ? getCount(result.value) : 0;

        return (
            <div
                style={{
                    border: `2px solid ${color}`,
                    borderRadius: '12px',
                    padding: '1rem',
                    flex: 1,
                    minWidth: '260px',
                    backgroundColor: '#fff',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
                }}
            >
                <h3 style={{ marginBottom: '0.5rem' }}>{title}</h3>

                <p><strong>API:</strong> {api}</p>

                <p style={{ fontSize: '0.9rem', color: '#555' }}>
                    {endpoint}
                </p>

                <p style={{ marginTop: '0.5rem' }}>
                    {isOk ? (
                        <span style={{ color: 'green' }}>✔ OK ({count})</span>
                    ) : (
                        <span style={{ color: 'red' }}>❌ Offline</span>
                    )}
                </p>
            </div>
        );
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '2rem' }}>Dashboard de Integrações</h1>

            {/* CARDS */}
            <div
                style={{
                    display: 'flex',
                    gap: '1rem',
                    flexWrap: 'wrap',
                    marginBottom: '3rem',
                }}
            >
                <PlatformCard
                    title="Magento"
                    api="REST"
                    endpoint="/rest/V1/bootcamp/products"
                    color="#f97316"
                    result={data.magento}
                />

                <PlatformCard
                    title="AEM"
                    api="GraphQL"
                    endpoint="/content/graphql"
                    color="#ef4444"
                    result={data.aem}
                />

                <PlatformCard
                    title="Shopify"
                    api="Storefront API"
                    endpoint="GraphQL"
                    color="#22c55e"
                    result={data.shopify}
                />
            </div>

            {/* TABELAS */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                {/* MAGENTO */}
                {data.magento.status === 'fulfilled' && (
                    <section>
                        <h2>Produtos Magento</h2>
                        <table style={tableStyle}>
                            <thead>
                                <tr>
                                    <th style={thStyle}>Nome</th>
                                    <th style={thStyle}>Preço</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.magento.value.map((p: any, i: number) => (
                                    <tr key={i}>
                                        <td style={tdStyle}>{p.name}</td>
                                        <td style={tdStyle}>R$ {p.price}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                )}

                {/* AEM */}
                {data.aem.status === 'fulfilled' && (
                    <section>
                        <h2>Produtos AEM</h2>
                        <table style={tableStyle}>
                            <thead>
                                <tr>
                                    <th style={thStyle}>Título</th>
                                    <th style={thStyle}>Preço</th>
                                    <th style={thStyle}>Categoria</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.aem.value.map((p: any, i: number) => (
                                    <tr key={i}>
                                        <td style={tdStyle}>{p.titulo}</td>
                                        <td style={tdStyle}>R$ {p.preco}</td>
                                        <td style={tdStyle}>{p.categoria}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                )}

                {/* SHOPIFY */}
                {data.shopify.status === 'fulfilled' && (
                    <section>
                        <h2>Produtos Shopify</h2>
                        <table style={tableStyle}>
                            <thead>
                                <tr>
                                    <th style={thStyle}>Nome</th>
                                    <th style={thStyle}>Preço</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.shopify.value.products.nodes.map((p: any, i: number) => (
                                    <tr key={i}>
                                        <td style={tdStyle}>{p.title}</td>
                                        <td style={tdStyle}>
                                            R$ {p.priceRange.minVariantPrice.amount}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                )}
            </div>
        </div>
    );
}

/* 🔥 STYLES */

const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse' as const,
    marginTop: '1rem',
    backgroundColor: '#fff',
};

const thStyle = {
    textAlign: 'left' as const,
    padding: '10px',
    borderBottom: '2px solid #e5e7eb',
    backgroundColor: '#f9fafb',
};

const tdStyle = {
    padding: '10px',
    borderBottom: '1px solid #e5e7eb',
};