import { Container } from "@/components/container";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <Container className="flex flex-col gap-1 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>Built with Next.js, React and Tailwind CSS.</p>
        <p>
          Content from{" "}
          <a
            href="https://jsonplaceholder.typicode.com"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 transition-colors hover:text-foreground"
          >
            JSONPlaceholder
          </a>
        </p>
      </Container>
    </footer>
  );
}
