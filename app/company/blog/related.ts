/** Hand-picked by topic; keys and values are Turkish slugs. Checked by tests/unit/blog-content.test.mjs. */
export const RELATED_POSTS: Record<string, string[]> = {
  "react-vite-portfolyo-yayinlama": ["docker-projesi-nasil-yayinlanir", "nodejs-docker-ile-yayinlama"],
  "docker-projesi-nasil-yayinlanir": ["nodejs-docker-ile-yayinlama", "react-vite-portfolyo-yayinlama"],
  "vercel-alternatifi-serverless-docker": ["docker-projesi-nasil-yayinlanir", "paas-fiyatlandirmasi-kaynak-planlama"],
  "nodejs-docker-ile-yayinlama": ["docker-projesi-nasil-yayinlanir", "paas-fiyatlandirmasi-kaynak-planlama"],
  "paas-fiyatlandirmasi-kaynak-planlama": ["vercel-alternatifi-serverless-docker", "nodejs-docker-ile-yayinlama"],
};
