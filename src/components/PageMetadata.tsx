import { Helmet } from "react-helmet-async";

const PageMetadata = ({ title, description, path }: { title: string; description: string; path: string }) => (
  <Helmet>
    <title>{title} | Cell Sync Solutions</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={`https://cellsyncsolutions.com${path}`} />
    <meta property="og:title" content={`${title} | Cell Sync Solutions`} />
    <meta property="og:description" content={description} />
    <meta property="og:url" content={`https://cellsyncsolutions.com${path}`} />
  </Helmet>
);

export default PageMetadata;