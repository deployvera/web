import {platformFacts} from './facts';
export function loader() {
 return Response.json(platformFacts,{headers:{'Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff'}});
}
