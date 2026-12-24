/**
 * Uygulama sağlığını gerçek bir sunucu yanıtıyla doğrular. Bu rota istemci
 * oturumu, API çağrısı veya sayfa render'ı gerektirmez; Coolify'nin container
 * health-check'i için özellikle küçük tutulur.
 */
export function loader() {
  return new Response(JSON.stringify({ status: "ok" }), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
