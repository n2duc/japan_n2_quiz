import { getSiteMetadata, SiteDocument } from "@/components/site-document"

export { viewport } from "@/components/site-document"

export const metadata = getSiteMetadata("vi")

export default function EntryLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <SiteDocument language="vi">{children}</SiteDocument>
}
