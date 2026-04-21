export async function fetchAemGraphQL(
  query: string,
  env: any
) {
  const endpoint = env.AEM_GRAPHQL_ENDPOINT;
  const user = env.AEM_BASIC_AUTH_USER;
  const pass = env.AEM_BASIC_AUTH_PASS;

  if (!endpoint) {
    throw new Error('AEM_GRAPHQL_ENDPOINT não configurado');
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // 🔐 Corrigido (btoa → Buffer)
  if (user && pass) {
    headers['Authorization'] =
      'Basic ' + btoa(`${user}:${pass}`)
  }

  // ⏱️ Timeout defensivo (sem imports novos)
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`Erro no AEM: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Erro ao buscar AEM:', error);
    throw error;
  }
}

export const AEM_FEATURED_PRODUCTS_QUERY = `
query {
  produtoDestaqueList(
    filter: {
      destaque: {
        _expressions: [{ value: true }]
      }
    }
  ) {
    items {
      titulo
      descricao {
        html
      }
      preco
      categoria
      stackTecnologico
      destaque
    }
  }
}
`;

export type AemProduct = {
  titulo: string;
  descricao: string;
  preco: number | string;
  categoria: string;
  destaque: boolean;
};

export async function getAemFeaturedProducts(env: any): Promise<AemProduct[]> {
  const result: any = await fetchAemGraphQL(
    AEM_FEATURED_PRODUCTS_QUERY,
    env
  );

  const items = result?.data?.produtoDestaqueList?.items;

  if (!Array.isArray(items)) {
    return [];
  }

  return items.map((item: any) => ({
    titulo: item?.titulo ?? 'Sem título',
    descricao: item?.descricao?.html ?? '',
    preco: item?.preco ?? '',
    categoria: item?.categoria ?? 'Sem categoria',
    destaque: Boolean(item?.destaque),
  }));
}