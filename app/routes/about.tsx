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
        console.error('Erro no loader /about:', error);

        return Response.json({
            products: [],
            error: 'Conteúdo indisponível no momento',
        });
    }
}

export default function About() {
    const { products, error } = useLoaderData<LoaderData>();

    return (
        <div style={{ padding: '2rem' }}>
            <h1>Sobre (Conteúdo via AEM)</h1>

            {/* 🔴 Fallback amigável */}
            {error && (
                <p style={{ color: 'red' }}>
                    {error}
                </p>
            )}

            {/* ⚠️ Nenhum conteúdo */}
            {!error && products.length === 0 && (
                <p>Nenhum produto encontrado</p>
            )}

            {/* ✅ Conteúdo */}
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
                            {/* Título */}
                            <h2>{product.titulo}</h2>

                            {/* 🧠 Descrição HTML */}
                            {product.descricao && (
                                <div
                                    dangerouslySetInnerHTML={{
                                        __html: product.descricao,
                                    }}
                                />
                            )}

                            {/* Preço */}
                            <p>
                                <strong>Preço:</strong> {product.preco}
                            </p>

                            {/* Categoria */}
                            <p>
                                <strong>Categoria:</strong> {product.categoria}
                            </p>

                            {/* Destaque */}
                            <p>
                                <strong>Destaque:</strong>{' '}
                                {product.destaque ? 'Sim' : 'Não'}
                            </p>

                            {/* 🏷️ Origem */}
                            <span
                                style={{
                                    display: 'inline-block',
                                    marginTop: '10px',
                                    padding: '4px 8px',
                                    background: '#eee',
                                    fontSize: '12px',
                                }}
                            >
                                via AEM
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}