import { useLoaderData } from 'react-router';
import { getAemFeaturedProducts, type AemProduct } from '~/lib/aem.server';

type LoaderData = {
    products: AemProduct[];
    error: string | null;
};

export async function loader({ context }: any) {
    try {
        const products = await getAemFeaturedProducts(context.env);

        return Response.json({
            products,
            error: null,
        });
    } catch (error) {
        return Response.json({
            products: [],
            error: String(error),
        });
    }
}

export default function About() {
    const { products, error } = useLoaderData<LoaderData>();

    return (
        <div style={{ padding: '2rem' }}>
            <h1>Produtos do AEM</h1>

            {error && <p>{error}</p>}

            {!error && products.length === 0 && (
                <p>Nenhum produto encontrado</p>
            )}

            {products.length > 0 && (
                <div>
                    {products.map((product) => (
                        <div
                            key={product.titulo}
                            style={{
                                border: '1px solid #ccc',
                                marginBottom: '1rem',
                                padding: '1rem',
                                borderRadius: '8px',
                            }}
                        >
                            <h2>{product.titulo}</h2>
                            <p><strong>Preço:</strong> {product.preco}</p>
                            <p><strong>Categoria:</strong> {product.categoria}</p>
                            <p>
                                <strong>Destaque:</strong>{' '}
                                {product.destaque ? 'Sim' : 'Não'}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}