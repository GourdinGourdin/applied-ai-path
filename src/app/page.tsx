import { Button, Page, PageHeader } from "@/components/ui";

export default function Home() {
  return (
    <Page>
      <PageHeader title="Applied AI Path" subtitle="Landing page being built." actions={<Button href="/dashboard">Open dashboard</Button>} />
    </Page>
  );
}
